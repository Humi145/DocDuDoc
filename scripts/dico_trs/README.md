# Générer le dictionnaire français des maladies

Ce dossier contient `trs_wiki.py`, un utilitaire Python qui produit une liste de maladies en français à partir du fichier Human Disease Ontology `doid.obo`.

## Résumé

Le script combine trois sources :

1. les identifiants et noms anglais présents dans `doid.obo` ;
2. les traductions françaises disponibles dans Wikidata ;
3. une traduction automatique anglaise → française réalisée par Argos Translate lorsqu’aucune traduction Wikidata n’est disponible.

Le résultat est écrit dans `maladies_fr.txt`. Pour modifier réellement l’autocomplétion de l’application, il faut ensuite copier ce fichier dans `public/maladies_fr.txt`.

## Fichiers concernés

- entrée principale : `doid.obo` ;
- sortie locale : `maladies_fr.txt` ;
- fichier lu par l’application : `../../public/maladies_fr.txt` depuis ce dossier ;
- lecture côté API : `app/api/pathologies/autocomplete/route.ts`.

## Prérequis

- Python 3 ;
- une connexion réseau pour Wikidata et Argos Translate ;
- les paquets Python suivants :

```bash
python -m pip install requests argostranslate
```

Le fichier `scripts/corresp/requirements.txt` ne concerne pas ce script et ne contient pas ces dépendances.

## Utilisation

Le script utilise des chemins relatifs. Il doit donc être lancé depuis son dossier :

```bash
cd scripts/dico_trs
python trs_wiki.py
```

Il lit `doid.obo` dans le dossier courant et écrit `maladies_fr.txt` dans le même dossier.

Après vérification du résultat, remplacer le fichier utilisé par l’application :

```bash
cp maladies_fr.txt ../../public/maladies_fr.txt
```

Depuis la racine du projet, le lancement équivalent est :

```bash
cd scripts/dico_trs && python trs_wiki.py
cp scripts/dico_trs/maladies_fr.txt public/maladies_fr.txt
```

## Entrée `doid.obo`

Le fichier attendu est au format OBO. Le script recherche uniquement les lignes ayant cette forme :

```text
id: DOID:1234
name: Example disease
```

Quand une ligne commence par `id: DOID:`, le reste de la ligne est conservé comme identifiant courant.

Quand la ligne suivante commence par `name:`, son texte est associé à cet identifiant. L’algorithme utilise donc la dernière maladie rencontrée dans un bloc OBO.

Une nouvelle ligne d’identifiant DOID remplace l’identifiant courant. Une nouvelle ligne `name:` est enregistrée dans le dictionnaire Python `diseases`.

## Requête Wikidata

Le script envoie une requête SPARQL au point d’accès Wikidata. Elle cherche :

- une entité ayant une propriété `wdt:P699` égale à un identifiant DOID ;
- un libellé `rdfs:label` avec le langage français.

Extrait de la requête :

```sparql
SELECT ?doid ?label WHERE {
  ?item wdt:P699 ?doid .
  ?item rdfs:label ?label .
  FILTER(LANG(?label) = "fr")
}
```

La requête utilise :

- le paramètre `query` pour transmettre la requête SPARQL ;
- le paramètre `format=json` pour demander une réponse JSON ;
- un en-tête `User-Agent: mon-app/1.0`.

Les données sont transformées en dictionnaire associant :

```text
identifiant DOID → libellé français
```

## Traduction de repli

Si une maladie n’a pas de libellé français dans Wikidata, le script utilise Argos Translate.

Avant la traduction, il :

1. met à jour l’index des paquets disponibles ;
2. recherche un paquet avec `from_code == "en"` et `to_code == "fr"` ;
3. appelle `download()` sur ce paquet ;
4. installe le paquet téléchargé avec `install_from_path()`.

Cette phase est exécutée à chaque lancement. Argos Translate doit donc pouvoir accéder à son catalogue et télécharger le modèle anglais → français si celui-ci n’est pas déjà disponible.

Le module Python est chargé via `importlib` sous le nom `argostranslate_translate`, puis appelé ainsi :

```python
argostranslate_translate.translate(name_en, "en", "fr")
```

## Écriture du dictionnaire

Le fichier `maladies_fr.txt` est ouvert en UTF-8 en écriture. Une ligne est écrite pour chaque maladie présente dans `diseases` :

- traduction Wikidata si elle existe ;
- traduction Argos Translate sinon.

Format de sortie :

```text
Maladie française A
Maladie française B
Maladie française C
```

Une maladie représente une ligne, sans identifiant DOID ni nom anglais dans le fichier final.

## Ordre d’exécution

1. Import des bibliothèques.
2. Création du dictionnaire `diseases`.
3. Lecture de `doid.obo`.
4. Association des noms anglais aux identifiants DOID.
5. Requête Wikidata pour obtenir les libellés français.
6. Mise à jour et installation du paquet Argos anglais → français.
7. Pour chaque maladie, choix de Wikidata ou d’Argos.
8. Écriture de `maladies_fr.txt`.

## Mise à jour de l’application

La route `app/api/pathologies/autocomplete/route.ts` lit `public/maladies_fr.txt` depuis le répertoire courant du processus Next.js.

Modifier uniquement `scripts/dico_trs/maladies_fr.txt` ne met pas immédiatement à jour l’autocomplétion. Il faut copier le résultat dans `public/maladies_fr.txt` puis redémarrer ou reconstruire l’application si nécessaire.

## Comportement et limites

- Le script ne vérifie pas explicitement les lignes vides ni les doublons dans le fichier de sortie.
- Les résultats sont aussi nombreux que les associations `id DOID` + `name` trouvées dans `doid.obo`.
- Une réponse réseau invalide ou une erreur HTTP peut interrompre le script.
- Une clé absente dans la réponse JSON peut provoquer une exception non gérée.
- Aucun paquet anglais → français disponible provoque une erreur quand le script cherche `next(...)`.
- Le modèle Argos téléchargé peut produire des traductions différentes selon sa version.
- L’application continue d’utiliser son ancien `public/maladies_fr.txt` tant que le nouveau fichier n’a pas été copié.
- `doid.obo` peut être volumineux ; la traduction de repli doit traiter les maladies pour lesquelles aucune traduction Wikidata n’existe.

## Dépannage

### `doid.obo` est introuvable

Le script utilise un chemin relatif. Exécutez-le depuis `scripts/dico_trs` ou adaptez les chemins dans le code.

### `maladies_fr.txt` reste vide ou incomplet

Vérifiez :

- que `doid.obo` contient des paires `id: DOID:` / `name:` ;
- que l’accès réseau à Wikidata fonctionne ;
- que la réponse Wikidata contient des résultats JSON ;
- que Argos Translate peut télécharger un paquet anglais → français.

### Les maladies françaises ne changent pas dans l’application

Assurez-vous d’avoir copié le fichier généré :

```bash
cp scripts/dico_trs/maladies_fr.txt public/maladies_fr.txt
```

Puis rechargez ou redémarrez l’application selon l’environnement d’exécution.
