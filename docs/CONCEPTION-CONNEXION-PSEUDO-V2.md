# TONTI CASH V2 — Conception technique de la connexion par pseudo

Version de conception : 17 décembre 2026  
Branche de travail : `v2-security-p2p`

> Ce document prépare l'implémentation. Il ne constitue pas une fonctionnalité installée ou testée. Aucun schéma de base, code applicatif, secret ou paramètre Supabase n'a été modifié pour cette conception.

## 1. Décision fonctionnelle ferme

La connexion visible pour le membre utilise **uniquement son pseudo et son mot de passe**.

- Pas de connexion par adresse e-mail.
- Pas de connexion par numéro de téléphone.
- Le pseudo est unique et obligatoire.
- Le téléphone est obligatoire et vérifié à l'inscription.
- L'adresse e-mail est facultative.
- Le téléphone vérifié et, si présent, l'e-mail vérifié servent uniquement à récupérer le compte.
- Le mot de passe oublié propose la récupération par SMS ou par e-mail vérifié.

## 2. État technique de départ

Le code actuel utilise Supabase Auth avec e-mail et mot de passe dans `src/routes/auth.tsx`. L'inscription demande nom complet, e-mail et mot de passe. La réinitialisation utilise `resetPasswordForEmail`. Il n'existe pas encore de champ pseudo ni de parcours SMS constaté.

Le projet Lovable est relié à Supabase, mais son agent a été signalé à court de crédits. Les migrations et fichiers générés sont gérés par Lovable et ne doivent pas être modifiés manuellement.

## 3. Architecture cible recommandée

### 3.1 Identité et données du membre

Conserver Supabase Auth comme fournisseur d'identité, mais ne jamais exposer au navigateur l'identifiant privé de connexion sous-jacent ni l'adresse e-mail associée.

Créer, via le mécanisme de migration géré par Lovable, une table de correspondance protégée entre :
- identifiant Auth interne ;
- pseudo normalisé et unique ;
- numéro de téléphone normalisé au format international (E.164) ;
- état de vérification du téléphone ;
- adresse e-mail facultative et état de vérification ;
- dates de création et de mise à jour.

Le pseudo normalisé doit être unique sans distinction de casse, après suppression des espaces périphériques. Définir une règle claire de longueur et de caractères autorisés. Le téléphone doit être unique après normalisation. Les contraintes d'unicité doivent être imposées en base, pas seulement dans l'interface.

### 3.2 Connexion par pseudo

Le navigateur envoie le pseudo et le mot de passe à un endpoint serveur dédié. Cet endpoint :
1. normalise le pseudo ;
2. applique une limitation des tentatives et une protection anti-abus ;
3. retrouve l'identifiant de connexion interne côté serveur ;
4. effectue l'authentification Supabase sans renvoyer au navigateur le téléphone ou l'e-mail du membre ;
5. retourne uniquement le résultat de session nécessaire à l'application ;
6. renvoie un message d'erreur générique en cas d'échec afin de ne pas révéler si un pseudo existe.

Ne pas créer de fonction RPC publique qui retourne le téléphone ou l'e-mail correspondant à un pseudo. Ne pas effectuer la recherche de pseudo dans le navigateur. Ne pas stocker de mot de passe dans une table applicative et ne jamais journaliser les mots de passe.

**Point de validation obligatoire :** choisir et tester le mécanisme serveur exact de création/retour de session avec la version Supabase et le framework TanStack Start du projet. Supabase Auth utilise actuellement e-mail/mot de passe ; la connexion par pseudo n'est pas un simple changement du libellé du champ. L'architecture ne doit être codée qu'après preuve de concept réussie en environnement de test.

### 3.3 Inscription

Parcours cible :
1. Saisie du nom, pseudo, numéro de téléphone et mot de passe.
2. Saisie facultative de l'adresse e-mail.
3. Vérification du numéro par code SMS à usage unique.
4. Vérification de l'e-mail s'il est fourni et utilisé pour la récupération.
5. Création/activation du compte membre après validation des contrôles.
6. Affichage d'une confirmation et invitation à se connecter avec le pseudo.

Un pseudo déjà pris ou un téléphone déjà utilisé doit être refusé sans divulguer les informations personnelles du titulaire existant.

### 3.4 Mot de passe oublié

L'écran présente deux choix, selon les moyens de récupération vérifiés et disponibles :
- recevoir un code SMS sur le numéro vérifié ;
- recevoir un lien de réinitialisation sur l'adresse e-mail vérifiée, si elle existe.

Le code ou le lien doit être à usage unique, expirer rapidement, être limité en nombre de tentatives et être invalidé après usage. Après changement de mot de passe, notifier le membre par le canal vérifié approprié et invalider les sessions existantes si la configuration le permet.

Si le membre ne dispose plus de son numéro et n'a pas d'e-mail vérifié, prévoir une procédure de récupération assistée par l'administration avec contrôles d'identité proportionnés et journalisation. L'administration ne doit jamais demander le mot de passe ou la phrase secrète d'un portefeuille.

## 4. Sécurité minimale

- RLS activée et vérifiée sur les données d'identité.
- Accès à la correspondance pseudo/identifiant réservé aux fonctions serveur autorisées.
- Aucun endpoint public de recherche libre de comptes.
- Messages d'erreur génériques pour éviter l'énumération des pseudos et numéros.
- Limitation des tentatives de connexion, d'inscription et de récupération.
- Codes OTP à durée courte, usage unique et limite d'envoi.
- Journaliser les événements de sécurité sans enregistrer les secrets.
- Protection contre les demandes répétées de SMS et les coûts SMS abusifs.
- Ne jamais faire confiance au rôle ou à l'état de vérification envoyés par le navigateur.
- Ne jamais placer une clé service_role ou un secret SMS dans le code client ou le dépôt.

## 5. Dépendances et coûts à confirmer

La vérification SMS nécessite un fournisseur compatible et peut engendrer des frais. Aucun fournisseur SMS n'est actuellement validé dans cette conception. Avant activation, confirmer les tarifs, pays couverts (Côte d'Ivoire et éventuelle extension UEMOA), limites d'envoi et configuration Supabase.

La récupération par e-mail nécessite une configuration fiable d'envoi d'e-mails. L'e-mail reste facultatif pour l'inscription.

Aucun service payant ne doit être activé sans accord explicite du propriétaire du projet.

## 6. Plan de réalisation

1. Vérifier la compatibilité du flux serveur de session avec Supabase Auth et TanStack Start par une preuve de concept isolée.
2. Faire créer les tables, contraintes et politiques RLS par Lovable, sans édition manuelle des migrations.
3. Développer l'inscription et la vérification du téléphone.
4. Développer la connexion pseudo/mot de passe côté serveur.
5. Développer la récupération SMS et e-mail.
6. Ajouter les tests : pseudo inconnu, pseudo en doublon, casse et espaces, téléphone en doublon, OTP expiré/réutilisé, abus de tentatives, récupération par chaque canal, session invalide et accès non autorisé.
7. Faire une revue de sécurité avant tout déploiement.

## 7. État de réalisation

- Décision fonctionnelle : validée par le propriétaire du projet.
- Conception : documentée ici.
- Code de connexion par pseudo : non développé.
- Inscription avec téléphone vérifié : non développée.
- Récupération SMS : non développée.
- Récupération e-mail facultative : non développée.
- Tests : non exécutés.
- Activation SMS/e-mail : non configurée.
- Paiements réels : hors périmètre de cette étape.

Aucune dépense, migration, modification applicative ou publication n'est déclenchée par ce document.
