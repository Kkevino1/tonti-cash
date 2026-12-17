# TONTI CASH — Cahier des charges fonctionnel P2P

> Version de travail — 17 décembre 2026. Ce document formalise les décisions prises. Il ne signifie pas que les fonctionnalités sont déjà développées, testées ou activées.

## 1. Objectif et périmètre

Définir le fonctionnement du jumelage entre contributeur et receveur, des paiements directs, du chat de jumelage, des preuves, des validations, des litiges, des notifications et des coordonnées de réception.

Le modèle retenu est P2P : les fonds sont transférés directement du contributeur vers le receveur. TONTI CASH organise le jumelage, conserve les éléments de suivi et permet la vérification. La plateforme ne doit pas être présentée comme détenant ou conservant les fonds.

## 2. Moyens de réception

Chaque membre peut enregistrer dans son profil les coordonnées suivantes :
- **FCFA — Wave :** numéro Mobile Money.
- **FCFA — PI-SPI :** alias PI-SPI.
- **USDT — BEP20 :** adresse de portefeuille sur BNB Smart Chain.

Pour chaque jumelage, le receveur choisit le moyen de réception correspondant à la devise de la contribution. Le contributeur envoie directement les fonds à l'adresse ou au numéro affiché. Aucun change automatique entre FCFA et USDT n'est effectué.

Les coordonnées exactes utilisées pour un jumelage sont copiées dans un instantané immuable associé à ce jumelage. Une modification ultérieure du profil ne change jamais les coordonnées d'un jumelage déjà engagé.

**Dépendances externes :** l'utilisation réelle de PI-SPI et de Wave dépend de l'accès autorisé, des intégrations et des conditions des prestataires. Ne pas afficher une intégration comme opérationnelle avant validation technique et contractuelle. Les transferts USDT nécessitent une vérification blockchain côté serveur et la confirmation du bon réseau, du jeton, du montant, de l'adresse destinataire et de la transaction.

## 3. Modification des coordonnées

- Pendant un jumelage engagé, les coordonnées utilisées sont verrouillées.
- Une modification demandée pendant ce jumelage ne prend effet qu'au prochain jumelage.
- À chaque fin de cycle, le membre dispose d'une modification libre de ses coordonnées.
- Toute modification supplémentaire en dehors de cette possibilité exige l'autorisation de l'administration TONTI CASH.
- Le système conserve l'historique des changements : auteur, date, anciennes et nouvelles coordonnées, motif et approbation éventuelle.
- Le membre est notifié dans la plateforme lorsqu'une modification est enregistrée ou approuvée.

## 4. Parcours de paiement et validations

1. Le système crée le jumelage et ouvre un chat privé dédié.
2. Le receveur sélectionne le moyen de réception disponible pour ce jumelage.
3. Le contributeur consulte les coordonnées figées dans le jumelage et effectue le transfert directement.
4. Le contributeur déclare le paiement et ajoute la référence, le hash de transaction ou une preuve justificative.
5. La réception peut être confirmée par le receveur **ou** par l'administration, après vérification appropriée.
6. La déclaration du contributeur, seule, ne constitue jamais une confirmation de réception.
7. Une confirmation est enregistrée avec l'identité du validateur, la date, l'heure, le moyen et la référence de paiement.
8. Les transitions sont exécutées côté serveur, de façon atomique et idempotente. Un paiement ne peut pas être confirmé deux fois.

### Preuve obligatoire pour un transfert USDT BEP20

Pour déclarer un transfert de cryptomonnaie, le contributeur doit fournir **les deux éléments suivants** :

1. **Une capture d'écran** du portefeuille ou de la plateforme utilisée, montrant les détails du transfert (montant, devise, adresse destinataire et état affiché).
2. **Le hash de transaction (TXID)** correspondant au transfert sur le réseau BNB Smart Chain (BEP20).

Le dossier reste en attente tant que les deux éléments ne sont pas fournis. La capture sert de pièce justificative, mais elle peut être falsifiée et ne confirme jamais à elle seule la réception.

Le système ou l'administration doit vérifier le hash sur un explorateur blockchain ou auprès d'une source blockchain fiable et contrôler au minimum :
- que la transaction existe et a réussi sur le réseau BNB Smart Chain ;
- que le jeton transféré est bien le bon USDT BEP20 ;
- que l'adresse destinataire correspond exactement aux coordonnées figées du jumelage ;
- que le montant reçu correspond au montant attendu ;
- que la transaction dispose du nombre de confirmations requis ;
- que le hash n'a pas déjà été utilisé pour un autre paiement TONTI CASH.

La confirmation ne peut être validée qu'après ces contrôles. En cas de hash invalide, transaction échouée, mauvais réseau, montant insuffisant ou adresse incorrecte, le paiement reste non confirmé et le dossier peut être transmis à l'administration. Aucun membre ne doit communiquer sa phrase de récupération (seed phrase) ni sa clé privée.

Pour Wave ou PI-SPI, vérifier la référence et, lorsque disponible, utiliser un mécanisme de confirmation fiable du prestataire ou de l'établissement participant.

## 5. Délais et conséquences

### 5.1 Délai de paiement — 24 heures

Le contributeur dispose de 24 heures à partir de la notification du jumelage pour effectuer le transfert.

Si le paiement n'est pas effectué dans ce délai :
- le jumelage est annulé automatiquement ;
- le compte du contributeur est temporairement suspendu ;
- le receveur est automatiquement replacé dans le système de jumelage afin de recevoir un nouveau partenaire ;
- l'administration reçoit une notification ;
- le membre suspendu peut présenter une justification ;
- seule l'administration peut autoriser la réactivation du compte.

Le système doit protéger le receveur contre toute perte de progression causée par le retard d'un autre membre.

### 5.2 Délai de confirmation — 24 heures

Après la déclaration du paiement par le contributeur, le receveur dispose de 24 heures pour confirmer la réception.

En l'absence de confirmation à l'expiration de ce délai :
- le dossier est automatiquement signalé à l'administration ;
- le paiement reste en attente et ne fait pas progresser le cycle tant qu'il n'est pas vérifié ;
- l'administration examine les éléments disponibles et prend une décision motivée.

Le dépassement du délai ne signifie pas automatiquement que le paiement a échoué.

## 6. Chat privé et espace de preuves

Chaque jumelage possède un chat privé entre le contributeur et le receveur.

Les deux partenaires peuvent :
- échanger des messages ;
- joindre des preuves et reçus ;
- partager les références ou identifiants de transaction ;
- signaler un problème ou ouvrir un litige.

### Intégrité des échanges
- Après envoi, les partenaires ne peuvent ni modifier ni supprimer définitivement un message ou une preuve.
- Une correction se fait par un nouveau message.
- Chaque élément est horodaté et conserve l'identité de son auteur.
- Les pièces jointes doivent être protégées contre le remplacement ou la suppression non autorisés.

### Accès de l'administration
- L'administration peut consulter les messages et les preuves en lecture seule.
- Elle ne peut pas écrire dans le chat, modifier ou supprimer les messages, ni remplacer les pièces jointes.
- Les décisions, notes internes et motifs administratifs sont enregistrés dans un espace administratif séparé du chat.
- Les accès administratifs au dossier doivent être journalisés.

## 7. Litiges

Lorsqu'un paiement est contesté :
1. le dossier de paiement et le jumelage sont placés en état de vérification ;
2. les deux partenaires peuvent transmettre des éléments dans le chat ;
3. l'administration consulte les échanges et les preuves en lecture seule ;
4. l'administration vérifie la transaction auprès de la source appropriée ;
5. elle enregistre une décision motivée dans l'espace administratif séparé ;
6. le dossier reste conservé au-delà du délai normal d'archivage jusqu'à la clôture du litige.

Aucun jumelage ne doit progresser sur la seule base d'une déclaration contestée ou non vérifiée.

## 8. Conservation et archivage

- Les messages et preuves restent accessibles pendant le jumelage.
- Après la fin du jumelage, ils restent dans l'espace actif pendant 5 jours, puis sont archivés automatiquement.
- Les dossiers faisant l'objet d'un litige, d'une enquête ou d'une obligation de conservation sont exclus de l'archivage ordinaire et conservés jusqu'à clôture.
- L'archivage ne doit pas détruire l'intégrité des preuves ni l'historique d'audit.
- La durée légale définitive de conservation doit être validée au regard des obligations applicables en Côte d'Ivoire et dans les pays desservis.

## 9. Notifications internes

Toutes les notifications sont affichées directement dans TONTI CASH. Aucun SMS ou WhatsApp n'est requis dans le périmètre initial.

Événements notifiés :
- nouveau jumelage (contributeur et receveur) ;
- nouveau message (partenaire concerné) ;
- paiement déclaré (receveur et administration) ;
- réception confirmée (contributeur et administration) ;
- rappel avant expiration du délai de paiement ;
- délai de confirmation dépassé (administration) ;
- jumelage annulé (deux partenaires) ;
- suspension, demande de justification et décision de réactivation (membre concerné) ;
- changement de coordonnées et approbation éventuelle (membre concerné) ;
- ouverture, mise à jour et décision de litige (partenaires concernés selon les droits).

L'interface prévoit une cloche avec compteur de notifications non lues, un historique horodaté et un lien vers le jumelage concerné. Les notifications importantes sont conservées dans l'historique et ne sont pas effacées automatiquement avant consultation selon la règle fonctionnelle définie.

## 10. États métier recommandés

Les états doivent être gérés côté serveur et les transitions autorisées doivent être explicites :
- `matched_waiting_payment` — jumelage créé, paiement attendu ;
- `payment_declared` — paiement déclaré, preuve déposée ;
- `receipt_confirmed` — réception confirmée par le receveur ou l'administration ;
- `verification_required` — délai de confirmation dépassé ou vérification requise ;
- `disputed` — paiement contesté ;
- `cancelled_nonpayment` — jumelage annulé pour non-paiement ;
- `archived` — dossier archivé après la période de 5 jours ;
- `closed` — dossier terminé après vérifications et éventuels litiges.

La suspension du compte est un état de compte distinct de l'état du jumelage. Les décisions administratives doivent toujours enregistrer un motif.

## 11. Exigences techniques et sécurité

- Contrôler les permissions par RLS et par vérifications serveur.
- Ne jamais faire confiance aux statuts, rôles, montants, identifiants de partenaire ou validations envoyés par le navigateur.
- Les échéances de 24 heures sont calculées côté serveur.
- Prévenir les doubles paiements, les doubles confirmations et les transitions concurrentes.
- Conserver un journal d'audit append-only des changements sensibles.
- Protéger les coordonnées personnelles et ne les révéler qu'aux partenaires concernés au moment autorisé.
- Ne jamais demander ni stocker une phrase secrète ou une clé privée de portefeuille.
- Ne jamais exposer de clé secrète de prestataire dans le navigateur ou le dépôt.
- L'administration a des droits de validation et de décision dans les fonctions dédiées, mais un accès strictement en lecture seule au contenu du chat.
- Les mécanismes de stockage des preuves doivent empêcher leur altération et contrôler leur accès.

## 12. Conditions préalables à l'activation réelle

Avant tout paiement réel :
- confirmer les accès et autorisations d'intégration Wave et PI-SPI ;
- déterminer les modalités exactes de vérification des paiements FCFA ;
- définir et tester la vérification blockchain USDT BEP20 ;
- vérifier le cadre réglementaire applicable aux activités et flux de paiement dans l'UEMOA ;
- faire valider les conditions d'utilisation, la confidentialité et les durées de conservation ;
- réussir les tests de sécurité, de RLS, de concurrence et de litige.

Aucun rendement ou gain ne doit être présenté comme garanti. Les règles financières historiques du projet nécessitent une analyse juridique et réglementaire distincte avant toute mise en œuvre.

## 13. Plan de réalisation sans dépense supplémentaire

1. **Documentation :** valider ce cahier des charges et les règles de gestion.
2. **Audit :** examiner le code, le schéma, les politiques RLS et les fonctions existantes.
3. **Conception :** préparer le modèle de données et les transitions sans modifier les migrations gérées par Lovable.
4. **Développement :** implémenter les fonctionnalités via le flux Lovable lorsque les crédits seront disponibles, ou par des changements compatibles et non générés sans toucher aux fichiers gérés par Lovable.
5. **Tests :** utiliser uniquement des données fictives et un environnement de prévisualisation.
6. **Activation :** attendre les autorisations prestataires, la conformité et la validation complète avant d'accepter des paiements réels.

## 14. État de réalisation

À la date de cette version, ce document formalise les décisions fonctionnelles. Il ne prouve pas que le chat, les notifications, le moteur de jumelage, les validations, les intégrations Wave/PI-SPI ou la vérification USDT sont développés ou opérationnels. Le projet Lovable était précédemment signalé sans crédits disponibles ; aucune dépense ni publication n'est déclenchée par ce document.


## 15. Inscription, connexion et récupération du compte

### 15.1 Inscription
Les champs retenus sont :
- pseudo unique ;
- numéro de téléphone obligatoire et vérifié par code SMS ;
- mot de passe et confirmation du mot de passe ;
- adresse e-mail facultative.

Le numéro de téléphone sert à vérifier le compte et à récupérer l'accès. Il n'est pas l'identifiant de connexion.

### 15.2 Connexion
La connexion se fait **uniquement avec le pseudo et le mot de passe**. La connexion directe par numéro de téléphone ou par adresse e-mail n'est pas proposée.

Le pseudo doit être normalisé et unique. Sa recherche et son association au compte doivent être effectuées côté serveur, sans exposer les adresses e-mail ni permettre d'énumérer les comptes. Les erreurs de connexion doivent rester génériques et les tentatives doivent être limitées.

### 15.3 Mot de passe oublié
Le membre peut demander une réinitialisation :
- par e-mail, si une adresse e-mail a été ajoutée et vérifiée ;
- par SMS, sur le numéro de téléphone vérifié.

La réinitialisation exige un lien ou un code temporaire à usage unique, une durée d'expiration, une limitation des tentatives et une notification de sécurité après changement. Si le membre n'a pas d'e-mail enregistré, la récupération se fait par SMS.

### 15.4 Précaution technique
L'authentification actuelle du projet repose sur Supabase Auth avec e-mail et mot de passe. La connexion par pseudo nécessite donc une résolution sécurisée côté serveur ou une architecture d'identité adaptée. Ne jamais créer une recherche publique qui retourne l'e-mail associé à un pseudo. Le parcours exact doit être validé avec les capacités Supabase disponibles avant développement. Aucun changement manuel des migrations gérées par Lovable n'est autorisé.

## 16. Assistance — contacter l'administration

Un espace **« Contacter l'administration »** est disponible depuis l'espace membre, distinct du chat privé d'un jumelage.

Le membre peut ouvrir une demande pour :
- accès au compte et connexion ;
- contribution ou paiement ;
- jumelage ;
- réception non confirmée ;
- coordonnées et informations personnelles ;
- réclamation ou contestation ;
- toute autre préoccupation.

Chaque demande comprend un sujet ou une catégorie, une description, une date de création et, si nécessaire, des pièces jointes. Le membre peut consulter les réponses et l'historique de sa demande dans la plateforme.

L'administration peut consulter les demandes, répondre, demander des précisions, classer et faire évoluer leur statut : nouvelle, en cours, en attente du membre, résolue ou clôturée. Chaque réponse et changement de statut est horodaté et associé à son auteur. Le membre reçoit une notification interne lorsqu'une réponse ou une mise à jour est publiée.

Les pièces jointes sont soumises aux mêmes exigences de confidentialité, de contrôle d'accès et d'intégrité que les preuves de jumelage. Une demande d'assistance ne donne pas à l'administration le droit de modifier les messages du chat privé de jumelage.

## 17. État de réalisation — ajout des fonctions compte et assistance

Les sections 15 et 16 sont des exigences fonctionnelles documentées. Elles ne signifient pas que la connexion par pseudo, la récupération par e-mail/SMS ou le centre d'assistance sont déjà développés, connectés à un service SMS/e-mail, testés ou activés. Les coûts et conditions des prestataires SMS/e-mail doivent être vérifiés avant toute activation ; aucune dépense n'est autorisée par cette spécification.
