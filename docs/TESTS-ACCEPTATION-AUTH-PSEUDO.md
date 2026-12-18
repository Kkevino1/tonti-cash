# TONTI CASH V2 — Plan de tests d'acceptation de l'authentification

Date : 18 décembre 2026  
Branche : `v2-security-p2p`

Ce document définit les tests à réussir avant d'activer la connexion par pseudo. Il ne signifie pas que les tests ont déjà été exécutés.

## Règles fonctionnelles à tester

- Connexion uniquement par pseudo + mot de passe.
- Pseudo unique, normalisé et obligatoire.
- Numéro obligatoire et vérifié à l'inscription.
- E-mail facultatif.
- Récupération du mot de passe par SMS vérifié ou e-mail vérifié si disponible.
- Aucun identifiant privé (e-mail interne, téléphone, identifiant Auth) révélé par les fonctions publiques.

## Cas de tests

| ID | Scénario | Résultat attendu |
|---|---|---|
| AUTH-01 | Inscription avec pseudo disponible, téléphone vérifié et mot de passe valide | Compte membre créé après validation |
| AUTH-02 | Inscription avec pseudo déjà utilisé | Refus sans révéler les données du titulaire |
| AUTH-03 | Pseudo avec différences de casse ou espaces périphériques | Détection comme le même pseudo normalisé |
| AUTH-04 | Inscription avec numéro déjà associé à un compte | Refus générique et sécurisé |
| AUTH-05 | Inscription sans e-mail | Autorisée après vérification du téléphone |
| AUTH-06 | Connexion avec pseudo et bon mot de passe | Session membre ouverte |
| AUTH-07 | Connexion avec numéro et mot de passe | Non proposée et non acceptée |
| AUTH-08 | Connexion avec e-mail et mot de passe | Non proposée et non acceptée |
| AUTH-09 | Connexion avec pseudo inconnu | Message générique, aucune indication sur l'existence du pseudo |
| AUTH-10 | Connexion avec mauvais mot de passe | Refus, limitation des tentatives appliquée |
| AUTH-11 | Récupération par SMS sur numéro vérifié | Code à usage unique envoyé via fournisseur configuré |
| AUTH-12 | Réutilisation ou expiration du code SMS | Refus |
| AUTH-13 | Récupération par e-mail vérifié | Lien sécurisé envoyé |
| AUTH-14 | Récupération e-mail sans e-mail enregistré | Réponse générique, aucune fuite d'information |
| AUTH-15 | Code ou lien de récupération déjà utilisé | Refus |
| AUTH-16 | Tentatives répétées de connexion, inscription ou OTP | Limitation/rate limit appliquée |
| AUTH-17 | Appel direct aux fonctions privées sans session | Refus |
| AUTH-18 | Membre tente de lire la correspondance pseudo/identifiant d'un autre membre | Refus RLS/serveur |
| AUTH-19 | Membre change son mot de passe | Nouveau mot de passe requis à la prochaine connexion |
| AUTH-20 | Récupération du compte sans téléphone ni e-mail accessibles | Procédure assistée par administration, auditée, sans divulgation de secrets |

## Critères de sécurité bloquants

Aucun lancement si :
- le pseudo peut être énuméré par une API publique ;
- l'adresse e-mail ou le téléphone d'un autre membre peut être récupéré depuis le navigateur ;
- un code OTP peut être réutilisé ou n'expire pas ;
- les tentatives ne sont pas limitées ;
- les secrets ou mots de passe sont enregistrés dans les journaux ;
- une session peut être obtenue sans authentification valide ;
- les rôles administrateur peuvent être attribués lors de l'inscription publique.

## Preuve de concept technique préalable

Avant de développer l'écran final, prouver en environnement de test que le serveur TanStack Start peut :
1. recevoir le pseudo et le mot de passe ;
2. retrouver le compte de façon privée ;
3. établir une session Supabase valide dans le navigateur ;
4. ne jamais exposer l'e-mail interne, le téléphone ou une clé privilégiée ;
5. appliquer des limites d'essais et des réponses d'erreur génériques.

Si la preuve de concept ne peut pas être réalisée proprement avec le flux Supabase existant, revoir l'architecture d'identité avant toute migration.

## Dépendances à valider avant activation

- Fournisseur SMS et coût par message en Côte d'Ivoire / pays UEMOA ciblés.
- Configuration e-mail transactionnel et délivrabilité.
- Limites de taux et mécanismes anti-abus.
- Règles de conservation des données personnelles.
- Validation des migrations et politiques RLS générées par Lovable.

## État

- Matrice de tests : préparée.
- Tests exécutés : aucun.
- Authentification pseudo développée : non.
- SMS/e-mail configurés : non.
- Mise en production : interdite avant réussite des tests et revue de sécurité.
- Dépenses : aucune autorisée par ce document.
