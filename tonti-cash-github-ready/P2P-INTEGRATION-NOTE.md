# TONTI CASH — intégration préparatoire P2P

Cette sauvegarde conserve les fichiers existants et ajoute uniquement le prototype métier P2P :
- `src/lib/p2p-engine.ts`
- `src/lib/__tests__/p2p-engine.test.ts`

Aucune migration SQL n'est ajoutée ici : les consignes du dépôt (`AGENTS.md`) indiquent que les migrations de base de données sont gérées via Lovable. Le SQL P2P reste donc dans un paquet séparé pour revue, sans exécution.

Aucun fichier `.env` ou secret n'est inclus. Ne jamais ajouter `.env` à GitHub.

Ce prototype ne déplace pas d'argent, ne gère pas de portefeuille réel et ne promet aucun rendement. Il doit être testé et complété par des RPC SQL transactionnelles, des contrôles RLS et une revue de sécurité avant utilisation.
