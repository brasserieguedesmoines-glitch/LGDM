#!/usr/bin/env node
/*
  Génère les modèles d'e-mails de notification Shopify du Gué des Moines.

    node shopify/notifications/build.js

  Chaque fichier .liquid produit est autonome (Shopify ne partage pas de
  snippets entre notifications) : on le colle tel quel dans
  Admin Shopify → Paramètres → Notifications → [notification] → Modifier le code.
  Le README.md liste la correspondance fichier → notification → objet conseillé.

  Pour changer le style de tous les e-mails, modifier ce fichier puis relancer.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── Identité ────────────────────────────────────────────────────────────────
const C = {
  bg: '#0D0D0D', card: '#1A1714', cardBorder: '#2A241E', tile: '#201C18', tileBorder: '#2E2720',
  accent: '#F0921E', pill: '#5C3A17', white: '#FFFFFF', grey: '#A8A39A', muted: '#8A857D',
  dim: '#6F6A63', cream: '#F4EFE8',
};
const FD = "'Anton', Impact, 'Haettenschweiler', 'Arial Narrow Bold', sans-serif";
const FB = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const LOGO = 'https://cdn.shopify.com/s/files/1/0864/4604/7574/files/BL.png?v=1771491433';
const BREWERY = {
  name: 'Brasserie Le Gué des Moines',
  address: '31 rue de la Briqueterie, 31150 Bruguières',
  phone: '09&nbsp;67&nbsp;48&nbsp;99&nbsp;63',
  tel: '+33967489963',
  maps: 'https://www.google.com/maps/search/?api=1&amp;query=Brasserie+Le+Gu%C3%A9+des+Moines+31+rue+de+la+Briqueterie+31150+Brugui%C3%A8res',
};

// ─── Liquid commun ───────────────────────────────────────────────────────────
const SETUP_NAME = `
{%- assign first_name = '' -%}
{%- if customer.first_name != blank -%}
  {%- assign first_name = customer.first_name -%}
{%- elsif billing_address.first_name != blank -%}
  {%- assign first_name = billing_address.first_name -%}
{%- elsif shipping_address.first_name != blank -%}
  {%- assign first_name = shipping_address.first_name -%}
{%- endif -%}`;

const SETUP_ORDER = `
{%- assign ref = order_name | default: name -%}
{%- if delivery_method == 'pick-up' -%}
  {%- assign mode_value = 'Retrait' -%}
  {%- assign mode_label = 'À la brasserie' -%}
  {%- assign eta_label = 'Retrait estimé' -%}
{%- elsif delivery_method == 'local' -%}
  {%- assign mode_value = 'Livraison' -%}
  {%- assign mode_label = 'Livraison locale' -%}
  {%- assign eta_label = 'Livraison estimée' -%}
{%- elsif requires_shipping -%}
  {%- assign mode_value = 'Expédition' -%}
  {%- assign mode_label = 'À domicile' -%}
  {%- assign eta_label = 'Livraison estimée' -%}
{%- else -%}
  {%- assign mode_value = 'Confirmée' -%}
  {%- assign mode_label = 'Statut' -%}
  {%- assign eta_label = '' -%}
{%- endif -%}
{%- assign eta = consolidated_estimated_delivery_time | default: delivery.consolidated_estimated_delivery_time -%}
{%- assign eta_multi = has_multiple_delivery_methods | default: delivery.has_multiple_delivery_methods -%}
{%- assign show_eta = false -%}
{%- if eta != blank and eta_label != '' -%}
  {%- unless eta_multi -%}{%- assign show_eta = true -%}{%- endunless -%}
{%- endif -%}`;

// Totaux : sous-total des lignes affichées, puis remise panier = écart avec subtotal_price.
const SETUP_TOTALS = `
{%- assign total_lines = subtotal_line_items | default: line_items -%}
{%- assign items_subtotal = 0 -%}
{%- for line in total_lines -%}
  {%- assign items_subtotal = items_subtotal | plus: line.final_line_price -%}
{%- endfor -%}
{%- assign order_discount = items_subtotal | minus: subtotal_price -%}
{%- assign discount_titles = '' -%}
{%- for discount_application in discount_applications -%}
  {%- if discount_application.target_selection == 'all' -%}
    {%- if discount_application.target_type == 'line_item' -%}
      {%- if discount_titles != '' -%}{%- assign discount_titles = discount_titles | append: ', ' -%}{%- endif -%}
      {%- assign discount_titles = discount_titles | append: discount_application.title -%}
    {%- endif -%}
  {%- endif -%}
{%- endfor -%}`;

// ─── Petits éléments ─────────────────────────────────────────────────────────
const when = (cond, html) => `\n{%- if ${cond} -%}${html}\n{%- endif -%}`;
const txt = (size, lh, color, extra = '') => `font-family:${FB}; font-size:${size}px; line-height:${lh}px; color:${color};${extra ? ' ' + extra : ''}`;
const disp = (size, lh, color, extra = '') => `font-family:${FD}; font-weight:400; font-size:${size}px; line-height:${lh}px; text-transform:uppercase; color:${color};${extra ? ' ' + extra : ''}`;

const pill = (text) => `
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                        <td style="border:1px solid ${C.pill}; border-radius:999px; padding:7px 16px; ${txt(11, 14, C.accent, 'font-weight:700; letter-spacing:2px; text-transform:uppercase;')}">&bull;&nbsp; ${text}</td>
                      </tr>
                    </table>`;

const label = (text) => `<div style="${txt(11, 14, C.accent, 'font-weight:700; letter-spacing:2px; text-transform:uppercase;')}">&bull;&nbsp; ${text}</div>`;

const row = (inner, pad = '28px 32px', align = '') =>
  `\n                <tr>\n                  <td class="px"${align ? ` align="${align}"` : ''} style="padding:${pad};">${inner}\n                  </td>\n                </tr>`;

const card = (inner) => `
          <tr>
            <td bgcolor="${C.card}" style="background:${C.card}; border:1px solid ${C.cardBorder}; border-radius:24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${inner}
              </table>
            </td>
          </tr>
          <tr><td style="height:16px; line-height:16px; font-size:0;">&nbsp;</td></tr>`;

const button = (href, text) => `
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                        <td align="center" bgcolor="${C.accent}" style="background:${C.accent}; border-radius:999px;">
                          <a href="${href}" class="display" style="display:inline-block; padding:15px 36px; ${disp(18, 22, C.bg, 'letter-spacing:1.5px; text-decoration:none; border-radius:999px;')}">${text}&nbsp;&#8599;</a>
                        </td>
                      </tr>
                    </table>`;

const ghostButtons = (items) => `
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;">
                      <tr>${items.map((b, i) => `${i ? `
                        <td style="width:8px; font-size:0;">&nbsp;</td>` : ''}
                        <td style="border:1px solid ${C.pill}; border-radius:999px;">
                          <a href="${b.href}" style="display:inline-block; padding:9px 18px; ${txt(13, 16, C.accent, 'font-weight:600; text-decoration:none; white-space:nowrap;')}">${b.text}</a>
                        </td>`).join('')}
                      </tr>
                    </table>`;

// ─── Blocs ───────────────────────────────────────────────────────────────────
function stats(items) {
  const n = items.length;
  const widths = n === 3 ? ['33%', '34%', '33%'] : ['50%', '50%'];
  const cells = items.map((s, i) => {
    const first = i === 0, last = i === n - 1;
    const pad = first ? '0 5px 0 0' : last ? '0 0 0 5px' : '0 5px';
    const cls = last ? 'stack stat-last' : 'stack stat-gap';
    return `
                        <td class="${cls}" width="${widths[i]}" valign="top" style="padding:${pad};">
                          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                              <td class="stat-card" align="center" bgcolor="${C.tile}" style="background:${C.tile}; border:1px solid ${C.tileBorder}; border-radius:16px; padding:16px 8px;">${s.html || `
                                <div class="display" style="${disp(24, 30, s.accent ? C.accent : C.white)}">${s.value}</div>
                                <div style="${txt(12, 16, C.grey, 'padding-top:4px;')}">${s.label}</div>`}
                              </td>
                            </tr>
                          </table>
                        </td>`;
  }).join('');
  return `
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>${cells}
                      </tr>
                    </table>`;
}

const statOrder = { value: '{{ ref }}', label: 'N° de commande' };
const statTotal = { value: '{{ total_price | money }}', label: 'Total TTC', accent: true };
const statMode = {
  html: `
                                {%- if show_eta -%}
                                <div class="display" style="${disp(24, 30, C.white)}">{{ eta }}</div>
                                <div style="${txt(12, 16, C.grey, 'padding-top:4px;')}">{{ eta_label }}</div>
                                {%- else -%}
                                <div class="display" style="${disp(24, 30, C.white)}">{{ mode_value }}</div>
                                <div style="${txt(12, 16, C.grey, 'padding-top:4px;')}">{{ mode_label }}</div>
                                {%- endif -%}`,
};

/**
 * Carte d'en-tête : badge, titre sur deux lignes (blanc puis ambre), texte,
 * bandeau de stats, bouton principal et lien secondaire.
 */
function hero({ badge, t1, t2, intro, stats: st, cta, link }) {
  let h = row(pill(badge), '40px 40px 8px', 'center');
  h += row(`
                    <h1 class="h1 display" style="margin:0; ${disp(52, 56, C.white, 'letter-spacing:0.5px;')}">
                      ${t1}${t2 ? `<br>
                      <span style="color:${C.accent};">${t2}</span>` : ''}
                    </h1>`, '18px 40px 0', 'center');
  if (intro) h += row(`\n                    <div style="${txt(16, 25, C.grey)}">${intro}</div>`, '18px 56px 0', 'center');
  if (st) h += row(stats(st), '30px 32px 0');
  if (cta) {
    const r = row(button(cta.href, cta.text), '30px 32px 0', 'center');
    h += cta.cond ? when(cta.cond, r) : r;
  }
  h += row(link ? `\n                    <div style="${txt(14, 20, C.grey)}">${link}</div>` : '', link ? '16px 32px 40px' : '0 32px 40px', 'center');
  return card(h);
}

const shopLink = (text = 'découvrir nos autres bières') =>
  `ou <a href="{{ shop.url }}" style="color:${C.accent}; text-decoration:none; font-weight:600;">${text}</a>`;

function pickupCard(title = 'Où retirer votre commande') {
  return card(row(`
                    ${label(title)}
                    <div class="display" style="padding-top:12px; ${disp(24, 30, C.white)}">${BREWERY.name}</div>
                    <div style="${txt(15, 22, C.grey, 'padding-top:4px;')}">${BREWERY.address}</div>
                    <div style="${txt(14, 21, C.grey, 'padding-top:12px;')}">Pensez à indiquer votre numéro de commande <strong style="color:${C.white};">{{ ref }}</strong> en arrivant.</div>${ghostButtons([
    { href: BREWERY.maps, text: 'Itinéraire&nbsp;&#8599;' },
    { href: `tel:${BREWERY.tel}`, text: BREWERY.phone },
  ])}`));
}

function addressCard(title = 'Adresse de livraison') {
  return card(row(`
                    ${label(title)}
                    <div class="addr" style="${txt(15, 22, C.grey, 'padding-top:12px;')}">{{ shipping_address | format_address }}</div>
                    {%- if shipping_method.title != blank -%}
                    <div style="${txt(14, 20, C.white, 'padding-top:10px;')}">{{ shipping_method.title }}</div>
                    {%- endif -%}`));
}

/** Retrait → carte brasserie ; sinon adresse de livraison si elle existe. */
const deliveryBlock = () => `
{%- if delivery_method == 'pick-up' -%}${pickupCard()}
{%- elsif shipping_address -%}${addressCard()}
{%- endif -%}`;

function trackingCard() {
  return when('fulfillment.tracking_numbers.size > 0 or fulfillment.tracking_company != blank', card(row(`
                    ${label('Suivi du colis')}
                    {%- if fulfillment.tracking_company != blank -%}
                    <div class="display" style="padding-top:12px; ${disp(24, 30, C.white)}">{{ fulfillment.tracking_company }}</div>
                    {%- endif -%}
                    {%- for tracking_number in fulfillment.tracking_numbers -%}
                      {%- assign tracking_url = fulfillment.tracking_urls[forloop.index0] -%}
                    <div style="${txt(15, 22, C.grey, 'padding-top:6px;')}">N° de suivi&nbsp;: {% if tracking_url != blank %}<a href="{{ tracking_url }}" style="color:${C.accent}; font-weight:600; text-decoration:none;">{{ tracking_number }}&nbsp;&#8599;</a>{% else %}<span style="color:${C.white}; font-weight:600;">{{ tracking_number }}</span>{% endif %}</div>
                    {%- endfor -%}`)));
}

function contactCard(title, body) {
  return card(row(`
                    ${label(title)}
                    <div style="${txt(15, 23, C.grey, 'padding-top:12px;')}">${body}</div>${ghostButtons([
    { href: `tel:${BREWERY.tel}`, text: BREWERY.phone },
    { href: 'mailto:{{ shop.email }}', text: 'Nous écrire' },
  ])}`));
}

function messageCard(title, liquidExpr) {
  return card(row(`
                    ${label(title)}
                    <div style="${txt(15, 24, C.white, 'padding-top:12px;')}">{{ ${liquidExpr} | escape | newline_to_br }}</div>`));
}

// Ligne d'article : utilise les variables Liquid `line` (article) et `qty` (quantité).
function itemRow(withPrice) {
  const sep = `{% if row_i > 0 %} border-top:1px solid ${C.cardBorder};{% endif %}`;
  return `
                        {%- if line.product.title != blank -%}
                          {%- assign line_title = line.product.title -%}
                        {%- else -%}
                          {%- assign line_title = line.title -%}
                        {%- endif -%}
                        {%- assign line_variant = '' -%}
                        {%- if line.variant.title != blank and line.variant.title != 'Default Title' -%}
                          {%- assign line_variant = line.variant.title -%}
                        {%- endif -%}
                      <tr>
                        <td width="64" valign="middle" style="padding:12px 0;${sep}">
                          <table role="presentation" width="64" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                              <td width="64" height="64" align="center" valign="middle" bgcolor="${C.cream}" style="background:${C.cream}; border-radius:14px; width:64px; height:64px;">
                                {%- if line.image -%}
                                <img src="{{ line | img_url: 'compact_cropped' }}" width="64" height="64" alt="{{ line_title | escape }}" style="display:block; width:64px; height:64px; border-radius:14px;">
                                {%- else -%}
                                <span class="display" style="${disp(22, 26, C.pill)}">{{ line_title | slice: 0 }}</span>
                                {%- endif -%}
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td valign="middle" style="padding:12px 12px 12px 16px;${sep}">
                          <div class="display" style="${disp(18, 22, C.white, 'letter-spacing:0.3px;')}">{{ line_title }}</div>
                          ${withPrice ? `<div style="${txt(13, 18, C.grey, 'padding-top:3px;')}">{% if line_variant != '' %}{{ line_variant }} &middot; {% endif %}Qté&nbsp;{{ qty }}</div>` : `{%- if line_variant != '' -%}<div style="${txt(13, 18, C.grey, 'padding-top:3px;')}">{{ line_variant }}</div>{%- endif -%}`}
                          {%- if line.selling_plan_allocation -%}
                          <div style="${txt(12, 16, C.grey, 'padding-top:2px;')}">{{ line.selling_plan_allocation.selling_plan.name }}</div>
                          {%- endif -%}${withPrice ? `
                          {%- for discount_allocation in line.discount_allocations -%}
                            {%- if discount_allocation.discount_application.target_selection != 'all' -%}
                          <div style="${txt(12, 16, C.accent, 'padding-top:2px;')}">{{ discount_allocation.discount_application.title }} (−{{ discount_allocation.amount | money }})</div>
                            {%- endif -%}
                          {%- endfor -%}` : ''}
                        </td>
                        <td align="right" valign="middle" style="padding:12px 0; white-space:nowrap;${sep}">${withPrice ? `
                          {%- if line.original_line_price != line.final_line_price -%}
                          <div style="${txt(12, 16, C.dim, 'text-decoration:line-through;')}">{{ line.original_line_price | money }}</div>
                          {%- endif -%}
                          <div style="${txt(15, 20, C.white, 'font-weight:600;')}">{% if line.final_line_price > 0 %}{{ line.final_line_price | money }}{% else %}Offert{% endif %}</div>` : `
                          <div style="${txt(15, 20, C.white, 'font-weight:600;')}">&times;&nbsp;{{ qty }}</div>`}
                        </td>
                      </tr>
                        {%- assign row_i = row_i | plus: 1 -%}`;
}

const loops = {
  order: (r) => `
                      {%- for line in subtotal_line_items -%}
                        {%- assign qty = line.quantity -%}${r}
                      {%- endfor -%}`,
  lines: (r) => `
                      {%- for line in line_items -%}
                        {%- assign qty = line.quantity -%}${r}
                      {%- endfor -%}`,
  edited: (r) => `
                      {%- for line in subtotal_line_items -%}
                        {%- if line.current_quantity == 0 -%}{%- continue -%}{%- endif -%}
                        {%- assign qty = line.current_quantity | default: line.quantity -%}${r}
                      {%- endfor -%}`,
  refund: (r) => `
                      {%- for refund_line in refund_line_items -%}
                        {%- assign line = refund_line.line_item -%}
                        {%- assign qty = refund_line.quantity -%}${r}
                      {%- endfor -%}`,
  fulfillment: (r) => `
                      {%- if fulfillment.fulfillment_line_items.size > 0 -%}
                      {%- for fulfillment_line in fulfillment.fulfillment_line_items -%}
                        {%- assign line = fulfillment_line.line_item -%}
                        {%- assign qty = fulfillment_line.quantity -%}${r}
                      {%- endfor -%}
                      {%- else -%}${loops.order(r)}
                      {%- endif -%}`,
  prepared: (r) => `
                      {%- if prepared_package.prepared_package_line_items.size > 0 -%}
                      {%- for package_line in prepared_package.prepared_package_line_items -%}
                        {%- assign line = package_line.line_item -%}
                        {%- assign qty = package_line.quantity -%}${r}
                      {%- endfor -%}
                      {%- else -%}${loops.order(r)}
                      {%- endif -%}`,
};

/**
 * Carte récapitulative. source : order | lines | edited | refund | fulfillment | prepared.
 * totals : full | total | subtotal | none.
 */
function itemsCard({ source = 'order', title = 'Votre commande', price = true, totals = 'full' } = {}) {
  const list = row(`
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      {%- assign row_i = 0 -%}${loops[source](itemRow(price))}
                    </table>`, '0 32px');
  return card(row(`\n                    ${label(title)}`, '28px 32px 8px') + list + totalsRows(totals));
}

function totalLine(lbl, val, color = C.white, pad = '4px 0') {
  return `
                      <tr>
                        <td style="padding:${pad}; ${txt(14, 20, C.grey)}">${lbl}</td>
                        <td align="right" style="padding:${pad}; ${txt(14, 20, color)}">${val}</td>
                      </tr>`;
}

function totalsRows(mode) {
  if (mode === 'none') return row('', '0 32px 20px');
  const grand = `
                      <tr>
                        <td style="padding:14px 0 0;"><span class="display" style="${disp(22, 28, C.white)}">Total</span></td>
                        <td align="right" style="padding:14px 0 0;"><span class="display" style="${disp(28, 32, C.accent)}">{{ total_price | money }}</span></td>
                      </tr>
                      {%- if tax_price > 0 -%}
                      <tr>
                        <td colspan="2" align="right" style="padding:4px 0 0; ${txt(12, 16, C.dim)}">dont {{ tax_price | money }} de TVA</td>
                      </tr>
                      {%- endif -%}`;
  let body;
  if (mode === 'subtotal') {
    body = totalLine('Sous-total', '{{ subtotal_price | money }}', C.white, '16px 0 4px');
  } else if (mode === 'total') {
    body = grand.replace('padding:14px 0 0;', 'padding:16px 0 0;').replace('padding:14px 0 0;', 'padding:16px 0 0;');
  } else {
    body = totalLine('Sous-total', '{{ items_subtotal | money }}', C.white, '16px 0 4px') + `
                      {%- if order_discount > 0 -%}${totalLine(`Remise{% if discount_titles != '' %} <span style="color:${C.accent};">{{ discount_titles }}</span>{% endif %}`, '−{{ order_discount | money }}', C.accent)}
                      {%- endif -%}
                      {%- if delivery_method == 'pick-up' or requires_shipping -%}${totalLine(`{% if delivery_method == 'pick-up' %}Retrait à la brasserie{% else %}Livraison{% endif %}`, '{% if shipping_price > 0 %}{{ shipping_price | money }}{% else %}Offert{% endif %}')}
                      {%- endif -%}` + grand;
  }
  return row(`
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.cardBorder};">${body}
                    </table>`, '8px 32px 30px');
}

function giftCardBlock() {
  return card(row(`
                    ${label('Votre code')}
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin-top:16px;">
                      <tr>
                        <td align="center" bgcolor="${C.tile}" style="background:${C.tile}; border:1px dashed ${C.accent}; border-radius:14px; padding:14px 22px; font-family:'SFMono-Regular', Menlo, Consolas, monospace; font-size:20px; line-height:26px; letter-spacing:3px; font-weight:700; color:${C.white};">{{ gift_card.code }}</td>
                      </tr>
                    </table>
                    <div style="${txt(13, 20, C.grey, 'padding-top:14px; text-align:center;')}">À saisir lors du paiement sur leguedesmoines.com{% if gift_card.expires_on %}<br>Valable jusqu'au {{ gift_card.expires_on | date: '%d/%m/%Y' }}{% endif %}</div>`, '28px 32px', 'center'));
}

// ─── Mise en page ────────────────────────────────────────────────────────────
function layout(t) {
  const setup = (t.setup || []).join('');
  return `{%- comment -%}
  Le Gué des Moines — e-mail « ${t.shopify} » (${t.shopifyEn})
  Fichier généré par shopify/notifications/build.js — modifier le générateur puis relancer.

  Installation :
    Admin Shopify → Paramètres → Notifications → ${t.group} → ${t.shopify}
    → Modifier le code. Remplacer tout le « Corps de l'e-mail (HTML) » par ce fichier,
    puis « Aperçu » et « Envoyer un e-mail test » avant d'enregistrer.
    Objet conseillé : ${t.subject}
    Retour arrière à tout moment : « Rétablir la valeur par défaut ».
{%- endcomment -%}${setup}
<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${t.title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <!--[if mso]>
  <style>
    * { font-family: Arial, sans-serif !important; }
    .display { font-family: Impact, Arial, sans-serif !important; }
  </style>
  <![endif]-->
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    body { margin: 0 !important; padding: 0 !important; background: ${C.bg}; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table { border-collapse: separate; border-spacing: 0; mso-table-lspace: 0; mso-table-rspace: 0; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
    a { color: ${C.accent}; }
    .addr, .addr p { color: ${C.grey} !important; }
    .addr p { margin: 0 !important; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .h1 { font-size: 40px !important; line-height: 44px !important; }
      .stack { display: block !important; width: 100% !important; box-sizing: border-box; }
      .stat-gap { padding: 0 0 10px 0 !important; }
      .stat-last { padding: 0 !important; }
      .stat-card { padding: 12px 8px !important; }
      .hide-sm { display: none !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background:${C.bg};">

  <!-- Pré-en-tête (aperçu dans la boîte de réception) -->
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${C.bg}; opacity:0;">
    ${t.preheader}
    &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg};">
    <tr>
      <td align="center" style="padding:32px 12px 40px;">

        <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding:8px 0 28px;">
              <a href="{{ shop.url }}" style="text-decoration:none;">
                <img src="${LOGO}" width="96" height="110" alt="{{ shop.name | escape }}" style="display:block; width:96px; height:auto; border:0;">
              </a>
            </td>
          </tr>
${t.blocks.join('\n')}

          <!-- Pied de page -->
          <tr>
            <td class="px" align="center" style="padding:16px 32px 0; ${txt(14, 22, C.grey)}">
              Une question&nbsp;? Écrivez-nous à <a href="mailto:{{ shop.email }}" style="color:${C.accent}; text-decoration:none;">{{ shop.email }}</a><br class="hide-sm"> ou appelez-nous au <a href="tel:${BREWERY.tel}" style="color:${C.accent}; text-decoration:none; white-space:nowrap;">${BREWERY.phone}</a>.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 32px 0;">
              <div class="display" style="${disp(16, 20, C.white, 'letter-spacing:1.5px;')}">Le Gué des Moines</div>
              <div style="${txt(12, 18, C.muted, 'padding-top:4px;')}">Brasserie artisanale à Bruguières depuis 2016<br>${BREWERY.address}</div>
              <div style="${txt(12, 18, C.accent, 'padding-top:10px;')}"><a href="{{ shop.url }}" style="color:${C.accent}; text-decoration:none; font-weight:600;">leguedesmoines.com</a></div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:22px 32px 0; ${txt(11, 16, C.dim)}">
              L'abus d'alcool est dangereux pour la santé, à consommer avec modération.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>
`;
}

// ─── Notifications ───────────────────────────────────────────────────────────
const ORDER = [SETUP_NAME, SETUP_ORDER];
const ORDER_T = [SETUP_NAME, SETUP_ORDER, SETUP_TOTALS];
const merci = `Merci{% if first_name != '' %} {{ first_name }}{% endif %}&nbsp;!`;
const bonjour = (rest) => `{% if first_name != '' %}Bonjour {{ first_name }}, {% endif %}${rest}`;
const viewOrder = { href: '{{ order_status_url }}', text: 'Voir ma commande', cond: 'order_status_url' };
const payUrl = '{{ checkout_payment_collection_url | default: payment_collection_url | default: order_status_url }}';

const G = { orders: 'Commandes', pickup: 'Retrait en magasin', local: 'Livraison locale', ship: 'Expédition', accounts: 'Clients', gift: 'Cartes-cadeaux', checkout: 'Paiement abandonné' };

const T = [
  // ── Commandes ──
  {
    file: 'confirmation-commande', group: G.orders, shopify: 'Confirmation de commande', shopifyEn: 'Order confirmation',
    subject: 'Commande {{ order_name }} confirmée — merci !',
    title: 'Commande {{ order_name }} confirmée',
    preheader: `Commande {{ ref }} confirmée — merci{% if first_name != '' %} {{ first_name }}{% endif %} ! {{ intro }}`,
    setup: [...ORDER_T, `
{%- if delivery_method == 'pick-up' -%}
  {%- capture intro -%}On prépare vos bières à la brasserie. Vous recevrez un e-mail dès que votre commande sera prête à être retirée.{%- endcapture -%}
{%- elsif delivery_method == 'local' -%}
  {%- capture intro -%}On prépare votre commande pour la livraison. Nous vous préviendrons dès qu'elle sera en route.{%- endcapture -%}
{%- elsif requires_shipping -%}
  {%- capture intro -%}On prépare votre colis avec soin. Vous recevrez un e-mail avec le suivi dès son expédition.{%- endcapture -%}
{%- else -%}
  {%- capture intro -%}Nous avons bien reçu votre commande. Merci pour votre confiance !{%- endcapture -%}
{%- endif -%}`],
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} confirmée', t1: merci, t2: 'Santé&nbsp;!', intro: '{{ intro }}', stats: [statOrder, statTotal, statMode],
        cta: { href: '{{ order_status_url }}', text: 'Suivre ma commande', cond: 'order_status_url' }, link: shopLink() }),
      deliveryBlock(), itemsCard(),
    ],
  },
  {
    file: 'commande-modifiee', group: G.orders, shopify: 'Commande modifiée', shopifyEn: 'Order edited',
    subject: 'Votre commande {{ order_name }} a été modifiée',
    title: 'Commande {{ order_name }} modifiée',
    preheader: 'Votre commande {{ ref }} a été mise à jour : voici le nouveau récapitulatif.',
    setup: ORDER_T,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} modifiée', t1: 'Commande', t2: 'mise à jour', intro: bonjour('votre commande a été modifiée. Voici le récapitulatif à jour.'),
        stats: [statOrder, { ...statTotal, label: 'Nouveau total TTC' }, statMode], cta: viewOrder, link: shopLink() }),
      deliveryBlock(), itemsCard({ source: 'edited', price: false, totals: 'total' }),
    ],
  },
  {
    file: 'facture-commande', group: G.orders, shopify: 'Facture de commande', shopifyEn: 'Order invoice',
    subject: 'Facture de votre commande {{ order_name }}',
    title: 'Facture {{ order_name }}',
    preheader: 'Votre facture {{ ref }} : réglez-la en ligne en quelques secondes.',
    setup: ORDER_T,
    blocks: () => [
      hero({ badge: 'Facture {{ ref }}', t1: 'Votre facture', t2: 'est prête', intro: bonjour('voici la facture de votre commande. Vous pouvez la régler en ligne, en toute sécurité.'),
        stats: [statOrder, { ...statTotal, label: 'À régler TTC' }], cta: { href: payUrl, text: 'Régler ma facture' }, link: shopLink() }),
      itemsCard(),
    ],
  },
  {
    file: 'facture-commande-preliminaire', group: G.orders, shopify: 'Facture de commande préliminaire', shopifyEn: 'Draft order invoice',
    subject: 'Votre devis {{ name }} — Le Gué des Moines',
    title: 'Devis {{ name }}',
    preheader: 'Votre devis {{ name }} est prêt : validez-le et réglez-le en ligne.',
    setup: [...ORDER_T],
    blocks: () => [
      hero({ badge: 'Devis {{ name }}', t1: 'Votre devis', t2: 'est prêt', intro: bonjour('voici votre devis. Validez-le et réglez-le en ligne en un clic.'),
        stats: [{ value: '{{ name }}', label: 'Référence' }, { ...statTotal, label: 'Total TTC' }], cta: { href: '{{ invoice_url }}', text: 'Valider et payer', cond: 'invoice_url' },
        link: `{% if reserve_inventory_until %}Articles réservés jusqu'au <strong style="color:${C.white};">{{ reserve_inventory_until | date: '%d/%m/%Y' }}</strong>{% else %}${shopLink()}{% endif %}` }),
      when('custom_message != blank', messageCard('Un mot de la brasserie', 'custom_message')),
      itemsCard({ source: 'lines', title: 'Votre devis' }),
    ],
  },
  {
    file: 'commande-annulee', group: G.orders, shopify: 'Commande annulée', shopifyEn: 'Order cancelled',
    subject: 'Commande {{ order_name }} annulée',
    title: 'Commande {{ order_name }} annulée',
    preheader: 'Votre commande {{ ref }} a été annulée.',
    setup: [...ORDER_T, `
{%- capture refund_note -%}
  {%- if financial_status == 'voided' -%}Aucun montant ne vous a été débité.
  {%- elsif financial_status == 'refunded' or financial_status == 'partially_refunded' -%}Le remboursement a été lancé : selon votre banque, il apparaîtra sous quelques jours.
  {%- endif -%}
{%- endcapture -%}`],
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} annulée', t1: 'Commande', t2: 'annulée', intro: bonjour('votre commande {{ ref }} a été annulée. {{ refund_note }}'),
        stats: [statOrder, { ...statTotal, accent: false, label: 'Montant de la commande' }], cta: { href: '{{ shop.url }}', text: 'Retour à la boutique' } }),
      itemsCard({ totals: 'total' }),
    ],
  },
  {
    file: 'remboursement', group: G.orders, shopify: 'Remboursement de commande', shopifyEn: 'Order refund',
    subject: 'Remboursement de votre commande {{ order_name }}',
    title: 'Remboursement {{ order_name }}',
    preheader: 'Nous avons remboursé {{ amount | money }} sur votre commande {{ ref }}.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Remboursement', t2: 'effectué', intro: bonjour('nous avons procédé au remboursement de <strong style="color:#FFFFFF;">{{ amount | money }}</strong>. Selon votre banque, il apparaîtra sous quelques jours.'),
        stats: [statOrder, { value: '{{ amount | money }}', label: 'Montant remboursé', accent: true }], cta: viewOrder, link: shopLink() }),
      when('refund_line_items.size > 0', itemsCard({ source: 'refund', title: 'Articles remboursés', price: false, totals: 'none' })),
    ],
  },
  {
    file: 'recu-paiement-commande', group: G.orders, shopify: 'Reçu de paiement de commande', shopifyEn: 'Order payment receipt',
    subject: 'Paiement reçu pour la commande {{ order_name }}',
    title: 'Paiement reçu — {{ order_name }}',
    preheader: 'Merci ! Nous avons bien reçu votre paiement pour la commande {{ ref }}.',
    setup: ORDER_T,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Paiement', t2: 'bien reçu&nbsp;!', intro: bonjour('nous avons bien reçu votre paiement. Merci pour votre confiance !'),
        stats: [statOrder, statTotal], cta: viewOrder, link: shopLink() }),
      itemsCard(),
    ],
  },
  {
    file: 'erreur-paiement', group: G.orders, shopify: 'Erreur de paiement', shopifyEn: 'Payment error',
    subject: 'Problème de paiement pour la commande {{ order_name }}',
    title: 'Problème de paiement — {{ order_name }}',
    preheader: 'Le paiement de votre commande {{ ref }} n’a pas abouti.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Oups&nbsp;!', t2: 'Paiement refusé', intro: bonjour('le paiement de votre commande n’a pas pu être traité. Vérifiez votre moyen de paiement puis réessayez.'),
        stats: [statOrder, statTotal], cta: { href: payUrl, text: 'Réessayer le paiement' } }),
      contactCard('Besoin d’aide&nbsp;?', 'Un souci avec votre paiement&nbsp;? Contactez-nous, on trouve une solution ensemble.'),
    ],
  },
  {
    file: 'paiement-en-attente-reussi', group: G.orders, shopify: 'Réussite du paiement en attente', shopifyEn: 'Pending payment success',
    subject: 'Paiement accepté — commande {{ order_name }}',
    title: 'Paiement accepté — {{ order_name }}',
    preheader: 'Bonne nouvelle : votre paiement est accepté, votre commande {{ ref }} est confirmée.',
    setup: ORDER_T,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Paiement', t2: 'accepté&nbsp;!', intro: bonjour('votre paiement a été validé : votre commande est confirmée et nous la préparons.'),
        stats: [statOrder, statTotal, statMode], cta: viewOrder, link: shopLink() }),
      deliveryBlock(), itemsCard(),
    ],
  },
  {
    file: 'paiement-en-attente-echec', group: G.orders, shopify: 'Échec du paiement en attente', shopifyEn: 'Pending payment error',
    subject: 'Votre paiement n’a pas abouti — commande {{ order_name }}',
    title: 'Paiement non abouti — {{ order_name }}',
    preheader: 'Votre paiement pour la commande {{ ref }} n’a pas abouti.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Paiement', t2: 'non abouti', intro: bonjour('votre paiement n’a pas pu être finalisé, la commande n’est donc pas validée. Vous pouvez repasser commande quand vous voulez.'),
        stats: [statOrder, statTotal], cta: { href: '{{ shop.url }}', text: 'Retour à la boutique' } }),
      contactCard('Besoin d’aide&nbsp;?', 'Une question sur votre paiement&nbsp;? Contactez-nous, on vous aide.'),
    ],
  },
  {
    file: 'recu-point-de-vente', group: G.orders, shopify: 'Reçu de point de vente et mobile', shopifyEn: 'POS and mobile receipt',
    subject: 'Votre reçu — Le Gué des Moines',
    title: 'Reçu {{ order_name }}',
    preheader: 'Merci pour votre visite ! Voici le reçu de votre achat {{ ref }}.',
    setup: ORDER_T,
    blocks: () => [
      hero({ badge: 'Reçu {{ ref }}', t1: merci, t2: 'Santé&nbsp;!', intro: 'Merci pour votre visite à la brasserie. Voici le reçu de votre achat.',
        stats: [statOrder, statTotal], link: `<a href="{{ shop.url }}" style="color:${C.accent}; text-decoration:none; font-weight:600;">Commandez aussi en ligne sur leguedesmoines.com</a>` }),
      itemsCard({ title: 'Votre achat' }),
    ],
  },

  // ── Retrait ──
  {
    file: 'pret-pour-retrait', group: G.pickup, shopify: 'Prête pour le retrait', shopifyEn: 'Ready for local pickup',
    subject: 'Votre commande {{ order_name }} vous attend à la brasserie !',
    title: 'Commande {{ order_name }} prête',
    preheader: 'Vos bières sont prêtes ! Passez les récupérer à la brasserie avec le numéro {{ ref }}.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} prête', t1: 'C’est prêt&nbsp;!', t2: 'On vous attend', intro: bonjour('vos bières sont prêtes. Passez les récupérer à la brasserie, en indiquant votre numéro de commande.'),
        stats: [statOrder, { value: '{{ prepared_package.item_count | default: item_count }}', label: 'Article(s) prêt(s)', accent: true }, { value: 'Retrait', label: 'À la brasserie' }],
        cta: { href: BREWERY.maps, text: 'Itinéraire' }, link: '{% if order_status_url %}ou <a href="{{ order_status_url }}" style="color:#F0921E; text-decoration:none; font-weight:600;">voir ma commande</a>{% endif %}' }),
      pickupCard(), itemsCard({ source: 'prepared', title: 'À récupérer', price: false, totals: 'none' }),
    ],
  },
  {
    file: 'commande-retiree', group: G.pickup, shopify: 'Récupérée par le client', shopifyEn: 'Picked up by customer',
    subject: 'Merci pour votre visite à la brasserie !',
    title: 'Commande {{ order_name }} retirée',
    preheader: 'Votre commande {{ ref }} a bien été retirée. Bonne dégustation !',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} retirée', t1: merci, t2: 'Bonne dégustation', intro: 'Votre commande a bien été retirée. On espère que nos bières vous plairont : dites-nous ce que vous en pensez !',
        cta: { href: '{{ shop.url }}', text: 'Découvrir nos bières' } }),
      itemsCard({ title: 'Ce que vous avez emporté', price: false, totals: 'none' }),
    ],
  },

  // ── Livraison locale ──
  {
    file: 'livraison-locale-en-cours', group: G.local, shopify: 'En cours de livraison locale', shopifyEn: 'Out for local delivery',
    subject: 'Vos bières arrivent ! Commande {{ order_name }}',
    title: 'Commande {{ order_name }} en route',
    preheader: 'Votre commande {{ ref }} est en route : la livraison arrive bientôt.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} en route', t1: 'Vos bières', t2: 'arrivent&nbsp;!', intro: bonjour('votre commande est en route, elle arrive bientôt chez vous.'),
        stats: [statOrder, { value: 'En route', label: 'Livraison locale', accent: true }], cta: viewOrder }),
      when('delivery_instructions != blank or delivery.delivery_instructions != blank', card(row(`
                    ${label('Infos de livraison')}
                    <div style="${txt(15, 23, C.grey, 'padding-top:12px;')}">{{ delivery_instructions | default: delivery.delivery_instructions }}</div>`))),
      when('shipping_address', addressCard()), itemsCard({ source: 'fulfillment', title: 'Dans votre livraison', price: false, totals: 'none' }),
    ],
  },
  {
    file: 'livraison-locale-effectuee', group: G.local, shopify: 'Commande locale livrée', shopifyEn: 'Local order delivered',
    subject: 'C’est livré ! Commande {{ order_name }}',
    title: 'Commande {{ order_name }} livrée',
    preheader: 'Votre commande {{ ref }} a été livrée. Santé !',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} livrée', t1: 'C’est livré&nbsp;!', t2: 'Santé&nbsp;!', intro: bonjour('votre commande vient d’être livrée. Bonne dégustation, et merci pour votre confiance !'),
        cta: { href: '{{ shop.url }}', text: 'Découvrir nos bières' } }),
      itemsCard({ source: 'fulfillment', title: 'Votre livraison', price: false, totals: 'none' }),
    ],
  },
  {
    file: 'livraison-locale-manquee', group: G.local, shopify: 'Livraison locale manquée', shopifyEn: 'Local order missed delivery',
    subject: 'Nous sommes passés… Commande {{ order_name }}',
    title: 'Livraison manquée — {{ order_name }}',
    preheader: 'Nous n’avons pas pu vous livrer la commande {{ ref }}. Contactez-nous pour un nouveau créneau.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Livraison', t2: 'manquée', intro: bonjour('nous sommes passés mais n’avons pas pu vous remettre votre commande. Contactez-nous pour convenir d’un nouveau créneau.'),
        stats: [statOrder, { value: 'À replanifier', label: 'Livraison locale', accent: true }] }),
      contactCard('Nouveau créneau', 'Appelez-nous ou écrivez-nous : on repasse dès que possible.'),
      when('shipping_address', addressCard()),
    ],
  },

  // ── Expédition ──
  {
    file: 'confirmation-expedition', group: G.ship, shopify: 'Confirmation d’expédition', shopifyEn: 'Shipping confirmation',
    subject: 'Votre colis est en route ! Commande {{ order_name }}',
    title: 'Commande {{ order_name }} expédiée',
    preheader: 'Votre commande {{ ref }} a été expédiée. Suivez votre colis en un clic.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} expédiée', t1: 'Votre colis', t2: 'est en route&nbsp;!', intro: bonjour('vos bières ont quitté la brasserie. Suivez votre colis jusqu’à chez vous.'),
        stats: [statOrder, { value: '{{ fulfillment.item_count | default: item_count }}', label: 'Article(s) expédié(s)', accent: true }],
        cta: { href: '{{ fulfillment.tracking_urls.first | default: order_status_url }}', text: 'Suivre mon colis' }, link: shopLink() }),
      trackingCard(), when('shipping_address', addressCard()), itemsCard({ source: 'fulfillment', title: 'Dans ce colis', price: false, totals: 'none' }),
    ],
  },
  {
    file: 'mise-a-jour-expedition', group: G.ship, shopify: 'Mise à jour de l’expédition', shopifyEn: 'Shipping update',
    subject: 'Suivi mis à jour — commande {{ order_name }}',
    title: 'Suivi mis à jour — {{ order_name }}',
    preheader: 'Les informations de suivi de votre commande {{ ref }} ont changé.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Suivi', t2: 'mis à jour', intro: bonjour('les informations de suivi de votre colis ont été mises à jour.'),
        cta: { href: '{{ fulfillment.tracking_urls.first | default: order_status_url }}', text: 'Suivre mon colis' } }),
      trackingCard(), itemsCard({ source: 'fulfillment', title: 'Dans ce colis', price: false, totals: 'none' }),
    ],
  },
  {
    file: 'en-cours-de-livraison', group: G.ship, shopify: 'En cours de livraison', shopifyEn: 'Out for delivery',
    subject: 'Votre colis arrive ! Commande {{ order_name }}',
    title: 'Commande {{ order_name }} en cours de livraison',
    preheader: 'Votre colis {{ ref }} est en cours de livraison.',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }}', t1: 'Votre colis', t2: 'arrive&nbsp;!', intro: bonjour('votre colis est en cours de livraison. Gardez un œil sur votre boîte aux lettres !'),
        cta: { href: '{{ fulfillment.tracking_urls.first | default: order_status_url }}', text: 'Suivre mon colis' } }),
      trackingCard(), when('shipping_address', addressCard()),
    ],
  },
  {
    file: 'colis-livre', group: G.ship, shopify: 'Livrée', shopifyEn: 'Delivered',
    subject: 'Colis livré ! Commande {{ order_name }}',
    title: 'Commande {{ order_name }} livrée',
    preheader: 'Votre colis {{ ref }} a été livré. Bonne dégustation !',
    setup: ORDER,
    blocks: () => [
      hero({ badge: 'Commande {{ ref }} livrée', t1: 'Colis', t2: 'livré&nbsp;!', intro: bonjour('votre colis a été livré. Bonne dégustation ! Vous ne le trouvez pas&nbsp;? Contactez-nous.'),
        cta: { href: '{{ shop.url }}', text: 'Découvrir nos bières' } }),
      itemsCard({ source: 'fulfillment', title: 'Dans ce colis', price: false, totals: 'none' }),
    ],
  },

  // ── Clients ──
  {
    file: 'invitation-compte-client', group: G.accounts, shopify: 'Invitation de compte client', shopifyEn: 'Customer account invite',
    subject: 'Activez votre compte Le Gué des Moines',
    title: 'Activez votre compte',
    preheader: 'Créez votre mot de passe pour suivre vos commandes et commander plus vite.',
    setup: [SETUP_NAME],
    blocks: () => [
      hero({ badge: 'Votre compte client', t1: 'Votre compte', t2: 'vous attend', intro: bonjour('créez votre mot de passe pour suivre vos commandes et commander plus vite.'),
        cta: { href: '{{ customer.account_activation_url }}', text: 'Activer mon compte' }, link: 'Ce lien est personnel : ne le transférez pas.' }),
      when('custom_message != blank', messageCard('Un mot de la brasserie', 'custom_message')),
    ],
  },
  {
    file: 'bienvenue-compte-client', group: G.accounts, shopify: 'Bienvenue dans le compte client', shopifyEn: 'Customer account welcome',
    subject: 'Bienvenue au Gué des Moines !',
    title: 'Bienvenue !',
    preheader: 'Votre compte est activé : retrouvez vos commandes et commandez plus vite.',
    setup: [SETUP_NAME],
    blocks: () => [
      hero({ badge: 'Compte activé', t1: `Bienvenue{% if first_name != '' %} {{ first_name }}{% endif %}&nbsp;!`, t2: 'Santé&nbsp;!', intro: 'Votre compte est activé. Connectez-vous à votre prochaine visite pour commander plus vite et retrouver vos commandes.',
        cta: { href: '{{ shop.url }}', text: 'Découvrir nos bières' } }),
    ],
  },
  {
    file: 'reinitialisation-mot-de-passe', group: G.accounts, shopify: 'Réinitialisation du mot de passe du compte client', shopifyEn: 'Customer account password reset',
    subject: 'Réinitialisez votre mot de passe',
    title: 'Nouveau mot de passe',
    preheader: 'Choisissez un nouveau mot de passe pour votre compte Le Gué des Moines.',
    setup: [SETUP_NAME],
    blocks: () => [
      hero({ badge: 'Mot de passe', t1: 'Nouveau', t2: 'mot de passe', intro: bonjour('cliquez ci-dessous pour choisir un nouveau mot de passe.'),
        cta: { href: '{{ customer.reset_password_url }}', text: 'Choisir mon mot de passe' }, link: 'Vous n’êtes pas à l’origine de cette demande&nbsp;? Ignorez simplement cet e-mail.' }),
    ],
  },
  {
    file: 'contacter-client', group: G.accounts, shopify: 'Contacter le client', shopifyEn: 'Contact customer',
    subject: '(objet saisi au moment de l’envoi)',
    title: 'Un message de la brasserie',
    preheader: 'Un message de la brasserie Le Gué des Moines.',
    setup: [SETUP_NAME, `
{%- assign message_text = custom_message | default: email_body | default: message -%}`],
    blocks: () => [
      hero({ badge: 'Le Gué des Moines', t1: 'Un mot', t2: 'de la brasserie' }),
      when('message_text != blank', messageCard('Message', 'message_text')),
    ],
  },

  // ── Cartes-cadeaux ──
  {
    file: 'carte-cadeau-creee', group: G.gift, shopify: 'Carte-cadeau créée', shopifyEn: 'Gift card created',
    subject: 'Votre carte-cadeau Le Gué des Moines',
    title: 'Votre carte-cadeau',
    preheader: 'Une carte-cadeau de {{ gift_card.balance | money }} vous attend au Gué des Moines !',
    setup: [`
{%- assign first_name = '' -%}
{%- if gift_card.recipient -%}
  {%- assign first_name = gift_card.recipient.nickname | default: gift_card.recipient.name -%}
{%- elsif gift_card.customer.first_name != blank -%}
  {%- assign first_name = gift_card.customer.first_name -%}
{%- endif -%}`],
    blocks: () => [
      hero({ badge: 'Carte-cadeau', t1: 'Un cadeau', t2: 'pour vous&nbsp;!',
        intro: `{% if first_name != blank %}Bonjour {{ first_name }}, {% endif %}{% if gift_card.recipient and gift_card.customer.first_name != blank %}{{ gift_card.customer.first_name }} vous offre une carte-cadeau à utiliser sur nos bières.{% else %}voici votre carte-cadeau, à utiliser sur toutes nos bières.{% endif %}`,
        stats: [{ value: '{{ gift_card.balance | money }}', label: 'Montant', accent: true }, { value: `{% if gift_card.expires_on %}{{ gift_card.expires_on | date: '%d/%m/%Y' }}{% else %}Sans limite{% endif %}`, label: 'Validité' }],
        cta: { href: '{{ gift_card.url }}', text: 'Voir ma carte-cadeau', cond: 'gift_card.url' }, link: shopLink('découvrir nos bières') }),
      when('gift_card.message != blank', messageCard('Un petit mot', 'gift_card.message')),
      when('gift_card.code != blank', giftCardBlock()),
    ],
  },

  // ── Paiement abandonné ──
  {
    file: 'paiement-abandonne', group: G.checkout, shopify: 'Paiement abandonné', shopifyEn: 'Abandoned checkout',
    subject: 'Vos bières vous attendent…',
    title: 'Vos bières vous attendent',
    preheader: 'Vous avez laissé des bières dans votre panier : finalisez votre commande en un clic.',
    setup: [SETUP_NAME, `
{%- assign recover_url = abandoned_checkout_url | default: url -%}`],
    blocks: () => [
      hero({ badge: 'Votre panier', t1: 'Vous avez oublié', t2: 'quelque chose&nbsp;?', intro: bonjour('vos bières vous attendent toujours dans votre panier. Finalisez votre commande en un clic.'),
        cta: { href: '{{ recover_url }}', text: 'Finaliser ma commande', cond: 'recover_url != blank' }, link: shopLink('continuer mes achats') }),
      itemsCard({ source: 'lines', title: 'Votre panier', totals: 'subtotal' }),
    ],
  },
];

// ─── Génération ──────────────────────────────────────────────────────────────
const outDir = __dirname;
for (const t of T) {
  const html = layout({ ...t, blocks: t.blocks() });
  fs.writeFileSync(path.join(outDir, `${t.file}.liquid`), html);
}

const groups = [...new Set(T.map((t) => t.group))];
let md = `# E-mails de notification Shopify — Le Gué des Moines

Modèles aux couleurs de la brasserie (fond sombre, accent ambre, titres compressés).
Ils sont **générés** par \`build.js\` : pour changer le style ou un texte, modifier
\`build.js\` puis lancer \`node shopify/notifications/build.js\`.

## Installer un modèle

1. Admin Shopify → **Paramètres → Notifications → Notifications client**.
2. Ouvrir la notification (colonne « Notification Shopify » ci-dessous) → **Modifier le code**.
3. Remplacer tout le **Corps de l'e-mail (HTML)** par le contenu du fichier \`.liquid\`.
4. Facultatif : remplacer l'**Objet** par l'objet conseillé.
5. **Aperçu** puis **Envoyer un e-mail test**, et enregistrer.
   En cas de souci : **Rétablir la valeur par défaut**.

`;
for (const g of groups) {
  md += `## ${g}\n\n| Notification Shopify | Fichier | Objet conseillé |\n|---|---|---|\n`;
  for (const t of T.filter((x) => x.group === g)) {
    md += `| ${t.shopify} (*${t.shopifyEn}*) | [\`${t.file}.liquid\`](./${t.file}.liquid) | \`${t.subject.replace(/\|/g, '\\|')}\` |\n`;
  }
  md += '\n';
}
md += `## Non couverts

- **Confirmation marketing client** (double opt-in) et **retours** : laissés aux modèles
  Shopify par défaut (variables non documentées / flux non utilisé par la brasserie).
- Les e-mails envoyés au **personnel** (nouvelle commande, etc.) ne sont pas concernés.
`;
fs.writeFileSync(path.join(outDir, 'README.md'), md);
console.log(`${T.length} modèles générés dans ${path.relative(process.cwd(), outDir) || '.'}`);
