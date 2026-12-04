# Audit de sécurité

**Projet :** DocDuDoc  
**Date :** 4 décembre 2026
**Périmètre :** revue statique du dépôt sur l'état courant de `main`.

## Résumé

Deux risques ont été identifiés : une configuration Compose de sévérité moyenne expose PostgreSQL au-delà de l'interface locale, et les dépendances contiennent des vulnérabilités connues dont certaines sont critiques. L'exploitabilité effective du Next.js dépend des fonctionnalités utilisées en production.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | [docker-compose.yml](./docker-compose.yml) | 8-9 | Le port PostgreSQL publié sans adresse de bind explicite peut rendre la base accessible depuis les interfaces réseau de l'hôte. | 8/10 |
| 2 | 🔴 CRITICAL | [package.json](./package.json) | 16 | Next.js 16.3.6 est dans une plage affectée par plusieurs avis critiques, notamment RCE, SSRF et divulgation de contenu. | 9/10 |

## Détail

### 1. Port PostgreSQL publié sur toutes les interfaces

- **Emplacement :** [`docker-compose.yml`](./docker-compose.yml), lignes 8-9
- **Sévérité :** 🟡 MEDIUM
- **Confiance :** 8/10
- **Constat :** le mapping `5431:5432` ne limite pas l'adresse d'écoute à l'interface locale. Docker peut donc publier le port PostgreSQL sur toutes les interfaces de l'hôte.
- **Impact potentiel :** depuis un réseau pouvant joindre l'hôte, un tiers peut tenter de se connecter directement à PostgreSQL. Une compromission de l'accès à la base exposerait notamment les données qui y sont stockées.
- **Recommandation :** pour un usage local, lier le port hôte à `127.0.0.1` (par exemple `127.0.0.1:5431:5432`). Ne pas publier ce port si l'accès externe n'est pas nécessaire.
- **Contexte :** la documentation du dépôt décrit le service Compose comme destiné au développement local, mais le fichier Compose n'impose pas cette restriction. L'accessibilité effective dépend aussi des règles réseau et du pare-feu de l'hôte.

### 2. Dépendances avec vulnérabilités critiques

- **Emplacement :** [`package.json`](./package.json), ligne 16, avec verrouillage dans [`package-lock.json`](./package-lock.json)
- **Sévérité :** 🔴 CRITICAL
- **Confiance :** 9/10
- **Constat :** `npm audit --omit=dev` rapporte **9 vulnérabilités** : 2 critiques, 6 élevées et 1 modérée. La dépendance directe Next.js est fixée à la version `16.3.6`, comprise dans une plage affectée jusqu'à `16.4.4` selon l'audit. Un correctif proposé est Next.js `16.5.0`.
- **Impact potentiel :** selon les fonctionnalités réellement exposées en production, les avis comprennent notamment l'exécution de code à distance dans certaines configurations d'optimisation d'image/SVG, le SSRF, la divulgation de contenu en cache et le cache poisoning. Cette revue statique n'a pas confirmé qu'un chemin d'exploit spécifique est exploitable dans cette application.
- **Recommandation :** mettre Next.js à jour vers au moins la version `16.5.0`, puis lancer les tests et vérifier que les fonctionnalités d'image, de cache, de Server Actions et de rendu restent compatibles. Examiner également les mises à jour proposées pour Prisma et les dépendances transitives, puis relancer `npm audit`.
- **Vérifications complémentaires :** aucun usage de `use cache`, d'`unstable_cache` ou de routes d'image personnalisées n'a été trouvé. Le dépôt utilise toutefois le composant `next/image`, sans configuration locale pouvant être confirmée comme permettant les SVG.

## Résultats complémentaires

- Aucune vulnérabilité confirmée supplémentaire n'a été identifiée dans les contrôles d'authentification, les actions d'administration, les contrôles de propriété des documents ou la gestion des chemins de fichiers examinés.
- L'inventaire des dépendances provient de `npm audit --omit=dev` exécuté le 4 décembre 2026. Il doit être réévalué après mise à jour, car les bases d'avis et les dépendances peuvent évoluer.

## Portée et limites

Cette revue a porté sur le code, le verrouillage des dépendances et la configuration présents dans le dépôt au moment de l'audit ; elle ne constitue pas un test d'intrusion. L'examen de l'authentification, des accès API limités aux utilisateurs, des actions d'administration et des contrôles de propriété des documents n'a pas permis d'identifier de vulnérabilité confirmée supplémentaire. La configuration de déploiement effective, les règles de pare-feu, les conditions d'exécution de Next.js et une instance en cours d'exécution n'ont pas été vérifiées.
