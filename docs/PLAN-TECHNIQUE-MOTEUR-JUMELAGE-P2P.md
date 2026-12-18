# TONTI CASH — Plan technique du moteur de jumelage P2P

> Document de conception uniquement. Il ne constitue pas une implémentation, une autorisation de paiement ou une preuve de conformité. Les paiements restent simulés tant que les contrôles techniques, contractuels et réglementaires ne sont pas validés.

## 1. Périmètre et décisions retenues
- Modèle P2P : le contributeur transfère directement au receveur ; TONTI CASH ne détient pas les fonds.
- Devises choisies par contribution : FCFA ou USDT ; aucune conversion automatique.
- Moyens envisagés : Wave et PI-SPI en FCFA ; USDT BEP20 sur BNB Smart Chain.
- Les coordonnées de réception sont figées dans chaque jumelage.
- La durée du cycle métier est fixée à 20 jours (elle ne remplace pas les délais opérationnels ci-dessous).
- Le délai de paiement est de 24 heures à partir de la notification du jumelage.
- Après déclaration du paiement, le receveur dispose de 24 heures pour confirmer ; sinon le dossier est transmis à l'administration et le cycle ne progresse pas automatiquement.
- Un paiement USDT exige une capture et un TXID ; la capture seule ne prouve pas le paiement.
- Chat par jumelage ; administration en lecture seule ; messages et preuves non modifiables/supprimables par les partenaires.
- Archivage normal après 5 jours ; litiges conservés jusqu'à clôture.
- Notifications internes uniquement dans le périmètre initial.

## 2. Objets métier à modéliser
Le schéma exact doit être créé par Lovable, pas par modification manuelle des migrations ou fichiers générés.

### Member payout methods
Coordonnées de réception d'un membre :
- propriétaire (member_id) ;
- type (WAVE, PI_SPI, USDT_BEP20) ;
- devise (XOF ou USDT) ;
- valeur protégée (numéro, alias ou adresse) ;
- statut (active, pending_review, disabled) ;
- dates de création et de modification ;
- historique des changements et approbations.

### Match
Un jumelage :
- identifiant public non devinable ;
- contributeur et receveur ;
- montant et devise ;
- méthode de réception choisie ;
- instantané des coordonnées destinataires ;
- statut métier ;
- date de création, notification et échéance ;
- dates des déclarations, confirmations, annulation et clôture ;
- motif et acteur de toute décision administrative.

### Payment declaration
Déclaration du contributeur :
- jumelage associé ;
- moyen et référence ;
- TXID pour USDT ;
- pièce justificative privée ;
- date de déclaration ;
- état de vérification et motif de rejet éventuel ;
- empreinte ou identifiant anti-réutilisation de la transaction.

### Match messages and attachments
- jumelage, auteur, contenu, horodatage ;
- pièce jointe privée et métadonnées de contrôle ;
- aucun mécanisme de modification ou suppression définitive par les membres ;
- accès d'administration en lecture seule journalisé.

### Dispute and audit events
- litige, motif, statut, éléments liés, décision motivée ;
- journal append-only des transitions et actions sensibles ;
- identité de l'acteur, horodatage, ancienne/nouvelle valeur, motif.

## 3. Machine à états
États principaux recommandés :
1. `matched_waiting_payment` — jumelage créé, paiement attendu.
2. `payment_declared` — paiement déclaré, preuves déposées.
3. `receipt_confirmed` — réception confirmée après contrôles.
4. `verification_required` — délai dépassé ou vérification complémentaire requise.
5. `disputed` — contestation ouverte.
6. `cancelled_nonpayment` — annulation pour absence de paiement dans les 24 h.
7. `closed` — dossier terminé.
8. `archived` — archivage après 5 jours si aucun litige ou obligation de conservation.

La suspension d'un membre est un état de compte séparé ; elle ne doit pas être confondue avec le statut du jumelage.

### Transitions autorisées
- Création → `matched_waiting_payment`.
- `matched_waiting_payment` → `payment_declared` uniquement par une action authentifiée du contributeur et avec les pièces obligatoires.
- `matched_waiting_payment` → `cancelled_nonpayment` à échéance si aucun paiement n'a été déclaré.
- `payment_declared` → `receipt_confirmed` par receveur ou administrateur autorisé, après vérification requise.
- `payment_declared` → `verification_required` si le délai de 24 h expire sans confirmation.
- Tout état actif pertinent → `disputed` en cas de contestation.
- `disputed` → `closed` uniquement après décision administrative motivée.
- `receipt_confirmed` → `closed` selon les règles de clôture du cycle.
- `closed` → `archived` après 5 jours si aucun litige ou motif de conservation ne s'y oppose.

Aucune action du navigateur ne doit pouvoir imposer directement un statut.

## 4. Création d'un jumelage
Le serveur doit, dans une transaction atomique :
1. vérifier que les deux comptes sont actifs et éligibles ;
2. vérifier que contributeur et receveur sont deux membres distincts ;
3. vérifier la devise, le montant et la compatibilité du moyen de réception ;
4. vérifier qu'aucun jumelage incompatible n'est déjà ouvert pour ces membres ;
5. lire les coordonnées actives du receveur ;
6. créer le jumelage et l'instantané immuable des coordonnées ;
7. fixer `payment_due_at = created_at + 24 heures` selon l'horloge serveur ;
8. créer les notifications internes ;
9. écrire un événement d'audit.

Si une vérification échoue, aucune partie de la transaction ne doit être conservée.

## 5. Délais et tâches planifiées
La durée du cycle métier est de 20 jours. Elle doit être enregistrée et calculée séparément des échéances de paiement et de confirmation. Les délais ne doivent jamais dépendre de l'horloge du téléphone ou d'un minuteur navigateur.
- À échéance de cycle (20 jours) : appliquer la règle métier de fin de cycle qui sera définie dans le parcours complet, sans confondre cette échéance avec une annulation automatique pour non-paiement.
- À échéance de paiement (24 heures) : verrouiller le traitement concurrent, vérifier qu'aucune déclaration valide n'existe, annuler le jumelage, appliquer la suspension prévue, replacer le receveur dans la file selon les règles validées et notifier l'administration et les parties.
- À échéance de confirmation : si aucune confirmation valide n'existe, passer en vérification requise, notifier l'administration et bloquer toute progression automatique.
- Un traitement réessayable doit être idempotent : exécuter deux fois la même tâche ne doit pas créer deux annulations, deux suspensions ou deux notifications contradictoires.
- Toute suspension et réactivation doit conserver un motif et l'identité de l'administrateur.

## 6. Déclaration et vérification du paiement
### FCFA — Wave / PI-SPI
- Enregistrer la référence fournie et la preuve privée.
- Ne pas afficher « payé » ou « confirmé » sur la seule déclaration du contributeur.
- Une confirmation fiable du prestataire ou une vérification administrative documentée est nécessaire.
- Ne pas prétendre qu'une API ou intégration existe tant qu'elle n'a pas été autorisée, configurée et testée.

### USDT — BEP20
Exiger les deux éléments : capture d'écran et TXID.
Vérifier côté serveur ou via un vérificateur fiable :
- réseau BNB Smart Chain ;
- transaction réussie ;
- contrat officiel du jeton USDT attendu, confirmé par configuration validée ;
- adresse destinataire identique à l'instantané du jumelage ;
- montant exact attendu ;
- nombre de confirmations défini ;
- TXID jamais utilisé auparavant dans TONTI CASH.

En cas de contrôle impossible ou de résultat ambigu : statut de vérification requis, aucune progression. Ne jamais demander seed phrase ou clé privée.

## 7. Chat, preuves et litiges
- Les partenaires du jumelage peuvent envoyer des messages et pièces jointes.
- Les messages envoyés sont immuables ; une correction est un nouveau message.
- Les fichiers sont privés, contrôlés par type/taille et jamais servis via un lien public permanent.
- L'administration consulte le chat et les preuves en lecture seule ; ses notes et décisions sont stockées séparément.
- À l'ouverture d'un litige, conserver le jumelage, les preuves, messages et événements d'audit.
- Aucun changement de partenaire ou progression du cycle ne doit effacer le dossier de litige.

## 8. Sécurité et contrôle d'accès
- RLS sur chaque table et vérification supplémentaire côté serveur.
- Le contributeur et le receveur ne voient que les jumelages auxquels ils participent.
- Les coordonnées complètes ne sont révélées qu'aux personnes autorisées pour le jumelage concerné.
- Les administrateurs ont des permissions explicites ; le rôle administrateur n'est jamais attribué à l'inscription publique.
- Vérifier chaque action côté serveur : rôle, appartenance au jumelage, statut courant, échéance et pièces requises.
- Opérations critiques atomiques et verrouillées contre les courses concurrentes.
- Journal d'audit append-only.
- Limitation des tentatives et validation stricte des fichiers.
- Aucun secret dans le code client ou le dépôt.

## 9. Interface attendue
### Membre
- Liste des jumelages actifs et archivés.
- Détail du jumelage : montant, devise, méthode, coordonnées figées, échéance et statut.
- Déclaration de paiement et dépôt des preuves.
- Confirmation ou contestation selon le rôle.
- Chat et ouverture d'un litige.
- Historique des décisions et notifications.

### Administration
- File des jumelages à surveiller.
- Filtres par statut, échéance, devise et moyen.
- Consultation des preuves et du chat en lecture seule.
- Actions séparées : confirmer après vérification, demander un complément, ouvrir/traiter un litige, suspendre/réactiver avec motif.
- Journal des actions administratives.

## 10. Tests prioritaires avant toute activation
1. Un membre ne peut pas créer un jumelage avec lui-même.
2. Deux demandes concurrentes ne créent pas de jumelages incompatibles.
3. Les coordonnées affichées restent identiques après modification du profil du receveur.
4. Le contributeur ne peut déclarer un paiement pour un jumelage tiers.
5. Un paiement USDT sans capture ou sans TXID est rejeté.
6. Une capture seule ne confirme jamais un paiement.
7. Un TXID déjà utilisé est rejeté.
8. Un mauvais réseau, contrat, montant ou destinataire bloque la confirmation.
9. Un membre ne peut confirmer à la place du receveur ou de l'administration.
10. Une confirmation ne peut être exécutée deux fois.
11. Le dépassement du délai de paiement annule une seule fois et applique les règles de suspension.
12. Le dépassement du délai de confirmation alerte l'administration sans faire progresser le cycle.
13. Un litige bloque la progression et conserve les preuves.
14. L'administration ne peut ni modifier ni supprimer les messages du chat.
15. Un membre ne peut lire les messages ou preuves d'un autre jumelage.
16. L'archivage ne se produit pas avant 5 jours et ne touche pas les litiges ouverts.
17. Les actions sensibles sont inscrites au journal d'audit.
18. Les tâches planifiées peuvent être rejouées sans effet double.

## 11. Ordre d'implémentation
1. Revoir le plan de démonstration existant et le comparer à ce document.
2. Faire valider le modèle de données et les politiques RLS par Lovable.
3. Implémenter les fonctions serveur atomiques et les transitions.
4. Construire les vues membre et administration avec données fictives.
5. Ajouter chat, preuves, litiges et notifications.
6. Réaliser les tests de sécurité et de concurrence.
7. Faire une revue juridique/réglementaire et obtenir les autorisations prestataires avant tout flux réel.

## 12. Contraintes de dépôt et de coûts
- Travail uniquement sur la branche `v2-security-p2p`, jamais sur `main`.
- Ne pas modifier manuellement `supabase/migrations/`, `drizzle/` ni les fichiers générés.
- Le schéma de base doit être modifié via Lovable lorsque l'agent sera disponible.
- Ne pas envoyer de demande de développement Lovable tant que les crédits sont épuisés.
- Ne pas activer de service payant ou d'intégration externe sans accord explicite.
- Ne pas publier ni présenter le module comme opérationnel avant tests et validations.
