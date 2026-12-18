# TONTI CASH — Réconciliation des anciens plans P2P avec les décisions V2

Date : 18 décembre 2026 — mise à jour : cycle métier fixé à 20 jours

## 1. Objet
Le fichier historique `.lovable/plan.md` décrit un module P2P en mode démo avec des règles provisoires. Le cahier des charges P2P validé le 17 décembre 2026 et le plan technique du moteur P2P précisent des décisions plus récentes.

Ce document identifie les écarts à résoudre avant toute implémentation. Il ne modifie pas le code, les migrations ou la base de données.

## 2. Sources comparées
- Plan historique du projet : `.lovable/plan.md`, lu dans le commit source `cc5fb35e7e50bf39af5aefb82a0ab742c1f563aa`.
- Cahier des charges : `docs/CAHIER-DES-CHARGES-P2P-TONTI-CASH.md`.
- Plan technique : `docs/PLAN-TECHNIQUE-MOTEUR-JUMELAGE-P2P.md`.
- Décisions d'authentification et d'assistance conservées dans les documents V2.

## 3. Écarts constatés et traitement recommandé

| Sujet | Ancien plan Lovable | Décision V2 documentée | Traitement avant codage |
|---|---|---|---|
| Cycle métier | Ancien plan : 10 jours | Nouvelle décision du propriétaire : cycle de 20 jours | Remplacer l'ancien paramètre de 10 jours par 20 jours. Cette durée de cycle est distincte des délais opérationnels de paiement et de confirmation de 24 heures |
| Caution | 10 % indicative, séparée | Aucune caution n'est retenue dans le cahier des charges P2P récent | Désactiver/omettre ce mécanisme tant qu'il n'est pas explicitement validé |
| Montants | Paramètres min/max dans p2p_settings | Ancienne décision de contribution de 5 000 à 1 000 000 FCFA mentionnée dans l'historique du projet, mais le cahier des charges P2P récent ne précise pas ici le barème final | Ne pas figer les limites dans le code avant confirmation du barème V2 |
| Double consentement | Match accepté par demandeur et contributeur avant création d'obligation | Le cahier des charges récent précise un parcours de jumelage et les validations de paiement, mais ne décrit pas complètement les écrans et la séquence de consentement du jumelage | Conserver le principe de consentement explicite comme garde-fou ; définir précisément les étapes UX et les délais de réponse avant codage |
| Couverture partielle | Plusieurs engagements peuvent couvrir une demande ; seules les obligations confirmées comptent comme couvertes | Les décisions P2P récentes ne détaillent pas encore le calcul de couverture partielle ni le fractionnement | Conserver comme proposition de conception à valider, pas comme règle définitive |
| Déclaration de paiement | Déclaration puis confirmation du bénéficiaire | Confirmation par le receveur ou l'administration après vérification ; pour USDT, capture ET TXID obligatoires | Mettre à jour le modèle de confirmation ; ne pas reprendre l'ancien flux de démo sans preuve blockchain |
| Délais | expiration de match / cycle pilotée par le paramétrage historique | 24 h pour payer après notification ; 24 h pour confirmer après déclaration, puis escalade à l'administration | Implémenter les deux échéances distinctes côté serveur |
| Chat | Admin inclus dans le modèle de lecture des messages | Administration en lecture seule ; aucune modification/suppression des messages | Restreindre strictement l'administration à la lecture ; notes et décisions séparées |
| Archivage | Pas de règle équivalente explicitée dans le plan historique | 5 jours après fin du jumelage ; litiges conservés jusqu'à clôture | Ajouter la règle d'archivage et les exceptions de conservation |
| Paiements | Démo uniquement, aucune collecte réelle | Aucun flux réel avant autorisations, vérifications et conformité | Maintenir strictement la démo jusqu'à validation |

## 4. Principes à conserver de l'ancien plan, sous réserve de validation
Les éléments suivants restent de bonnes protections de conception, mais ne valent pas validation finale de toutes les règles métier :
- opérations serveur transactionnelles et idempotentes ;
- RLS et contrôle des permissions ;
- journal d'événements append-only ;
- consentement explicite horodaté ;
- absence de privilège administrateur accordé à l'inscription publique ;
- distinction claire entre propositions, engagements et paiements effectivement confirmés ;
- aucun fonds simulé présenté comme un solde réel ou disponible ;
- aucun rendement garanti ni financement dépendant de nouvelles inscriptions.

## 5. Règles qui doivent être considérées comme prioritaires
Pour la conception V2, appliquer les décisions les plus récentes du cahier des charges :
1. P2P direct : le contributeur transfère directement au receveur.
2. Coordonnées de réception figées par jumelage.
3. Pas de conversion automatique FCFA/USDT.
4. Durée du cycle métier : 20 jours.
5. Délai de paiement : 24 heures à partir de la notification du jumelage.
6. Délai de confirmation : 24 heures après déclaration, puis vérification administrative si nécessaire.
7. USDT : capture et TXID obligatoires ; contrôle du réseau, du jeton, de l'adresse, du montant, du succès, des confirmations et de la non-réutilisation du hash.
8. Chat immuable ; administration en lecture seule.
9. Litige bloque la progression et prolonge la conservation.
10. Archivage ordinaire après 5 jours.
11. Aucune activation réelle ni promesse de rendement sans examen séparé.

## 6. Questions métier encore ouvertes
Ces questions doivent être tranchées avant de figer le modèle de données ou les écrans :
- Une demande peut-elle être couverte par plusieurs contributeurs ou doit-elle être financée par un seul contributeur ?
- Le montant minimum et maximum de chaque contribution reste-t-il de 5 000 à 1 000 000 FCFA ?
- Le double consentement du demandeur et du contributeur doit-il rester obligatoire pour chaque jumelage ?
- La durée du cycle métier est fixée à 20 jours. Les délais opérationnels de paiement et de confirmation restent distincts.
- Les anciennes formules de rendement 50 % / 100 % et la caution de 10 % sont-elles abandonnées pour cette V2 P2P ? Elles ne doivent pas être réintroduites automatiquement.

## 7. Consigne technique
Jusqu'à résolution des questions ci-dessus :
- ne pas reprendre les valeurs provisoires du plan historique comme paramètres actifs ;
- ne pas créer ou modifier de migration manuellement ;
- ne pas développer le moteur de calcul de rendement ou de caution ;
- conserver le mode démo et les données fictives ;
- ne pas envoyer de demande à Lovable tant que les crédits sont épuisés ;
- toute future modification applicative reste sur la branche `v2-security-p2p`, jamais sur `main`.

## 8. Conclusion
L'ancien plan fournit une base d'architecture utile, mais certains paramètres métier sont provisoires ou en conflit avec le cahier des charges récent. La prochaine implémentation devra s'appuyer sur une spécification réconciliée et validée, et non copier automatiquement le plan historique.
