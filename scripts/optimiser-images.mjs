// Prépare les images du portfolio à partir des sources brutes du graphiste.
//
// Les sources (docs/sources/, hors dépôt) pèsent jusqu'à 12 Mo par fichier.
// Ce script en tire une copie de travail réduite (2400 px sur le grand côté,
// WebP qualité 90) dans src/assets/. Astro produit ensuite, au build, les
// variantes AVIF/WebP aux tailles affichées.
//
// La correspondance source → nom de travail est explicite : un fichier source
// absent fait échouer le script au lieu de laisser un trou dans la grille.
//
// Usage : npm run images

import { access, mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = join(racine, 'docs/sources');
const CIBLE = join(racine, 'src/assets');
const COTE_MAX = 2400;

/**
 * [fichier source relatif à docs/sources, fichier cible relatif à src/assets, options]
 * Option `hauteurUtile` : ne garde que les N premières lignes de pixels
 * (les deux affiches SBKK portent une bande blanche de 108 px en bas).
 */
const CORRESPONDANCES = [
  // Portrait
  ['PICS/95c9ab8b-6a8c-49cd-b083-7fb0d7baea1c.png', 'portrait/den-loubota.webp'],

  // Logos et identités (ordre du PDF, page 3)
  ['LOGO/DWAASO HEMAA copy.jpg', 'logos/dwaso-hemaa.webp'],
  ['LOGO/BEAUTIFUL N CHIC.jpg', 'logos/beautiful-chic.webp'],
  ['LOGO/LOGO MOZ ART2.0.jpg', 'logos/moz-art.webp'],
  ['LOGO/MIAM PLACE OFFICIEL black.jpg', 'logos/miam-place.webp'],
  ['BRAND/WANGA CHEESE LOGO copy.jpg', 'logos/wanga-cheese.webp'],
  ['LOGO/gold travel aris LOGO PACK.jpg', 'logos/gold-travel.webp'],
  ['LOGO/CHEESE HOUSE 2.jpg', 'logos/cheese-house.webp'],
  ['LOGO/DELAS SM.jpg', 'logos/delas-smoked-meat.webp'],
  ['LOGO/marielle2.jpg', 'logos/african-youth-mentorship.webp'],
  ['LOGO/REMEDY.png', 'logos/remedy-music.webp'],
  ['LOGO/BRAND GUIDELINE TEMPLATE.jpg', 'logos/remedy-music-charte.webp'],
  ['LOGO/MAASFIT.jpg', 'logos/massfit.webp'],
  ['LOGO/MANOLYS COSMETICS.jpg', 'logos/manolys-cosmetics.webp'],
  ['LOGO/Murielle YEELEN 1.jpg', 'logos/yeelen.webp'],
  ['LOGO/loydeyes.jpg', 'logos/loyd-eyes.webp'],
  ['LOGO/ART FASHION.jpg', 'logos/art-fashion.webp'],

  // Packaging et étiquettes (page 4)
  ['BRAND/Wanga Cheese Packaging horizontal 2.jpg', 'packaging/wanga-cheese-emballage.webp'],
  ['BRAND/EVAS LABELS 100G BEURRE DE CACAO.jpg', 'packaging/evas-beurre-de-cacao.webp'],
  ['BRAND/GINGEMBRE 100G.jpg', 'packaging/evas-gingembre.webp'],
  ['BRAND/HUILE DE CLOU DE GIROFLE.jpg', 'packaging/evas-huile-clou-de-girofle.webp'],
  ['BRAND/BEURRE KARITE 200G.jpg', 'packaging/evas-beurre-de-karite.webp'],
  ['BRAND/EVAS LABELS CANNELLE.png', 'packaging/evas-cannelle.webp'],
  ['BRAND/SAVON LIQUIDE CITRONELLE.jpg', 'packaging/evas-savon-citronnelle.webp'],
  ['BRAND/SAVON LIQUIDE FRAISE.jpg', 'packaging/evas-savon-fraise.webp'],

  // Affiches et événements (page 5)
  ['EVENTS/UK WORLD CONGRESS MAIN FLYER.jpg', 'evenements/ukwc-nubian-edition.webp'],
  ['EVENTS/SBK AWARDS.jpg', 'evenements/sbkk-afro-awards.webp', { hauteurUtile: 972 }],
  ['EVENTS/SBKK AWARDS CATEGORY 2.jpg', 'evenements/sbkk-afro-awards-categories.webp', { hauteurUtile: 972 }],
  ['FLYERS/AK2S BRINCADEIRA23.jpg', 'evenements/brincadeira-la-sociale.webp'],
  ['EVENTS/SBKK AWARDS Nominations.jpg', 'evenements/sbkk-afro-awards-nominations.webp', { hauteurUtile: 972 }],
  ['EVENTS/UKWC 2027', 'evenements/ukwc-2027.webp'],

  // Flyers, soirées et pochette (page 6)
  ['FLYERS/MUSE EN MOUVEMENT.jpg', 'flyers/muse-en-mouvement.webp'],
  ['FLYERS/G&M BY MUSE EN MOUVEMENT BRIGHT.jpg', 'flyers/glow-and-move.webp'],
  ['FLYERS/NOSSA F1.jpg', 'flyers/nossa.webp'],
  ['FLYERS/AK2S STAGE 3.0.jpg', 'flyers/stage-intensif-semba.webp'],
  ['FLYERS/mix new 2.jpg', 'flyers/tulenkey-mixtape.webp'],
  ['FLYERS/MISE EN MOUVEMENT 2 copy.jpg', 'flyers/muse-en-mouvement-2026.webp'],
  ['FLYERS/AK2S 2026-2027.jpg', 'flyers/ak2s-saison-2026-2027.webp'],
  ['FLYERS/AK2S COURS NEW2 UPDATED.jpg', 'flyers/ak2s-cours-reguliers.webp'],
  ['FLYERS/AK2S MASTERCLASS INFO.jpg', 'flyers/ak2s-masterclass.webp'],
];

/**
 * Fichiers servis tels quels depuis public/ (téléchargements) : JPEG, pas de
 * variantes. [source relative à docs/sources, cible relative à public/]
 */
const TELECHARGEMENTS = [['PICS/CV DEN LOUBOTA CF copy.jpg', 'den-loubota-cv.jpg']];

const ko = (octets) => `${Math.round(octets / 1024)} Ko`;

let manquants = 0;
for (const [source] of [...CORRESPONDANCES, ...TELECHARGEMENTS]) {
  try {
    await access(join(SOURCES, source));
  } catch {
    console.error(`Source introuvable : ${source}`);
    manquants++;
  }
}
if (manquants) {
  console.error(`${manquants} source(s) manquante(s) : rien n'a été écrit.`);
  process.exit(1);
}

let avant = 0;
let apres = 0;
for (const [source, cible, options = {}] of CORRESPONDANCES) {
  const entree = join(SOURCES, source);
  const sortie = join(CIBLE, cible);
  await mkdir(dirname(sortie), { recursive: true });
  let traitement = sharp(entree).rotate();
  if (options.hauteurUtile) {
    const { width } = await sharp(entree).metadata();
    traitement = traitement.extract({ left: 0, top: 0, width, height: options.hauteurUtile });
  }
  await traitement
    .resize({ width: COTE_MAX, height: COTE_MAX, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90, effort: 5 })
    .toFile(sortie);
  const [t1, t2] = [(await stat(entree)).size, (await stat(sortie)).size];
  avant += t1;
  apres += t2;
  console.log(`${cible.padEnd(48)} ${ko(t1).padStart(9)} → ${ko(t2).padStart(8)}`);
}
console.log(`\n${CORRESPONDANCES.length} images : ${ko(avant)} → ${ko(apres)}`);

for (const [source, cible] of TELECHARGEMENTS) {
  const entree = join(SOURCES, source);
  const sortie = join(racine, 'public', cible);
  // Pas de redimensionnement : le CV doit rester lisible à l'impression.
  await sharp(entree).rotate().jpeg({ quality: 86, mozjpeg: true }).toFile(sortie);
  console.log(`public/${cible.padEnd(41)} ${ko((await stat(entree)).size).padStart(9)} → ${ko((await stat(sortie)).size).padStart(8)}`);
}
