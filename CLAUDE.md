# Dominique Voillaume — Maquette multi-page

## ⚠️ Cas particulier
**Exception au workflow Maquette habituel** : ce projet est **multi-page** (13 pages), pas une one-page. Le client est important et nécessite la reproduction complète de l'ancien site.
**N'affecte pas les futures maquettes** — par défaut, on reste en one-page.

## Description
Refonte complète multi-page du site dominique-voillaume.com — entreprise familiale de démolition, désamiantage, déplombage et recyclage de fer & métaux à Neufchâteau (Vosges), interventions Grand Est, certifiée Qualibat 1552 depuis 2013, fondée 1986.

## Stack technique
- HTML statique multi-page (CSS + JS partagés)
- GSAP 3.12.5 + ScrollTrigger (CDN) — animations scroll demandées par le client
- Google Fonts : Syncopate, Space Grotesk, Space Mono
- Pas de framework, pas de build

## Style appliqué (skill ui-ux-pro-max)
- **Style** : **Motion-Driven** (GSAP + ScrollTrigger, parallax, reveal scroll, marquee scrub)
- **Typographie** : Kinetic Motion adapté → Syncopate display (titres) + Space Grotesk body + Space Mono labels
- **Palette** : couleurs originales conservées (#181818 ink, #f4f1ec crème, #f1c40f signal jaune, #d9070f alerte rouge, #2b3036 steel)

## Idée signature
Métaphore "démolition / construction" :
- Lettres hero fragmentées en mots avec entrée GSAP yPercent + rotation
- Sections révélées par clip-path (effet rideau de chantier)
- Texture grille technique (papier millimétré) + grain noise SVG
- Top ticker chantier permanent
- Marquee jaune "DÉMOLITION × DÉSAMIANTAGE..."
- Sticker rotatif "DEPUIS 1986 · QUALIBAT 1552"
- Counter animé années (30+) + départements (13)
- Carte SVG schématique zone Grand Est avec lignes signal jaune
- Numérotation /01 /02 /03 et /CHANTIER N° partout

## Pages (13)
- `index.html` — Home
- `demolition.html`
- `demolition-maison.html`
- `demolition-batiment-industriel.html`
- `desamiantage.html`
- `desamiantage-toiture.html`
- `desamiantage-interieur-exterieur.html`
- `deplombage.html`
- `recyclage-fer-metaux.html`
- `transport-et-mise-en-traitement.html`
- `manutention.html`
- `nos-interventions.html`
- `contact.html`

## Fichiers principaux
- `assets/css/styles.css` — design system complet
- `assets/js/main.js` — GSAP init, mobile menu, nav scroll hide, counters, parallax
- `index.html` — page d'accueil (hero, intro, services bento, marquee, process, certs, gallery, zones, footer)

## Décisions importantes
- Multi-page (exception unique) : nav avec sous-menus deroulants desktop + menu fullscreen clip-path mobile
- CSS et JS factorisés (assets/) pour cohérence sur toutes les pages
- Toutes les images sont des URLs CDN du site original (jamais de placeholder)
- Tous les textes sont verbatim du site original
- Couleurs originales uniquement, pas d'invention
- Style Motion-Driven pas dans la liste des styles déjà utilisés (à ne PAS ajouter à styles-used.md car exception)
