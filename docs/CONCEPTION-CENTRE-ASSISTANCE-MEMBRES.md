# TONTI CASH — Conception du centre d’assistance des membres

## 1. Objectif
Fournir un espace d’assistance distinct du chat P2P afin qu’un membre puisse contacter l’administration, suivre ses demandes et conserver l’historique des réponses.

Ce document décrit le comportement attendu. Il ne prétend pas que la fonctionnalité est déjà développée ou active.

## 2. Accès et confidentialité
- L’accès au centre d’assistance est réservé aux membres authentifiés.
- Un membre ne peut consulter que ses propres demandes et pièces jointes.
- Les administrateurs autorisés peuvent consulter et traiter les demandes.
- Les contrôles d’accès doivent être appliqués côté serveur et en base de données (RLS si Supabase est utilisé).
- Ne jamais exposer de clés secrètes dans le navigateur.
- Journaliser les actions administratives importantes sans enregistrer de mots de passe, codes OTP ou secrets.

## 3. Catégories proposées
1. Compte et connexion
2. Contribution et paiement
3. Jumelage
4. Réception non confirmée
5. Modification du profil ou des coordonnées
6. Réclamation ou litige
7. Autre demande

## 4. Création d’une demande
Le formulaire membre comprend :
- Catégorie obligatoire.
- Sujet court obligatoire.
- Description détaillée obligatoire.
- Pièce jointe facultative, avec formats et taille autorisés explicitement limités.
- Référence du jumelage facultative lorsque la demande concerne un jumelage.

À la soumission, le système attribue une référence unique et un statut initial « Nouvelle ».

## 5. Statuts
- Nouvelle : demande reçue.
- En cours : prise en charge par l’administration.
- En attente du membre : une précision est nécessaire.
- Résolue : réponse ou solution communiquée.
- Clôturée : dossier terminé.

Un membre peut répondre à une demande en cours ou en attente. Une demande clôturée ne peut être rouverte que selon une règle définie par l’administration.

## 6. Échanges et historique
- Chaque demande possède un fil de discussion dédié.
- Les réponses de l’administration et du membre sont horodatées.
- L’historique ne doit pas être modifiable par le membre après envoi.
- Les pièces jointes doivent être privées et accessibles uniquement aux personnes autorisées.
- Les notifications sont internes à la plateforme ; aucun fournisseur SMS ou e-mail payant ne doit être activé sans décision explicite.

## 7. Interface membre
L’espace membre doit permettre de :
- Créer une demande.
- Voir la référence, la catégorie, la date et le statut.
- Ouvrir une demande et lire l’historique.
- Répondre lorsqu’une précision est demandée.
- Voir les réponses et changements de statut.

## 8. Interface administration
L’administration doit permettre de :
- Consulter les demandes selon les droits attribués.
- Filtrer par statut, catégorie, date et référence.
- Affecter une demande à un administrateur si cette fonction est activée.
- Répondre au membre.
- Modifier le statut.
- Consulter l’historique complet et les pièces jointes autorisées.
- Conserver une trace des actions administratives.

## 9. Sécurité et anti-abus
- Vérifier l’identité et les droits à chaque lecture ou écriture.
- Valider les champs côté serveur.
- Limiter la taille et les types de fichiers téléversés.
- Stocker les fichiers dans un espace privé, avec liens temporaires si nécessaire.
- Prévenir les soumissions répétitives abusives.
- Ne pas inclure de données personnelles sensibles dans les notifications.
- Ne jamais demander de phrase de récupération, clé privée ou code secret de portefeuille.

## 10. Séparation du chat P2P
Le centre d’assistance est un dossier administratif. Le chat de jumelage reste réservé aux échanges entre les deux partenaires et à la consultation autorisée par l’administration selon les règles déjà définies. Les deux historiques ne doivent pas être confondus.

## 11. Tests d’acceptation
1. Un membre connecté peut créer une demande.
2. Un visiteur non connecté ne peut pas consulter les demandes.
3. Un membre ne peut pas lire la demande d’un autre membre en modifiant l’URL ou l’identifiant.
4. Une demande reçoit une référence unique.
5. Une demande commence au statut « Nouvelle ».
6. Un administrateur autorisé peut consulter et répondre.
7. Le membre voit la réponse dans son dossier.
8. Le membre voit les changements de statut.
9. Un membre peut répondre lorsque le dossier est « En attente du membre ».
10. Les pièces jointes ne sont pas accessibles publiquement.
11. Les formats et tailles de fichiers non autorisés sont rejetés.
12. L’historique des messages reste consultable et horodaté.
13. Le chat P2P et l’assistance restent deux espaces distincts.
14. Les notifications internes ne révèlent pas de données privées.
15. Les actions administratives importantes sont journalisées.

## 12. Ordre de réalisation recommandé
1. Vérifier l’architecture actuelle et les mécanismes d’authentification.
2. Définir les tables et politiques d’accès avec les migrations gérées par l’outil de développement du projet.
3. Construire les écrans membre et administration.
4. Ajouter les échanges et pièces jointes privées.
5. Ajouter les notifications internes.
6. Exécuter les tests d’acceptation et les tests de sécurité.

## 13. Contraintes du projet
- Aucun paiement ou service payant ne doit être activé sans accord explicite.
- Ne pas modifier manuellement les migrations Supabase/Drizzle ni les fichiers générés.
- Toute modification de code doit rester sur la branche de travail `v2-security-p2p`, jamais directement sur `main`.
- Cette conception n’est pas une preuve de conformité réglementaire ni une autorisation de traiter des fonds.
