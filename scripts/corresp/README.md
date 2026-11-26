# Importer des correspondants

Ce dossier contient `import_correspondants.py`, un outil en ligne de commande destiné à importer un export JSON de professionnels de santé dans DocDuDoc.

## Résumé

Le script ajoute ou réutilise les fiches du compte utilisateur indiqué par son adresse e-mail.

Il fonctionne dans deux modes :

- sans `--apply` : mode aperçu, aucune donnée n’est écrite ;
- avec `--apply` : insertion réelle des nouvelles fiches dans PostgreSQL.

Le script charge `DATABASE_URL` depuis l’environnement ou depuis `.env` à la racine du projet.

## Prérequis

1. Un PostgreSQL accessible et configuré dans `DATABASE_URL`.
2. Les migrations Prisma appliquées :

```bash
npx prisma migrate deploy
npx prisma generate
```

3. Les dépendances Python :

```bash
python -m pip install -r scripts/corresp/requirements.txt
```

Depuis la racine du projet, les dépendances peuvent aussi être installées avec :

```bash
python -m pip install "psycopg[binary]>=3.2,<4" "python-dotenv>=1.0,<2"
```

## Fichier d’entrée

Par défaut, le script lit `scripts/corresp/correspondants.json`. Une autre source peut être indiquée avec `--input`.

Le fichier doit être un tableau JSON d’objets :

```json
[
  {
    "pro_id": "12345",
    "display": "Dr Alice Martin",
    "prenom": "Alice",
    "nom": "Martin",
    "email": "alice.martin@example.com",
    "telephone_mobile": "06 12 34 56 78",
    "adresse": "10 rue Exemple",
    "cp": "75000",
    "ville": "Paris",
    "specialite": "Médecine générale",
    "commentaire": "Disponible les après-midi"
  }
]
```

Chaque fiche doit avoir :

- `pro_id` : identifiant source obligatoire, non vide et unique dans le fichier ;
- `display` ou `nom` : au moins un champ permettant de construire le nom.

## Champs pris en charge

| Champ source | Destination ou traitement |
|---|---|
| `display` | Nom affiché, utilisé en priorité |
| `titre`, `prenom`, `nom` | Construisent le nom lorsque `display` est absent |
| `email` | E-mail normalisé en minuscules |
| `telephone`, `telephone_mobile`, `telephone_autre` | Numéros regroupés dans `phone`, séparés par « / » |
| `adresse`, `complement`, `cp`, `ville` | Construisent `address` |
| `specialite` | Champ `speciality` |
| `commentaire` | Premier élément des `notes` |
| `horaires`, `fax`, `site`, `mssante`, `adeli`, `finess`, `rpps` | Ajoutés aux notes avec leur libellé |
| `type_pro`, `categorie`, `civilite`, `initiales` | Ajoutés aux notes avec leur libellé |
| `titre`, `titres_univ` | Ajoutés aux notes sous forme de titres |

Les valeurs qui ne sont pas des chaînes sont ignorées par les fonctions de conversion de texte.

## Utilisation

### 1. Vérifier l’import

```bash
python scripts/corresp/import_correspondants.py \
  --user-email utilisateur@example.com
```

Le mode aperçu compte les fiches déjà présentes, les fiches prêtes à être ajoutées et les conflits d’e-mail. Il n’effectue aucune écriture.

### 2. Utiliser un autre fichier JSON

```bash
python scripts/corresp/import_correspondants.py \
  --user-email utilisateur@example.com \
  --input /chemin/vers/correspondants.json
```

### 3. Effectuer l’import

Après vérification de l’aperçu :

```bash
python scripts/corresp/import_correspondants.py \
  --user-email utilisateur@example.com \
  --apply
```

Afficher l’aide disponible :

```bash
python scripts/corresp/import_correspondants.py --help
```

## Exemple de sortie

```text
Préparation : 10 fiche(s), 2 sans e-mail, 1 e-mail(s) invalide(s), 1 e-mail(s) en doublon.
Compte destinataire : utilisateur@example.com
Fiches dans le fichier : 10
Déjà importées : 3
Fiches prêtes à importer : 7
E-mails déjà utilisés par ce compte : 1
Aucune donnée écrite. Ajouter --apply pour lancer l’import.
```

Après `--apply`, le script termine avec un résumé similaire à :

```text
Import terminé : 6 ajoutée(s), 4 déjà présente(s), 1 e-mail(s) mis à null pour conflit.
```

## Fonctionnement détaillé

### Chargement du fichier

`load_records()` ouvre le fichier en UTF-8 et décode le JSON. Si le fichier est inaccessible ou invalide, une `ValueError` est produite.

Le fichier doit contenir une liste dont tous les éléments sont des objets JSON. Chaque objet doit posséder :

- un `pro_id` convertible en texte puis non vide ;
- un champ `display` ou `nom` contenant du texte.

Les `pro_id` doivent être uniques dans le fichier.

### Préparation des fiches

`prepare_records()` construit les données destinées à PostgreSQL :

- l’e-mail est transformé en minuscules ;
- le nom est limité à 120 caractères ;
- la spécialité est limitée à 120 caractères ;
- les notes sont limitées à 2 000 caractères ;
- les téléphones sont regroupés sans doublon dans une fiche ;
- les éléments absents de l’adresse sont omis ;
- les informations non présentes dans des colonnes dédiées sont ajoutées aux notes.

Si les notes dépassent 2 000 caractères, elles sont tronquées et un avertissement mentionnant le `pro_id` est écrit sur la sortie d’erreur.

### Recherche du compte cible

`import_records()` recherche dans PostgreSQL un utilisateur dont l’e-mail correspond sans tenir compte de la casse.

L’import échoue si aucun compte ou plusieurs comptes correspondent à l’adresse demandée. L’adresse passée à `--user-email` est donc importante : elle doit être unique dans la table utilisateur.

### Détection des doublons

Chaque fiche est identifiée dans DocDuDoc par :

- son `sourceId`, égal au `pro_id` source ;
- son `userId`, égal à l’identifiant du compte destinataire.

Une fiche dont le `sourceId` existe déjà pour le compte est considérée comme déjà importée. Une nouvelle exécution ne crée donc normalement pas de nouvelle fiche pour les mêmes identifiants.

### Insertion en base

En mode `--apply`, les insertions sont effectuées dans une transaction PostgreSQL.

L’instruction SQL insère notamment :

- `name`, `email`, `phone`, `address`, `speciality` ;
- `patientslist` comme liste vide ;
- `notes` ;
- `userId` et `sourceId` ;
- les horodatages `createdAt` et `updatedAt`.

Si une opération échoue, PostgreSQL revient à l’état antérieur à cette transaction.

## Règles relatives aux e-mails

- aucune adresse : l’e-mail est enregistré comme `NULL` ;
- adresse vide : comptée comme une adresse manquante ;
- adresse contenant plus de 254 caractères : considérée invalide ;
- adresse ne correspondant pas au motif attendu : considérée invalide ;
- adresse dupliquée dans le fichier : seule la première conserve l’e-mail ;
- adresse déjà utilisée par une autre fiche du même compte : l’e-mail n’est pas affecté à la nouvelle fiche ;

Pour une adresse invalide ou conflictuelle, l’adresse source peut être conservée dans les notes. Ainsi, aucune donnée source n’est supprimée uniquement à cause de l’e-mail.

Les adresses dupliquées sont évaluées à deux niveaux :

1. entre les fiches du fichier JSON ;
2. entre une fiche nouvelle et les e-mails déjà présents pour le compte ciblé.

## Conditions d’échec

Le script termine avec un code d’erreur non nul ou affiche une erreur si :

- `DATABASE_URL` n’est pas définie ;
- `psycopg` ou `python-dotenv` n’est pas installé ;
- le fichier JSON est inaccessible ou contient une structure invalide ;
- un `pro_id` manque ou est dupliqué ;
- `display` et `nom` sont tous deux absents ;
- le nom dépasse 120 caractères ;
- la spécialité dépasse 120 caractères ;
- le compte utilisateur est introuvable ou correspond à plusieurs entrées ;
- PostgreSQL rencontre une erreur SQL.

## Précautions

- Faites toujours un passage sans `--apply` avant un import réel.
- Vérifiez `--user-email` avant chaque exécution.
- Vérifiez le compte et sauvegardez la base avant un import massif.
- Conservez une copie du fichier JSON importé pour permettre le diagnostic et les rejouages.
- Toute exécution est liée à un seul compte utilisateur ; elle ne distribue pas les fiches entre plusieurs comptes.
