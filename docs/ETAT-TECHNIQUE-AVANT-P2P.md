# TONTI CASH — État technique constaté avant implémentation P2P

Date de vérification : 17 décembre 2026  
Projet Lovable : `c475fee3-acd7-4632-92e9-0137fc0df623`  
Commit source examiné : `cc5fb35e7e50bf39af5aefb82a0ab742c1f563aa`

> Audit de lecture seule. Aucun code de l'application ni schéma de base n'a été modifié pendant cette vérification.

## 1. État général

- Le projet Lovable existe et utilise Supabase.
- Le projet n'est pas publié (`is_published = false`).
- L'état de l'agent Lovable est `needs_attention`, motif `out_of_credits`.
- La base de données est activée.
- Le dépôt est connecté à Lovable. Les changements sur la branche connectée peuvent être synchronisés dans Lovable.
- Le projet est actuellement présenté comme une version pilote/démonstration ; les paiements affichés sont simulés.

## 2. Fonctions existantes vérifiées

### Authentification
Fichier examiné : `src/routes/auth.tsx`
- Inscription avec nom complet, adresse e-mail et mot de passe.
- Connexion par adresse e-mail et mot de passe.
- Réinitialisation par e-mail.
- Confirmation d'adresse e-mail.
- Le pseudo n'est pas encore utilisé pour la connexion.

### Profil
Fichier examiné : `src/routes/_authenticated/profil.tsx`
- Le membre peut modifier son nom complet et sa ville.
- Le membre peut changer son mot de passe.
- Aucun champ Wave, PI-SPI ou portefeuille USDT BEP20 n'est actuellement présent dans l'interface examinée.
- Aucun historique ou processus d'approbation des modifications de coordonnées n'est visible dans cette page.

### Notifications
Fichiers examinés : `src/routes/_authenticated/notifications.tsx` et `src/components/tc/AppShell.tsx`
- Une page de notifications existe.
- La page charge jusqu'à 100 notifications et permet de toutes les marquer comme lues.
- Le menu affiche un compteur de notifications non lues, actualisé périodiquement.
- Le contenu actuel concerne surtout les demandes d'adhésion, cotisations et distributions.
- Les événements P2P demandés ne sont pas encore reliés à ce système dans les fichiers examinés.

### Administration et audit
Fichier examiné : `src/routes/_authenticated/admin/audit.tsx`
- Un journal d'audit administratif existe.
- La page indique que le journal est enregistré par la base et non modifiable depuis l'application.
- Le journal examiné concerne les entités actuelles (groupes, membres, demandes, paiements, distributions et rôles).
- Il reste à définir et tester l'audit dédié aux actions P2P, aux validations et aux litiges.

### Tontines existantes
Fichier examiné : `src/routes/_authenticated/groupes/$id.tsx`
- Les pages de groupe affichent les règles, membres, progression des cotisations, calendrier et journal d'activité.
- Les libellés et avertissements précisent que les paiements de démonstration ne sont pas des paiements réels et qu'aucun rendement n'est promis.

## 3. Éléments P2P non constatés comme implémentés

La lecture du plan et des fichiers listés ne permet pas de considérer les éléments suivants comme opérationnels :
- profil de réception Wave / alias PI-SPI / adresse USDT BEP20 ;
- instantané verrouillé des coordonnées pour chaque jumelage ;
- moteur de jumelage correspondant aux règles validées ;
- délai serveur de paiement de 24 heures et suspension avec réactivation administrative ;
- déclaration de paiement et confirmation de réception par receveur ou administration ;
- chat privé par jumelage avec pièces jointes immuables ;
- vue administrative du chat strictement en lecture seule ;
- gestion des litiges et décision administrative motivée ;
- archivage à 5 jours avec conservation prolongée des litiges ;
- notifications internes spécifiques aux événements P2P ;
- vérification réelle Wave, PI-SPI ou USDT sur la blockchain.

Le fichier `.lovable/plan.md` contient un plan antérieur de module P2P en mode démo. Ce plan prévoit un modèle de données et des fonctions serveur, mais il ne constitue pas une preuve que ces fonctions ont été développées ou déployées. Il devra être réconcilié avec le cahier des charges P2P validé le 17 décembre 2026 avant toute implémentation. En particulier, ses paramètres provisoires (ex. durée de cycle) ne remplacent pas les règles confirmées par le propriétaire du projet.

## 4. Ordre de réalisation recommandé

1. Réconcilier le plan P2P existant avec le cahier des charges validé.
2. Définir les champs de profil de réception et l'historique des modifications.
3. Concevoir le jumelage et l'instantané des coordonnées de réception.
4. Définir les transitions et les échéances serveur de 24 heures.
5. Construire le chat, les preuves et les permissions administratives en lecture seule.
6. Ajouter les litiges, décisions motivées, archivage et notifications internes.
7. Tester toutes les règles en démo avec données fictives.
8. Étudier séparément les autorisations et intégrations réelles des prestataires et la conformité réglementaire avant toute collecte.

## 5. Contraintes de réalisation

- Ne pas modifier manuellement les migrations ou fichiers générés gérés par Lovable.
- Ne pas exposer de secrets dans le navigateur ou le dépôt.
- Ne pas activer de paiement réel ni afficher une preuve simulée comme une transaction confirmée.
- Ne pas publier la V2 avant tests, vérification de sécurité et validation réglementaire.
- Aucune dépense Lovable n'a été déclenchée par cet audit.
