# E-mails de notification Shopify — Le Gué des Moines

Modèles aux couleurs de la brasserie (fond sombre, accent ambre, titres compressés).
Ils sont **générés** par `build.js` : pour changer le style ou un texte, modifier
`build.js` puis lancer `node shopify/notifications/build.js`.

## Installer un modèle

1. Admin Shopify → **Paramètres → Notifications → Notifications client**.
2. Ouvrir la notification (colonne « Notification Shopify » ci-dessous) → **Modifier le code**.
3. Remplacer tout le **Corps de l'e-mail (HTML)** par le contenu du fichier `.liquid`.
4. Facultatif : remplacer l'**Objet** par l'objet conseillé.
5. **Aperçu** puis **Envoyer un e-mail test**, et enregistrer.
   En cas de souci : **Rétablir la valeur par défaut**.

## Commandes

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Confirmation de commande (*Order confirmation*) | [`confirmation-commande.liquid`](./confirmation-commande.liquid) | `Commande {{ order_name }} confirmée — merci !` |
| Commande modifiée (*Order edited*) | [`commande-modifiee.liquid`](./commande-modifiee.liquid) | `Votre commande {{ order_name }} a été modifiée` |
| Facture de commande (*Order invoice*) | [`facture-commande.liquid`](./facture-commande.liquid) | `Facture de votre commande {{ order_name }}` |
| Facture de commande préliminaire (*Draft order invoice*) | [`facture-commande-preliminaire.liquid`](./facture-commande-preliminaire.liquid) | `Votre devis {{ name }} — Le Gué des Moines` |
| Commande annulée (*Order cancelled*) | [`commande-annulee.liquid`](./commande-annulee.liquid) | `Commande {{ order_name }} annulée` |
| Remboursement de commande (*Order refund*) | [`remboursement.liquid`](./remboursement.liquid) | `Remboursement de votre commande {{ order_name }}` |
| Reçu de paiement de commande (*Order payment receipt*) | [`recu-paiement-commande.liquid`](./recu-paiement-commande.liquid) | `Paiement reçu pour la commande {{ order_name }}` |
| Erreur de paiement (*Payment error*) | [`erreur-paiement.liquid`](./erreur-paiement.liquid) | `Problème de paiement pour la commande {{ order_name }}` |
| Réussite du paiement en attente (*Pending payment success*) | [`paiement-en-attente-reussi.liquid`](./paiement-en-attente-reussi.liquid) | `Paiement accepté — commande {{ order_name }}` |
| Échec du paiement en attente (*Pending payment error*) | [`paiement-en-attente-echec.liquid`](./paiement-en-attente-echec.liquid) | `Votre paiement n’a pas abouti — commande {{ order_name }}` |
| Reçu de point de vente et mobile (*POS and mobile receipt*) | [`recu-point-de-vente.liquid`](./recu-point-de-vente.liquid) | `Votre reçu — Le Gué des Moines` |

## Retrait en magasin

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Prête pour le retrait (*Ready for local pickup*) | [`pret-pour-retrait.liquid`](./pret-pour-retrait.liquid) | `Votre commande {{ order_name }} vous attend à la brasserie !` |
| Récupérée par le client (*Picked up by customer*) | [`commande-retiree.liquid`](./commande-retiree.liquid) | `Merci pour votre visite à la brasserie !` |

## Livraison locale

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| En cours de livraison locale (*Out for local delivery*) | [`livraison-locale-en-cours.liquid`](./livraison-locale-en-cours.liquid) | `Vos bières arrivent ! Commande {{ order_name }}` |
| Commande locale livrée (*Local order delivered*) | [`livraison-locale-effectuee.liquid`](./livraison-locale-effectuee.liquid) | `C’est livré ! Commande {{ order_name }}` |
| Livraison locale manquée (*Local order missed delivery*) | [`livraison-locale-manquee.liquid`](./livraison-locale-manquee.liquid) | `Nous sommes passés… Commande {{ order_name }}` |

## Expédition

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Confirmation d’expédition (*Shipping confirmation*) | [`confirmation-expedition.liquid`](./confirmation-expedition.liquid) | `Votre colis est en route ! Commande {{ order_name }}` |
| Mise à jour de l’expédition (*Shipping update*) | [`mise-a-jour-expedition.liquid`](./mise-a-jour-expedition.liquid) | `Suivi mis à jour — commande {{ order_name }}` |
| En cours de livraison (*Out for delivery*) | [`en-cours-de-livraison.liquid`](./en-cours-de-livraison.liquid) | `Votre colis arrive ! Commande {{ order_name }}` |
| Livrée (*Delivered*) | [`colis-livre.liquid`](./colis-livre.liquid) | `Colis livré ! Commande {{ order_name }}` |

## Clients

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Invitation de compte client (*Customer account invite*) | [`invitation-compte-client.liquid`](./invitation-compte-client.liquid) | `Activez votre compte Le Gué des Moines` |
| Bienvenue dans le compte client (*Customer account welcome*) | [`bienvenue-compte-client.liquid`](./bienvenue-compte-client.liquid) | `Bienvenue au Gué des Moines !` |
| Réinitialisation du mot de passe du compte client (*Customer account password reset*) | [`reinitialisation-mot-de-passe.liquid`](./reinitialisation-mot-de-passe.liquid) | `Réinitialisez votre mot de passe` |
| Contacter le client (*Contact customer*) | [`contacter-client.liquid`](./contacter-client.liquid) | `(objet saisi au moment de l’envoi)` |

## Cartes-cadeaux

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Carte-cadeau créée (*Gift card created*) | [`carte-cadeau-creee.liquid`](./carte-cadeau-creee.liquid) | `Votre carte-cadeau Le Gué des Moines` |

## Paiement abandonné

| Notification Shopify | Fichier | Objet conseillé |
|---|---|---|
| Paiement abandonné (*Abandoned checkout*) | [`paiement-abandonne.liquid`](./paiement-abandonne.liquid) | `Vos bières vous attendent…` |

## Non couverts

- **Confirmation marketing client** (double opt-in) et **retours** : laissés aux modèles
  Shopify par défaut (variables non documentées / flux non utilisé par la brasserie).
- Les e-mails envoyés au **personnel** (nouvelle commande, etc.) ne sont pas concernés.
