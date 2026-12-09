"""Prépare la mise en ligne des pages Brewpub, Brasserie et Location de tireuse.

Le contenu de chaque page doit tenir dans un envoi de moins de 16 Ko : on sépare
- le contenu (texte et structure) -> corps de la page Shopify ;
- la mise en forme -> assets/gdm-page-<page>.css dans le thème ;
- les pictogrammes -> assets/gdm-pictos.css (masques SVG, couleur = currentColor) ;
- les données structurées JSON-LD -> snippets/gdm-pages-donnees.liquid.
Le rendu est identique au brouillon *.sobre.html."""
import ast
import json
import re
import urllib.parse
from bs4 import BeautifulSoup, Comment

SRC = open('build_drafts.py', encoding='utf-8').read()
ICONS = ast.literal_eval(re.search(r'^ICONS = (\{.*?^\})', SRC, re.S | re.M).group(1))
INNER_TO_KEY = {v: k for k, v in ICONS.items()}

PAGES = {
    'pages_brewpub': ('brewpub', 'brewpub'),
    'pages_brasserie-le-gue-des-moines': ('brasserie-le-gue-des-moines', 'brasserie'),
    'pages_location-de-tireuse-toulouse-31': ('location-de-tireuse-toulouse-31', 'tireuse'),
}


def mincss(c):
    c = re.sub(r'/\*.*?\*/', '', c, flags=re.S)
    c = re.sub(r'\s+', ' ', c)
    c = re.sub(r'\s*([{};,>])\s*', r'\1', c)
    c = re.sub(r':\s+', ':', c)
    return c.replace(';}', '}').strip()


used = set()
EXTRA_CSS = ''
ld_blocks = {}
for name, (handle, short) in PAGES.items():
    soup = BeautifulSoup(open(f'{name}.sobre.html', encoding='utf-8').read(), 'html.parser')
    css = ''.join(st.string or '' for st in soup.find_all('style'))
    for st in soup.find_all('style'):
        st.decompose()
    ld_blocks[handle] = []
    for sc in soup.find_all('script', type='application/ld+json'):
        data = json.loads(sc.string)
        if data.get('@type') == 'BreadcrumbList':
            continue  # fil d'Ariane retiré de la page : on ne le déclare plus
        if data.get('@type') == 'FAQPage':
            # Les questions-réponses structurées reprennent exactement celles affichées sur la page
            items = []
            for it in soup.select('.faq-item, .gdm-faq-item'):
                q = it.find('summary')
                body = it.find(class_=re.compile(r'(faq-body|gdm-faq-body)$'))
                qtxt = ' '.join(t for t in q.find_all(string=True, recursive=True)
                                if not (t.parent.get('class') and any('icon' in c for c in t.parent.get('class')))).strip()
                qtxt = re.sub(r'\s*\+\s*$', '', re.sub(r'\s+', ' ', qtxt))
                atxt = re.sub(r'\s+', ' ', body.get_text(' ')).strip()
                atxt = re.sub(r'\s+([.,])', r'\1', atxt)
                items.append({'@type': 'Question', 'name': qtxt, 'acceptedAnswer': {'@type': 'Answer', 'text': atxt}})
            data['mainEntity'] = items
        if 'sameAs' in data:
            data['sameAs'] = ['https://www.instagram.com/brasserieleguedesmoines/' if 'instagram.com' in u else u for u in data['sameAs']]
        if data.get('@type') == 'BarOrPub':
            data['description'] = ("Brewpub de la brasserie Le Gué des Moines à Bruguières (31150), au nord de Toulouse : "
                                   "bières artisanales à la pression, tapas, matchs diffusés, concerts et guinguette l'été.")
        ld_blocks[handle].append(json.dumps(data, ensure_ascii=False))
    for s in soup.find_all('script', type='application/ld+json'):
        s.decompose()
    for c in soup.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    for svg in soup.find_all('svg', class_=['pg-ico', 'biere-ico']):
        inner = ''.join(str(x) for x in svg.contents)
        inner_norm = re.sub(r'\s*/>', '/>', re.sub(r'></(path|circle|rect)>', '/>', inner))
        key = next((k for k, v in ICONS.items() if re.sub(r'\s*/>', '/>', re.sub(r'></(path|circle|rect)>', '/>', ''.join(str(x) for x in BeautifulSoup(v, 'html.parser').contents))) == inner_norm), None)
        if key is None:
            raise SystemExit(f'pictogramme inconnu dans {name}')
        used.add(key)
        cls = 'biere-ico' if 'biere-ico' in svg['class'] else 'pg-ico'
        svg.replace_with(BeautifulSoup(f'<span class="{cls} pg-i-{key}" aria-hidden="true"></span>', 'html.parser'))
    html = str(soup)
    html = re.sub(r'>\s+<', '> <', html)
    html = re.sub(r'\s{2,}', ' ', html).strip()
    open(f'{name}.publish.html', 'w', encoding='utf-8').write(html + '\n')
    # Les règles « photos et mouvements au survol » sont communes aux trois pages : elles vont dans gdm-pictos.css
    marker = '/* Photos des rubriques'
    if marker in css:
        css, extra = css.split(marker, 1)
        EXTRA_CSS = mincss(marker + extra)
    open(f'gdm-page-{short}.css', 'w', encoding='utf-8').write(mincss(css) + '\n')
    print(f'{name}: contenu {len(html)} car., css {len(mincss(css))} car., json-ld {len(ld_blocks[handle])}')

# Pictogrammes : masques SVG, la couleur vient de currentColor (ambre via --acc dans les pages)
lines = ['/* Pictogrammes au trait des pages Brewpub, Brasserie et Location de tireuse (masques SVG). */',
         '.pg-ico,.biere-ico{background-color:currentColor;-webkit-mask:var(--pg-i) center/contain no-repeat;mask:var(--pg-i) center/contain no-repeat}']
for key in sorted(used):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" '
           'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + ICONS[key] + '</svg>')
    data = urllib.parse.quote(svg, safe=" =:/,.-'")
    lines.append(f'.pg-i-{key}{{--pg-i:url("data:image/svg+xml,{data}")}}')
lines.append(EXTRA_CSS)
open('gdm-pictos.css', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')

# Données structurées, rendues dans le <head> selon la page
out = ['{%- comment -%} Données structurées (JSON-LD) des pages Brewpub, Brasserie et Location de tireuse,',
       '   déplacées du contenu des pages vers le thème. {%- endcomment -%}',
       '{%- case page.handle -%}']
for handle, blocks in ld_blocks.items():
    out.append(f"{{%- when '{handle}' -%}}")
    for b in blocks:
        b = re.sub(r'\s*\n\s*', ' ', b)
        if '{{' in b or '{%' in b:
            raise SystemExit('accolades Liquid dans le JSON-LD')
        out.append(f'<script type="application/ld+json">{b}</script>')
out.append('{%- endcase -%}')
open('gdm-pages-donnees.liquid', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
import os
for f in ['gdm-pictos.css', 'gdm-pages-donnees.liquid']:
    print(f, os.path.getsize(f), 'octets')
