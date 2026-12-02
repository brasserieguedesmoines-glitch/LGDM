# Textes boutique à valider (non appliqués)

Ces textes sont des **données Shopify** (collection, fiches produits). Les modifier les publie
immédiatement sur leguedesmoines.com, quel que soit le thème : ils n'ont donc **pas** été
appliqués. Chaque version reprend uniquement les faits déjà présents dans le texte actuel
(style, arômes, amertume, aspect) ; rien n'a été ajouté.

Règles suivies : pas d'emoji, pas de superlatif, une phrase sur le goût, une liste de
caractéristiques, une ligne sur l'origine et la manière d'acheter. La ligne « Format » est
retirée : les variantes 33 cL / 75 cL l'affichent déjà sous le prix (et le texte actuel
indiquait « 33cl » sur des fiches qui proposent aussi le 75 cL).

---

## Collection « NOS BIERES »

**Titre proposé :** `Nos bières` (l'adresse /collections/bieres-artisanales-du-gue-des-moines ne change pas)

**Texte actuel :** « Bières Artisanales du Gué des Moines", où tradition et innovation se rencontrent […]
une aventure sensorielle à chaque gorgée. Parfait pour les passionnés de bières artisanales ! »
(balisé en titre `<h2>` alors que c'est un paragraphe, avec un guillemet orphelin)

**Texte proposé :**

```html
<p>Toutes nos bières sont brassées, fermentées et embouteillées à la brasserie, à Bruguières : les permanentes, disponibles toute l'année, et les éphémères Labelle. Commande en ligne et retrait à la brasserie (click &amp; collect).</p>
```

---

## Fiches produits

### Blonde d'Occitanie

```html
<p>Une pale ale blonde, douce et légère, aux notes de miel. La plus classique de la gamme : une bière de soif.</p>
<ul>
<li><strong>Style</strong> : Pale Ale</li>
<li><strong>Arômes</strong> : miel, douceur maltée</li>
<li><strong>Aspect</strong> : blonde et limpide</li>
</ul>
<p>Brassée et embouteillée à Bruguières (31150), au nord de Toulouse. Au brewpub ou en click &amp; collect.</p>
```

### Dame de Cœur

```html
<p>Une double IPA proche des styles belges : légère douceur sucrée en bouche, aromatique et ample, finale soyeuse.</p>
<ul>
<li><strong>Style</strong> : Double IPA</li>
<li><strong>Arômes</strong> : douceur sucrée, richesse aromatique</li>
<li><strong>Aspect</strong> : doré</li>
</ul>
<p>Recette de Martial, brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Game Over

```html
<p>Une bière ambrée ronde et fruitée, aux notes d'orange, douce et légèrement sucrée.</p>
<ul>
<li><strong>Style</strong> : bière ambrée</li>
<li><strong>Arômes</strong> : orange, fruité</li>
<li><strong>Aspect</strong> : ambré et brillant</li>
</ul>
<p>Brassée et embouteillée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Labelle IPA

```html
<p>Une IPA aux arômes de fruits tropicaux, de pamplemousse et de pin, avec une amertume marquée.</p>
<ul>
<li><strong>Style</strong> : IPA</li>
<li><strong>Arômes</strong> : fruits tropicaux, pamplemousse, pin</li>
<li><strong>Amertume</strong> : marquée</li>
<li><strong>Aspect</strong> : clair et pétillant</li>
</ul>
<p>Brassée à Bruguières (31150), au nord de Toulouse. Au brewpub ou en click &amp; collect.</p>
```

### Labelle NEIPA

```html
<p>Une NEIPA trouble et veloutée : mangue, pêche et fruits tropicaux, amertume légère.</p>
<ul>
<li><strong>Style</strong> : NEIPA</li>
<li><strong>Arômes</strong> : fruits tropicaux, mangue, pêche</li>
<li><strong>Amertume</strong> : légère</li>
<li><strong>Aspect</strong> : trouble, texture onctueuse</li>
</ul>
<p>Brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Labelle Session IPA

```html
<p>Une session IPA légère, sur les agrumes, les fruits tropicaux et les fleurs, avec une amertume modérée.</p>
<ul>
<li><strong>Style</strong> : Session IPA</li>
<li><strong>Arômes</strong> : fruits tropicaux, agrumes, fleurs</li>
<li><strong>Amertume</strong> : modérée</li>
<li><strong>Aspect</strong> : clair et pétillant</li>
</ul>
<p>Brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Préambule

```html
<p>Une bière blanche brassée avec du blé et fermentée avec des levures de saison : ronde en bouche, notes d'agrumes, amertume discrète.</p>
<ul>
<li><strong>Style</strong> : bière blanche</li>
<li><strong>Arômes</strong> : agrumes</li>
<li><strong>Aspect</strong> : trouble et doré</li>
</ul>
<p>Brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Roi de Cœur

```html
<p>Une West Coast IPA sèche, sur le pin, la résine et les agrumes, avec une amertume prononcée.</p>
<ul>
<li><strong>Style</strong> : West Coast IPA</li>
<li><strong>Arômes</strong> : pin, résine, agrumes</li>
<li><strong>Amertume</strong> : prononcée</li>
<li><strong>Aspect</strong> : clair et pétillant</li>
</ul>
<p>Brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Série Noire

```html
<p>Notre seule bière brune : un stout brassé avec du malt fumé à la tourbe. Arômes tourbés et fumés, proches d'un whisky tourbé.</p>
<ul>
<li><strong>Style</strong> : Stout</li>
<li><strong>Arômes</strong> : tourbé, fumé</li>
<li><strong>Aspect</strong> : noir</li>
</ul>
<p>Brassée à la Briqueterie de Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

### Super Power

```html
<p>Une double IPA de haute fermentation : notes florales et d'agrumes, légère douceur sucrée.</p>
<ul>
<li><strong>Style</strong> : Double IPA</li>
<li><strong>Arômes</strong> : floraux, agrumes</li>
<li><strong>Douceur</strong> : légère</li>
<li><strong>Aspect</strong> : doré et pétillant</li>
</ul>
<p>Brassée à Bruguières (31150). Au brewpub ou en click &amp; collect.</p>
```

---

## Incohérences relevées dans les données (à trancher par vous)

| Bière | Ce qu'on lit | Où |
|---|---|---|
| Dame de Cœur | « Double IPA » sur la fiche, « Triple » sur la page Brewpub | fiche produit / page Brewpub |
| Dame de Cœur, Roi de Cœur, Super Power | 10 IBU affichés, alors que les textes parlent d'IPA à l'amertume « prononcée » ou de double IPA | fiches de la boutique (jauge d'amertume) |
| Labelle NEIPA | « s'expédie directement chez vous », alors que la boutique est en retrait à la brasserie | fiche produit (corrigé dans la proposition) |
| Série Noire | stout tourbé, mais l'image s'appelle « Labelle SOUR » | fiche produit (sans effet visible) |
