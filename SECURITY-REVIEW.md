# Audit de sécurité

**Projet :** DocDuDoc  
**Date :** 3 décembre 2026  
**Périmètre :** revue statique du dépôt sur l'état courant de `main`.

## Résumé

Un risque de configuration de sévérité moyenne a été identifié : le port PostgreSQL est publié sur toutes les interfaces réseau de l'hôte par la configuration Compose. L'exploitabilité dépend de la configuration réseau de la machine qui exécute le service.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | [docker-compose.yml](./docker-compose.yml) | 8-9 | Le port PostgreSQL publié sans adresse de bind explicite peut rendre la base accessible depuis les interfaces réseau de l'hôte. | 8/10 |

## Détail

### 1. Port PostgreSQL publié sur toutes les interfaces

- **Emplacement :** [`docker-compose.yml`](./docker-compose.yml), lignes 8-9
- **Sévérité :** 🟡 MEDIUM
- **Confiance :** 8/10
- **Constat :** le mapping `5431:5432` ne limite pas l'adresse d'écoute à l'interface locale. Docker peut donc publier le port PostgreSQL sur toutes les interfaces de l'hôte.
- **Impact potentiel :** depuis un réseau pouvant joindre l'hôte, un tiers peut tenter de se connecter directement à PostgreSQL. Une compromission de l'accès à la base exposerait notamment les données qui y sont stockées.
- **Recommandation :** pour un usage local, lier le port hôte à `127.0.0.1` (par exemple `127.0.0.1:5431:5432`). Ne pas publier ce port si l'accès externe n'est pas nécessaire.
- **Contexte :** la documentation du dépôt décrit le service Compose comme destiné au développement local, mais le fichier Compose n'impose pas cette restriction. L'accessibilité effective dépend aussi des règles réseau et du pare-feu de l'hôte.

## Portée et limites

Cette revue a porté sur le code et la configuration présents dans le dépôt au moment de l'audit ; elle ne constitue pas un test d'intrusion. Aucun problème reportable n'a été identifié lors de l'examen de l'authentification, des accès API limités aux utilisateurs, des actions d'administration et des contrôles de propriété des documents. La configuration de déploiement, les règles de pare-feu et une instance en cours d'exécution n'ont pas été vérifiées.
