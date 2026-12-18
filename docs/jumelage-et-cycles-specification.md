# TONTI CASH — Spécification du jumelage et des cycles

Statut : spécification technique à valider avant toute migration SQL ou activation financière.

## 1. Principes non négociables

- Le jumelage est une mise en relation P2P entre comptes membres authentifiés.
- Un membre ne peut pas être jumelé avec lui-même.
- Un jumelage ne devient actif qu'après validation des deux parties et des contrôles serveur.
- Une demande incomplète ou expirée ne fait jamais progresser un cycle.
- Les écritures sensibles sont atomiques côté serveur (transaction SQL / fonction RPC), jamais par une suite de mises à jour client.
- Les journaux d'audit conservent l'auteur, l'action, la date et les changements de statut.
- Aucun rendement, bénéfice ou remboursement n'est promis par l'application. Aucun mouvement réel de fonds ne doit être activé avant validation juridique, conformité et intégration d'un prestataire agréé.

## 2. Entités proposées

### jumelage_requests
- id UUID PK
- requester_id UUID FK profiles
- amount_fcfa BIGINT CHECK 5000..1000000
- mode ENUM('automatic','manual')
- status ENUM('pending','matched','cancelled','expired','rejected')
- created_at, updated_at, expires_at
- idempotency_key UUID UNIQUE
- Les demandes ouvertes du même membre doivent être limitées par une contrainte/transaction serveur.

### jumelages
- id UUID PK
- request_id UUID FK jumelage_requests
- member_a_id UUID FK profiles
- member_b_id UUID FK profiles
- amount_fcfa BIGINT CHECK 5000..1000000
- status ENUM('proposed','accepted_by_a','accepted_by_b','active','completed','cancelled','disputed','expired')
- proposed_at, accepted_by_a_at, accepted_by_b_at, activated_at, completed_at
- CHECK member_a_id <> member_b_id
- Une seule mise en relation active par demande.

### jumelage_events
- id UUID PK
- jumelage_id UUID FK jumelages
- actor_id UUID FK profiles nullable
- event_type TEXT contrôlé côté serveur
- details JSONB limité aux données non sensibles
- created_at
- Journal append-only, pas de suppression côté membre.

### cycle_positions
- id UUID PK
- user_id UUID FK profiles
- tour_number INTEGER CHECK >= 1
- cycle_number SMALLINT CHECK BETWEEN 1 AND 4
- status ENUM('not_started','pending','awaiting_validation','validated','blocked')
- amount_due_fcfa BIGINT CHECK >= 0
- recontributed_fcfa BIGINT CHECK >= 0
- ticket_status ENUM('not_required','pending','verified','rejected')
- updated_at
- UNIQUE(user_id) pour une position courante par parcours, avec historique séparé si nécessaire.

### cycle_history
- id UUID PK
- user_id UUID FK profiles
- tour_number INTEGER
- cycle_number SMALLINT CHECK BETWEEN 1 AND 4
- previous_status, new_status
- validated_by UUID nullable
- validated_at, created_at
- UNIQUE(user_id, tour_number, cycle_number)

## 3. Règles de progression à appliquer côté serveur

- Quatre cycles par tour.
- Après cycle 4, passage au tour suivant, cycle 1.
- Le minimum de recontribution défini actuellement dans le prototype est 50 % du montant dû ; le montant est arrondi à l'entier supérieur.
- Ticket requis aux cycles impairs 1 et 3 selon la règle métier actuellement documentée.
- Un cycle n'avance qu'après vérification des pièces/événements requis, validation des deux membres et décision serveur.
- Les valeurs envoyées par le navigateur ne sont jamais considérées comme preuve de paiement.
- Verrouiller la position courante pendant la transaction pour empêcher les doubles validations et courses concurrentes.
- Les transitions invalides sont rejetées et journalisées.

## 4. Sécurité et accès (RLS)

- Membre : lire ses demandes, jumelages où il est partie, événements autorisés et sa propre progression.
- Membre : créer une demande pour son propre compte uniquement.
- Membre : accepter/refuser uniquement une proposition où il est partie, via RPC sécurisée.
- Membre : aucun droit direct UPDATE sur statuts sensibles, positions de cycle, validation de paiement, ni journaux.
- Administrateur : lecture et modération via fonctions sécurisées avec contrôle de rôle côté serveur.
- Toute transition de statut doit passer par une fonction SQL/RPC SECURITY DEFINER correctement verrouillée, avec search_path fixe et contrôle explicite de l'identité.
- Indexer les FK, statuts et demandes ouvertes pour éviter les scans coûteux.

## 5. Parcours utilisateur cible

1. Le membre choisit le montant et le mode automatique ou manuel.
2. Le serveur valide l'éligibilité et crée la demande en statut pending.
3. Le moteur cherche un partenaire compatible sans auto-jumelage et sans conflit de demandes actives.
4. Une proposition est présentée aux deux membres.
5. Chaque membre accepte ou refuse depuis son compte.
6. Le serveur active le jumelage uniquement après les deux acceptations.
7. Les étapes de contribution et les preuves sont enregistrées séparément ; aucune preuve client ne déclenche seule une progression.
8. L'administration traite les contestations et les cas expirés.
9. Le moteur valide le passage de cycle dans une transaction atomique et écrit l'historique.

## 6. Plan d'implémentation

Phase A — schéma et RLS : tables, contraintes, index, politiques et RPC transactionnelles.
Phase B — API métier : création/annulation de demande, recherche de partenaire, acceptation/refus, expiration.
Phase C — interface membre : nouvelle demande, mes demandes, propositions, jumelages actifs, historique.
Phase D — interface administration : file d'attente, arbitrage, audit, outils de suspension.
Phase E — cycles : validations, tickets, progression, historique et tests de concurrence.
Phase F — paiements : uniquement après décision juridique/compliance, contrat prestataire, webhooks vérifiés et procédure de rapprochement.

## 7. Critères de recette minimum

- Tests de non-auto-jumelage, doublons, demandes concurrentes et expiration.
- Tests RLS avec membre A, membre B, membre tiers et administrateur.
- Tests de doubles clics/idempotence et concurrence sur la même position.
- Tests des 4 cycles, seuil de 50 %, tickets cycles 1 et 3, passage tour suivant.
- Aucun membre ne peut modifier directement un statut protégé via l'API REST.
- Aucun transfert d'argent ou rendement affiché comme réel dans l'environnement de démonstration.
