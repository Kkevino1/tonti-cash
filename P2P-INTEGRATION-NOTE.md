# TONTI CASH — intégration préparatoire P2P

Cette sauvegarde conserve les fichiers existants et ajoute uniquement le prototype métier P2P :
- `src/lib/p2p-engine.ts`
- `src/lib/__tests__/p2p-engine.test.ts`

Aucune migration SQL n'est ajoutée ici : les consignes du dépôt (`AGENTS.md`) indiquent que les migrations de base de données sont gérées via Lovable. Le SQL P2P reste donc dans un paquet séparé pour revue, sans exécution.

Aucun fichier `.env` ou secret n'est inclus. Ne jamais ajouter `.env` à GitHub.

Ce prototype ne déplace pas d'argent, ne gère pas de portefeuille réel et ne promet aucun rendement.

## Règle de couverture confirmée

Le statut de couverture effective d'une demande ne prend en compte que les jumelages `received` et `closed`. Une proposition (`proposed`) ou une déclaration de paiement (`payment_declared`) ne prouve pas que le bénéficiaire a reçu les fonds. Les tests unitaires couvrent désormais explicitement ce cas.

Les propositions existantes restent toutefois prises en compte dans le calcul du montant encore disponible afin d'éviter de proposer deux fois la même capacité avant la confirmation transactionnelle en base.

Avant toute utilisation réelle, le prototype doit être complété par des RPC SQL transactionnelles, des contrôles RLS, des tests d'isolation entre utilisateurs et une revue juridique/réglementaire. Aucune migration n'est appliquée à la base Supabase actuelle.
