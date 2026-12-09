"""Construit les brouillons « version sobre » des pages Brewpub, Brasserie
et Location de tireuse à partir de leur contenu actuel (copié du site).
Rien n'est envoyé à Shopify : on écrit des fichiers .html à relire."""
import re
import sys
from bs4 import BeautifulSoup, NavigableString

SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
EMOJI = re.compile(r'[\U0001F000-\U0001FAFF☀-➿⬀-⯿️‍]')

SOBRE_CSS = """
/* ===== Version sobre (Le Gué des Moines) =====
   Couleurs et polices de la charte du site, plus de halos ni d'effets au survol. */
.sec-title em, .gdm-section-title em, [class*="hero-title"] em, [class*="cta-title"] em,
.origin-card__title em { color: inherit !important; font-style: normal; }
.bp__cta::before, .br__cta::before, .gdm-tr__cta::before,
.br__histoire-imgs::before, .br__closing-img::before { display: none !important; }
.bp__hero-img, .bp__bieres-img, .br__histoire-img, .gdm-tr__hero-img { box-shadow: none !important; }
.card:hover, .biere-row:hover, .mail-card:hover, .team-card:hover, .br__histoire-img:hover,
.gdm-step:hover, .gdm-fut-card:hover, .gdm-occ-card:hover, .gdm-mail-card:hover,
.origin-card:hover .origin-card__arrow { transform: none !important; }
.br__histoire-img:hover { box-shadow: none !important; }
.origin-card__desc { opacity: 1 !important; transform: none !important; }
.biere-row::before { display: none; }
.card::before, .origin-card::before, .gdm-fut-card::before, .gdm-occ-card::before,
.bp__horaire--open::before { display: none !important; }
.bp__horaire--open { border-color: var(--ln) !important; }
/* Fil d'Ariane, boutons et liens de cartes sans soulignement (les liens dans les phrases le gardent) */
.t4s-rte nav a, .t4s-rte a[class], nav[aria-label] a { border-bottom: 0 !important; padding-bottom: 0 !important; }
.card, .biere-row, .mail-card, .team-card, .gdm-step, .gdm-fut-card, .gdm-occ-card, .gdm-mail-card,
[class*="horaire"] { border-color: var(--ln) !important; box-shadow: none !important; }
/* Services : liste à filets plutôt qu'une grille de cartes */
.bp__ambiance-grid, .br__savoir-grid { gap: 28px 32px !important; }
.bp__ambiance-grid .card, .br__savoir-grid .card {
  background: none !important; border: 0 !important; border-top: 1px solid var(--ln) !important;
  border-radius: 0 !important; padding: 18px 0 0 !important; }
/* Questions de FAQ dans la police de texte, comme sur l'accueil */
.faq-item summary, .gdm-faq-item summary {
  font-family: var(--gdm-site-body, 'Inter', system-ui, sans-serif) !important; text-transform: none !important;
  font-weight: 600 !important; font-size: 15px !important; letter-spacing: 0 !important; }
"""


def clean_style(css):
    css = css.replace('#FF9900', '#F0921E').replace('#ff9900', '#F0921E')
    css = css.replace('rgba(255,153,0,', 'rgba(240,146,30,').replace('rgba(255, 153, 0,', 'rgba(240, 146, 30,')

    def fix_rule(m):
        sel, body = m.group(1), m.group(2)
        if 'Barlow Condensed' in body:
            body = re.sub(r"font-family:\s*'Barlow Condensed',\s*sans-serif",
                          "font-family: var(--gdm-site-display, 'Anton', 'Arial Narrow', sans-serif)", body)
            body = re.sub(r'font-weight:\s*[6-9]00', 'font-weight: 400', body)
        body = re.sub(r"font-family:\s*'DM Sans',\s*sans-serif",
                      "font-family: var(--gdm-site-body, 'Inter', system-ui, sans-serif)", body)
        return sel + '{' + body + '}'

    css = re.sub(r'([^{}]+)\{([^{}]*)\}', fix_rule, css)
    return css + SOBRE_CSS


def common(soup):
    # Polices externes (Barlow Condensed / DM Sans) : on utilise celles du site
    for link in soup.find_all('link'):
        if 'fonts.g' in (link.get('href') or ''):
            link.decompose()
    for st in soup.find_all('style'):
        st.string = clean_style(st.string or '')
    # Surtitres (« L'ambiance », « Notre histoire »…) au-dessus de chaque titre
    for el in soup.select('.kicker, .gdm-kicker'):
        el.decompose()
    # Fil d'Ariane (« Accueil › … ») retiré à la demande
    for el in soup.select('nav.bp__bc, nav.br__bc, nav.gdm-tr__bc'):
        el.decompose()
    # Éléments dont le seul contenu est un emoji (pictogrammes décoratifs)
    for el in soup.find_all(True):
        if el.name in ('script', 'style'):
            continue
        txt = el.get_text()
        if txt.strip() and not EMOJI.sub('', txt).strip() and not el.find(['img', 'svg', 'a', 'input']):
            el.decompose()
    # Emojis restants en début de texte (« 🍺 Brasserie artisanale »)
    for node in list(soup.find_all(string=True)):
        if node.parent and node.parent.name in ('script', 'style'):
            continue
        if EMOJI.search(node):
            new = EMOJI.sub('', node)
            new = re.sub(r'^\s+(?=\S)', ' ' if node.startswith(' ') else '', new)
            node.replace_with(NavigableString(new))
    for st in soup.find_all('style'):
        st.string = re.sub(r'\.(card-icon|mail-icon|biere-emoji|gdm-occ-icon)[^{]*\{', lambda m: m.group(0), st.string)


def set_heading(soup, contains, new_html):
    for h in soup.find_all(['h1', 'h2']):
        if contains in h.get_text(' ', strip=True):
            h.clear()
            h.append(BeautifulSoup(new_html, 'html.parser'))
            return True
    raise SystemExit(f'titre introuvable : {contains!r}')


def set_text(soup, contains, new_html, tags=('p', 'div', 'span', 'li', 'a', 'h3')):
    """Remplace le contenu de l'élément le plus proche contenant ce texte."""
    best = None
    for el in soup.find_all(list(tags)):
        if contains in el.get_text(' ', strip=True):
            if best is None or len(el.get_text()) < len(best.get_text()):
                best = el
    if best is None:
        raise SystemExit(f'texte introuvable : {contains!r}')
    best.clear()
    best.append(BeautifulSoup(new_html, 'html.parser'))


def drop(soup, contains, tags=('div', 'span', 'li', 'p')):
    best = None
    for el in soup.find_all(list(tags)):
        if el.get_text(' ', strip=True) == contains:
            if best is None or len(str(el)) < len(str(best)):
                best = el
    if best is None:
        raise SystemExit(f'élément introuvable : {contains!r}')
    best.decompose()


def card_of(soup, title_text, card_classes):
    for el in soup.find_all(class_=card_classes):
        if title_text in el.get_text(' ', strip=True):
            return el
    raise SystemExit(f'carte introuvable : {title_text!r}')


def brewpub(soup):
    set_heading(soup, 'Brewpub', 'Brewpub &amp; bar à bière artisanale')
    hero_p = None
    for p in soup.find_all('p'):
        if 'Le restaurant et brewpub artisanal' in p.get_text():
            hero_p = p
    a = hero_p.find('a')
    href = a['href'] if a else '/blogs/infos/le-gue-des-moines-s-installe-dans-l-ancienne-briqueterie-de-bruguieres'
    hero_p.clear()
    hero_p.append(BeautifulSoup(
        f'Le bar de la brasserie, dans l\'<a href="{href}">ancienne Briqueterie de Bruguières</a>, '
        'au nord de Toulouse : nos bières à la pression, des tapas et des planches, les matchs, '
        'des concerts et, l\'été, la guinguette.', 'html.parser'))
    for b in soup.select('.bp__horaire-badge'):
        b.decompose()
    set_heading(soup, "Plus qu'un bar", "Ce qu'on trouve au brewpub")
    set_text(soup, '+10 bières à la pression', 'Les bières à la pression', tags=('div',))
    set_text(soup, 'Toute la gamme du Gué des Moines au robinet',
             'Les bières de la brasserie au robinet : IPA, NEIPA, blonde, stout, triple et les éphémères du moment. Demandez conseil au comptoir.', tags=('p',))
    set_text(soup, 'Des tapas et planches à partager',
             'Tapas et planches à partager, avec des produits de la région.', tags=('p',))
    set_text(soup, 'Rugby, football et grandes compétitions',
             'Rugby, football et grandes compétitions, diffusés en direct selon la programmation.', tags=('p',))
    set_text(soup, 'Des concerts live réguliers',
             'Des concerts dans la brasserie. Les dates sont dans l\'agenda.', tags=('p',))
    set_text(soup, 'En saison, la brasserie s\'ouvre',
             'En saison, la brasserie s\'ouvre sur l\'extérieur : guinguette en plein air, terrasse et soirées à thème.', tags=('p',))
    # Liste des bières : vrais degrés et IBU de la boutique plutôt qu'un texte passe-partout
    for name, info in (('Game Over', '5,8 % · 26 IBU'), ('Préambule', '5,8 % · 22 IBU'), ('Super Power', '8 % · 10 IBU')):
        row = card_of(soup, name, 'biere-row')
        t = row.find(class_='biere-type')
        t.string = info
    set_heading(soup, '10 bières', 'Les bières à la pression')
    # Liens corrigés : « Super Power » pointait vers Game Over, « Game Over » vers une adresse redirigée
    card_of(soup, 'Super Power', 'biere-row')['href'] = '/products/super-power'
    card_of(soup, 'Game Over', 'biere-row')['href'] = '/products/game-over'
    set_heading(soup, 'Tout savoir', 'Questions fréquentes')
    set_heading(soup, 'Tout ce que', 'Voir aussi')
    set_text(soup, 'Fût 20L ou 30L livré', 'Fût de 20 ou 30 L et tireuse, à retirer à la brasserie', tags=('div', 'p', 'span'))
    set_heading(soup, 'On vous attend', 'Venir au brewpub')


def brasserie(soup):
    set_heading(soup, 'Brasserie', 'Brasserie artisanale à Bruguières (nord Toulouse)')
    for el in soup.select('.img-tag, .gdm-corner, .gdm-yr'):
        el.decompose()
    set_heading(soup, "Née d'une", 'Notre histoire')
    set_text(soup, 'une gamme complète qui continue', 'IPA, NEIPA, blonde, sour, stout, triple…', tags=('p', 'div', 'span'))
    set_heading(soup, 'Ce qui nous', 'Ce qu\'on fait ici')
    for t in ('Ingrédients sélectionnés', 'Brewpub ouvert au public'):
        card_of(soup, t, 'card').decompose()
    set_text(soup, 'Recettes originales', 'Recettes maison', tags=('div',))
    set_text(soup, '10 bières permanentes et des éphémères régulières',
             '10 bières permanentes et des éphémères régulières, toutes créées à la brasserie.', tags=('p',))
    set_text(soup, 'Découvrez les coulisses du brassage',
             'Une fois par mois, visite de la salle de brassage, dégustation comprise.', tags=('p',))
    set_text(soup, 'En été, la brasserie se transforme',
             'L\'été, guinguette en plein air, concerts et soirées à thème.', tags=('p',))
    set_heading(soup, 'origines', 'Le lieu et le nom')
    set_text(soup, 'Derrière ce nom se cache', 'D\'où vient le nom de la brasserie.', tags=('p', 'div'))
    for h in soup.select('.origin-card__title'):
        txt = h.get_text(' ', strip=True)
        h.clear()
        h.append(txt)
    set_heading(soup, 'passionnés', 'L\'équipe')
    set_heading(soup, 'Venez nous rendre', 'Nous rendre visite')
    set_text(soup, 'Brewpub ouvert mar–sam dès 16h',
             'Brewpub ouvert du mardi au samedi à partir de 16h30 · 31 rue de la Briqueterie, Bruguières (31150) · 09 67 48 99 63', tags=('p', 'div'))
    # 4 cartes restantes : grille 2 × 2
    st = soup.find('style')
    st.string += '\n.br__distingue-grid, .br__savoir-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n@media (max-width: 749px) { .br__distingue-grid, .br__savoir-grid { grid-template-columns: 1fr; } }\n'


def tireuse(soup):
    set_heading(soup, 'Location', 'Location de tireuse à bière à Toulouse')
    set_heading(soup, 'Simple comme', 'Comment ça se passe')
    set_text(soup, 'On récupère la tireuse après votre fête',
             'Vous rapportez la tireuse à la brasserie après l\'événement. La caution vous est rendue au retour du matériel.', tags=('p', 'div'))
    drop(soup, 'Le plus populaire')
    drop(soup, 'Meilleur rapport quantité/prix', tags=('div', 'li'))
    set_heading(soup, 'lequel choisir', 'Fût de 20 L ou de 30 L ?')
    set_heading(soup, 'La tireuse s\'adapte', 'Pour quels événements')
    set_text(soup, 'Proposez à vos invités une bière artisanale toulousaine',
             'Une bière artisanale locale en fût pour le vin d\'honneur ou le repas.', tags=('p',))
    set_text(soup, 'Un fût de bière artisanale pour un anniversaire',
             'Un fût en libre-service pour vos invités.', tags=('p',))
    set_text(soup, 'Séminaire, afterwork, fête de fin d\'année',
             'Séminaire, afterwork, fête de fin d\'année.', tags=('p',))
    set_text(soup, 'Envie de passer la soirée avec un fût',
             'Le fût de 20 L convient pour une trentaine de personnes.', tags=('p',))
    set_heading(soup, 'Obtenez votre', 'Demander un devis')
    set_text(soup, 'Tireuse offerte',
             '<strong>Tireuse prêtée</strong> Prêt gratuit de la tireuse, sous caution, pour toute commande de fût', tags=('div',))
    set_heading(soup, 'Tout savoir sur', 'Questions fréquentes')
    set_heading(soup, 'Envie d\'en', 'Voir aussi')
    set_heading(soup, 'Un projet', 'Une question sur la location ?')


# ---------------------------------------------------------------------------
# Repères visuels : vignettes des vraies étiquettes (liste des bières) et
# pictogrammes au trait dans le style des icônes du thème (24 px, trait 1,75).
# ---------------------------------------------------------------------------
CDN = 'https://cdn.shopify.com/s/files/1/0864/4604/7574/files/'
BOTTLES = {
    'blonde-doccitanie': 'LeGuedesMoine-LabelleSOUR33cL-Blonded_occ_1.webp?v=1738752585',
    'le-gue-des-moine-labelle-ipa-33cl-ipa': 'LeGuedesMoine-LabelleIPA33cL-IPA.webp?v=1729669343',
    'le-gue-des-moine-labelle-neipa-33cl-neipa': 'LeGuedesMoine-LabelleNeipa33cL-NEIPA.webp?v=1729669116',
    'labelle-session-ipa': 'LeGuedesMoine-LabelleSessionIPA33cL-SessionIPA.webp?v=1729758035',
    'roi-de-coeur': 'LeGuedesMoine-Roidecoeur33cL-WestCoastIPA.webp?v=1729761876',
    'dame-de-coeur': 'GuedesMoines-Damedecoeur33cL-Triple_1f978acd-fa6d-424f-b785-70c10c2ea7da.webp?v=1729761673',
    'serie-noire': 'LeGuedesMoine-LabelleSOUR33cL-SerieNoire_1.webp?v=1738752536',
    'game-over': 'LeGuedesMoine-LabelleSOUR33cL-GameOver_1.webp?v=1738752554',
    'game-over-1': 'LeGuedesMoine-LabelleSOUR33cL-GameOver_1.webp?v=1738752554',
    'preambule': 'LeGuedesMoine-LabelleSOUR33cL-Preambule_1.webp?v=1738752567',
    'super-power': 'LeGuedesMoine-LabelleSOUR33cL-Superpower.webp?v=1729761994',
}
SVG = '<svg class="pg-ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{}</svg>'
ICONS = {
    'pression': '<path d="M6 8h10v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M16 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M6 8a2.5 2.5 0 0 1 2.5-3.5 3 3 0 0 1 5 0A2.5 2.5 0 0 1 16 8"/><path d="M9.5 12v5M12.5 12v5"/>',
    'couverts': '<path d="M7 3v7a2 2 0 0 0 2 2v9"/><path d="M11 3v7a2 2 0 0 1-2 2"/><path d="M9 3v5"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    'ecran': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    'musique': '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    'soleil': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    'sac': '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    'fiole': '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.3 15h9.4"/>',
    'repere': '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    'oeil': '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'alliances': '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10.5 5.5 12 4l1.5 1.5"/>',
    'gateau': '<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16.5c1.4.9 2.9.9 4.3 0s2.9-.9 4.3 0 2.9.9 4.3 0 2.2-.6 3.1-.3"/><path d="M12 12V8"/><path d="M12 5.6c.8-.8.8-1.8 0-2.6-.8.8-.8 1.8 0 2.6z"/>',
    'mallette': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    'groupe': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    'verres': '<path d="M4 3h6l-.8 6.5a2.2 2.2 0 0 1-4.4 0z"/><path d="M7 12v8M4.5 21h5"/><path d="M14 3h6l-.8 6.5a2.2 2.2 0 0 1-4.4 0z"/><path d="M17 12v8M14.5 21h5"/>',
    'fut': '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M5 8h14M5 16h14"/>',
    'citron': '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
    'feuille': '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
    'goutte': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    'pique': '<path d="M12 3c3 3.6 7 6.2 7 10a3.5 3.5 0 0 1-6.2 2.2L14 21h-4l1.2-5.8A3.5 3.5 0 0 1 5 13c0-3.8 4-6.4 7-10z"/>',
    'coeur': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    'lune': '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    'manette': '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10.5v3M5.5 12h3"/><path d="M15.5 11h.01M17.5 13h.01"/>',
    'parchemin': '<path d="M8 4h10a2 2 0 0 1 2 2v2h-4"/><path d="M8 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/><path d="M10 10h4M10 14h4"/>',
    'eclair': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'telephone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
}
DECOR_CSS = """
/* Repères visuels */
.pg-ico { display: block; flex: none; width: 24px; height: 24px; margin-bottom: 14px; color: var(--acc); }
.gdm-tr__form-info-item .pg-ico { width: 20px; height: 20px; margin: 1px 0 0; }
.biere-ico { display: block; flex: none; width: 20px; height: 20px; color: var(--acc); }
/* Photos des rubriques (zoom léger au survol) et pictogrammes (petit mouvement au survol) */
.card-photo { display: block; overflow: hidden; aspect-ratio: 1 / 1; border-radius: 10px; background: #161616; }
.br__savoir-grid .card { display: grid; grid-template-columns: 132px minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 20px; align-content: start; }
.br__savoir-grid .card-photo { grid-row: 1 / span 2; }
@media (max-width: 749px) { .br__savoir-grid .card { grid-template-columns: 88px minmax(0, 1fr); column-gap: 14px; } }
.card-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
.card:hover .card-photo img { transform: scale(1.05); }
.card .pg-ico, .gdm-occ-card .pg-ico { width: 40px; height: 40px; margin-bottom: 18px; }
.pg-ico { transition: transform .3s ease; }
.card:hover .pg-ico, .gdm-occ-card:hover .pg-ico { transform: translateY(-3px); }
.biere-ico { transition: transform .3s ease; }
.biere-row:hover .biere-ico { transform: scale(1.15); }
@media (prefers-reduced-motion: reduce) { .card-photo img, .pg-ico, .biere-ico { transition: none; } }
"""

BEER_ICONS = {
    'blonde-doccitanie': 'soleil', 'le-gue-des-moine-labelle-ipa-33cl-ipa': 'citron',
    'le-gue-des-moine-labelle-neipa-33cl-neipa': 'feuille', 'labelle-session-ipa': 'goutte',
    'roi-de-coeur': 'pique', 'dame-de-coeur': 'coeur', 'serie-noire': 'lune',
    'game-over': 'manette', 'preambule': 'parchemin', 'super-power': 'eclair',
}

CARD_PHOTOS = {
    # Vraies photos de la boutique (Contenu > Fichiers), une par rubrique de la page Brasserie
    'Recettes maison': ('brasserie_le_gue_des_moines_toulouse.jpg?v=1777877244', 'Malt versé dans la cuve de brassage du Gué des Moines'),
    'Production locale': ('BRASSERIE_ARTISANAL_LE_GUE_DES_MOINES_2.webp?v=1730104744', 'Bouteilles de Blonde d\'Occitanie embouteillées à la brasserie'),
    'Visites guidées': ('WhatsApp_Image_2026-05-04_at_08.38.18.webp?v=1777877244', 'Verre du Gué des Moines servi à la tireuse de la brasserie'),
    'Guinguette': ('WhatsApp_Image_2026-04-24_at_08.29.58.jpg?v=1777018896', 'Terrasse devant la brasserie Le Gué des Moines à Bruguières'),
}

CARD_ICONS = {
    'pages_brewpub': ('card', [('Les bières à la pression', 'pression'), ('Tapas', 'couverts'), ('Matchs diffusés', 'ecran'),
                               ('Concerts', 'musique'), ('Guinguette', 'soleil'), ('À emporter', 'sac')]),
    'pages_brasserie-le-gue-des-moines': ('card', []),
    'pages_location-de-tireuse-toulouse-31': ('gdm-occ-card', [('Mariage', 'alliances'), ('Anniversaire', 'gateau'), ('Événement d', 'mallette'),
                                                               ('Association', 'groupe'), ('Soirée entre amis', 'verres'), ('Match', 'ecran')]),
}
INFO_ICONS = [('Tireuse prêtée', 'fut'), ('Retrait sur place', 'repere'), ('Bières artisanales locales', 'pression'), ('Contact direct', 'telephone')]


def decorate(name, soup):
    st = soup.find('style')
    st.string += DECOR_CSS
    cls, items = CARD_ICONS[name]
    for title, key in items:
        card = None
        for el in soup.find_all(class_=cls):
            first = el.find(class_=re.compile(r'(card-title|gdm-occ-title)$'))
            if first and first.get_text(strip=True).startswith(title):
                card = el
                break
        if card is None:
            raise SystemExit(f'carte introuvable pour le pictogramme : {title!r}')
        card.insert(0, BeautifulSoup(SVG.format(ICONS[key]), 'html.parser'))
    if name == 'pages_brasserie-le-gue-des-moines':
        for title, (src, alt) in CARD_PHOTOS.items():
            card = None
            for el in soup.find_all(class_='card'):
                first = el.find(class_='card-title')
                if first and first.get_text(strip=True).startswith(title):
                    card = el
                    break
            if card is None:
                raise SystemExit(f'carte introuvable pour la photo : {title!r}')
            card.insert(0, BeautifulSoup(f'<span class="card-photo"><img src="{CDN}{src}&amp;width=300" alt="{alt}" width="300" height="300" loading="lazy"></span>', 'html.parser'))
    if name == 'pages_brewpub':
        # Une icône par bière, reprise des symboles d'origine (liés aux étiquettes), dessinée au trait
        for row in soup.select('a.biere-row'):
            handle = row.get('href', '').rstrip('/').split('/')[-1]
            if handle not in BEER_ICONS:
                raise SystemExit(f'pas d\'icône pour {handle!r}')
            row.insert(0, BeautifulSoup(SVG.format(ICONS[BEER_ICONS[handle]]).replace('class="pg-ico"', 'class="biere-ico"'), 'html.parser'))
    if name == 'pages_location-de-tireuse-toulouse-31':
        for title, key in INFO_ICONS:
            for item in soup.select('.gdm-tr__form-info-item'):
                strong = item.find('strong')
                if strong and strong.get_text(strip=True) == title:
                    item.insert(0, BeautifulSoup(SVG.format(ICONS[key]), 'html.parser'))
                    break
            else:
                raise SystemExit(f'élément introuvable pour le pictogramme : {title!r}')


PAGES = {
    'pages_brewpub': brewpub,
    'pages_brasserie-le-gue-des-moines': brasserie,
    'pages_location-de-tireuse-toulouse-31': tireuse,
}

for name, fn in PAGES.items():
    html = open(f'{SRC}/{name}.original.html', encoding='utf-8').read()
    soup = BeautifulSoup(html, 'html.parser')
    common(soup)
    fn(soup)
    decorate(name, soup)
    out = str(soup)
    open(f'{SRC}/{name}.sobre.html', 'w', encoding='utf-8').write(out)
    left = EMOJI.findall(re.sub(r'<(script|style)[^>]*>.*?</\1>', '', out, flags=re.S))
    print(name, len(html), '->', len(out), 'emojis restants:', len(left), 'forms:', out.count('<form'), 'ld+json:', out.count('ld+json'))
