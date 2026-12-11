# TONTI CASH V2 — Plan de sécurisation et intégration P2P

> Document de préparation uniquement. Aucun changement de schéma, aucune migration SQL et aucune publication ne sont effectués par ce document.

## Objectif

Préparer une V2 indépendante de la version actuelle, en conservant les fonctionnalités existantes et en intégrant progressivement un parcours P2P contrôlé. La version actuelle reste la référence tant que la V2 n'a pas passé les tests.

## Règles de sécurité non négociables

- Toutes les tables privées restent protégées par RLS.
- Le rôle `anon` ne reçoit aucun privilège sur les tables métier privées.
- Le rôle `authenticated` reçoit uniquement les privilèges SQL nécessaires aux opérations autorisées par les politiques RLS.
- Retirer notamment `TRUNCATE`, `TRIGGER` et `REFERENCES` aux rôles applicatifs `anon` et `authenticated`.
- Vérifier aussi les privilèges par défaut, les séquences, les vues, les fonctions RPC et les droits d'exécution.
- Ne jamais exposer `service_role`, clés privées ou secrets dans le navigateur, le dépôt Git ou les journaux.
- Les fonctions `SECURITY DEFINER` doivent avoir un `search_path` fixe, des droits EXECUTE minimaux et une vérification d'autorisation explicite.
- Les actions privilégiées doivent être contrôlées côté serveur; ne jamais faire confiance au rôle, au montant, au statut ou à l'identité fournis par le client.
- Les migrations de base doivent être produites et appliquées par le flux de gestion Lovable/Drizzle du projet. Ne pas exécuter de DDL ad hoc ni modifier manuellement les migrations gérées par Lovable.

## Périmètre P2P

### Parcours d'une demande

1. Un demandeur crée une demande avec montant, conditions et échéance.
2. Le moteur vérifie l'éligibilité, les limites et les demandes déjà actives.
3. Le jumelage est proposé automatiquement ou effectué manuellement par un administrateur.
4. Les deux participants voient uniquement les informations nécessaires à l'opération.
5. Le contributeur accepte ou refuse dans le délai défini.
6. Après acceptation, le contributeur déclare le paiement avec une référence.
7. La réception est confirmée par le bénéficiaire; une simple déclaration de paiement ne vaut jamais preuve de réception.
8. Le serveur valide la transition et inscrit un journal d'audit.
9. En cas de litige, le cycle est gelé jusqu'à décision administrative motivée.

### États métier à définir et tester

- `pending_match`
- `proposed`
- `accepted`
- `payment_declared`
- `received_confirmed`
- `refused`
- `expired`
- `disputed`
- `cancelled`

Les transitions doivent être atomiques, idempotentes et autorisées uniquement aux acteurs concernés ou au système/administrateur selon la règle. Les délais, notamment 24 heures, doivent être calculés côté serveur avec une horloge fiable. Un utilisateur ne peut pas confirmer son propre paiement comme bénéficiaire s'il est le contributeur.

### Contrôles anti-abus

- Empêcher les doublons de demandes et les doubles confirmations.
- Verrouiller les lignes pendant les transitions concurrentes.
- Vérifier les montants en unités entières FCFA et appliquer des plafonds configurables.
- Ne pas faire progresser un cycle si le montant dû n'est pas intégralement confirmé.
- Conserver l'historique des changements d'état, acteur, date et motif.
- Ne pas révéler les coordonnées personnelles avant l'étape autorisée.
- Prévoir signalement, litige, suspension temporaire et recours administrateur.
- Ne pas présenter les plans comme des rendements garantis.

## Sécurité des paiements

- Aucun paiement réel ne doit être simulé comme confirmé.
- Les notifications d'un prestataire doivent être vérifiées côté serveur (signature, montant, devise, référence, statut et anti-rejeu).
- Les retours navigateur ne constituent pas une preuve de paiement.
- Les secrets du prestataire sont conservés uniquement dans le gestionnaire de secrets.
- Tant qu'un prestataire n'est pas intégré et homologué, afficher clairement le mode démonstration et interdire toute collecte réelle.

## Données et confidentialité

- Vérifier les politiques RLS pour chaque table et chaque opération CRUD.
- Vérifier qu'un membre ne lit que ses données et les données de groupe nécessaires.
- Limiter l'accès aux journaux d'audit aux rôles autorisés.
- Éviter les données sensibles dans les notifications, logs et messages.
- Prévoir politique de conservation, suppression et export des données.

## Plan d'exécution

### Phase 0 — Préparation
- Garder la version actuelle intacte.
- Faire une sauvegarde vérifiable avant toute migration.
- Examiner le schéma, les politiques, privilèges, fonctions, secrets et routes serveur.
- Établir une liste des tests de non-régression.

### Phase 1 — Permissions et authentification
- Corriger les privilèges excessifs via migration gérée par Lovable.
- Auditer les privilèges par défaut, fonctions et séquences.
- Vérifier les rôles et les contrôles côté serveur.
- Tester les accès anonymes, membre et administrateur.

### Phase 2 — Modèle de données P2P
- Concevoir les tables de demandes, jumelages, participants, événements, litiges et preuves.
- Ajouter contraintes, clés étrangères, index, unicité et RLS.
- Faire valider le modèle avant migration.

### Phase 3 — Moteur P2P
- Implémenter les transitions dans des fonctions serveur transactionnelles.
- Ajouter idempotence, verrous, expiration, notifications et journal d'audit.
- Connecter l'interface membre et l'interface administrateur.

### Phase 4 — Tests
- Tests unitaires du moteur.
- Tests d'intégration SQL/RLS.
- Tests de concurrence et de double soumission.
- Tests d'accès horizontal (un membre ne peut pas agir sur le compte d'un autre).
- Tests de sécurité des fonctions et des webhooks.
- Tests de non-régression de la tontine existante.

### Phase 5 — Prévisualisation privée
- Construire une version de prévisualisation distincte.
- Vérifier le parcours complet avec des données fictives.
- Ne pas publier ni activer de paiements réels avant validation.

### Phase 6 — Publication
- Vérifier le cadre réglementaire applicable en Côte d'Ivoire et dans chaque pays ciblé.
- Obtenir les validations nécessaires des prestataires de paiement.
- Effectuer un dernier audit et une sauvegarde.
- Publier seulement après validation documentée.

## Critères de sortie avant publication

- Aucune permission excessive sur les tables privées.
- Aucune clé secrète exposée.
- RLS vérifiée sur toutes les tables métier.
- Aucun utilisateur ne peut s'attribuer un rôle administrateur.
- Toutes les transitions P2P sont contrôlées côté serveur.
- Les paiements réels sont vérifiés par le prestataire côté serveur.
- Tous les tests critiques passent.
- Le parcours de litige et le support administratif sont opérationnels.
- Le cadre légal et les conditions d'utilisation sont validés.

## Limites actuelles connues

Le dernier audit a relevé des privilèges excessifs accordés à `anon` et `authenticated` sur les 11 tables existantes, notamment `TRUNCATE`. RLS est activé sur ces tables, mais cela ne neutralise pas le privilège TRUNCATE. Les corrections restent à appliquer par une migration gérée par Lovable.

Le projet Lovable était signalé `needs_attention / out_of_credits` au moment de la préparation. Ce document ne signifie donc pas que le code V2, les migrations ou le moteur P2P ont été construits ou déployés.
