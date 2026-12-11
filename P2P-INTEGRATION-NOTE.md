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

## Transitions métier ajoutées

Le fichier `src/lib/p2p-workflow.ts` centralise les transitions autorisées du prototype :
- acceptation par le contributeur concerné uniquement ;
- déclaration de paiement après acceptation, avec référence et date valides ;
- confirmation de réception par le demandeur uniquement, après déclaration ;
- ouverture d'un litige par l'un des deux participants, avec motif ;
- expiration limitée aux états en attente et réservée au traitement système.

Les tests correspondants se trouvent dans `src/lib/__tests__/p2p-workflow.test.ts`. Ces fonctions sont des règles métier pures : elles ne constituent pas un contrôle d'accès serveur. Les mêmes contrôles devront être imposés par les fonctions SQL transactionnelles et les politiques RLS avant toute connexion à des données réelles.

## Blocage avant intégration réelle

Le dépôt contient une consigne de projet interdisant de modifier les migrations SQL/Drizzle en dehors de Lovable. Le projet Lovable est actuellement à court de crédits. Pour respecter ces règles et protéger la base Supabase existante, aucune migration ni écriture dans la base de production n'est effectuée depuis cette branche. Le module P2P reste donc un prototype métier testé, pas encore un service connecté à la base.
