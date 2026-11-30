// Contenu du portfolio : lecture et validation de src/data/portfolio.json.
//
// Le JSON est validé au build. Une faute (champ manquant, traduction oubliée,
// image inexistante) fait échouer le build au lieu de publier un trou.

import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';
import brut from '../data/portfolio.json';

export const LANGUES = ['fr', 'en'] as const;
export type Langue = (typeof LANGUES)[number];

const texte = z.string().trim().min(1);
/** Un texte traduit : les deux langues sont obligatoires. */
const traduit = z.object({ fr: texte, en: texte });
const traduitDe = <T extends z.ZodType>(schema: T) => z.object({ fr: schema, en: schema });
const cheminImage = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'chemin attendu : dossier/nom, sans extension');

const icone = z.enum([
  'idee', 'plume', 'cible', 'graphique', 'palette', 'document', 'partage',
  'colis', 'calendrier', 'recherche', 'envoi',
]);
export type NomIcone = z.infer<typeof icone>;

const projet = z.object({
  nom: texte,
  categorie: traduit,
  image: cheminImage,
});

const encart = z.object({ titre: traduit, texte: traduit });

const section = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  titre: traduitDe(z.object({ ligne1: texte, ligne2: texte })),
  intro: traduit,
  disposition: z.enum(['logos', 'packaging', 'affiches', 'flyers']),
  note: z.object({ valeur: texte, texte: traduit }).optional(),
  encarts: z.array(encart).optional(),
  projets: z.array(projet).min(1),
});

const schema = z.object({
  identite: z.object({
    nom: texte,
    signature: traduit,
    metier: traduit,
    accroche: traduitDe(z.object({ avant: texte, mot1: texte, milieu: texte, mot2: texte })),
    ville: traduit,
    annee: texte,
    portrait: z.object({ image: cheminImage, alt: traduit }),
    seo: z.object({ titre: traduit, description: traduit }),
  }),
  contact: z.object({
    telephone: texte,
    telephoneInternational: z.string().regex(/^\+\d{8,15}$/),
    whatsapp: z.string().regex(/^\d{8,15}$/),
    email: z.email(),
    lieu: traduit,
    /** CV à télécharger, servi depuis public/ (copié par « npm run images »). */
    cv: z.string().regex(/^\/[a-z0-9-]+\.(jpg|pdf)$/),
  }),
  atouts: z.array(z.object({ icone, libelle: traduit })),
  aPropos: z.object({
    salut: traduit,
    paragraphes: z.array(traduit).min(1),
    logiciels: z.array(z.object({ code: z.string().length(2), nom: texte })),
    langues: z.array(z.object({ nom: traduit, niveau: traduit.nullable() })),
  }),
  services: z.array(z.object({ icone, titre: traduit, description: traduit })),
  processus: z.array(z.object({ icone, titre: traduit, description: traduit })),
  chiffres: z.array(z.object({ valeur: z.number().int().nonnegative(), suffixe: z.string(), libelle: traduit })),
  experiences: z.array(z.object({
    periode: traduit,
    poste: traduit,
    entreprise: texte,
    ville: texte,
    description: traduit,
  })),
  projetPhare: z.object({
    surtitre: traduit,
    nom: texte,
    edition: texte,
    image: cheminImage,
    alt: traduit,
    description: traduit,
    role: traduit,
    livrable: traduit,
  }),
  travauxIntro: traduit,
  travaux: z.array(section).min(1),
  disponibilite: z.object({
    surtitre: traduit,
    domaines: traduitDe(z.array(texte).min(1)),
    texte: traduit,
    appel: traduit,
  }),
  bandeau: traduitDe(z.array(texte).min(1)),
});

const resultat = schema.safeParse(brut);
if (!resultat.success) {
  throw new Error(`src/data/portfolio.json est invalide :\n${z.prettifyError(resultat.error)}`);
}
export const contenu = resultat.data;
export type Contenu = typeof contenu;
export type SectionTravaux = Contenu['travaux'][number];
export type Projet = SectionTravaux['projets'][number];

// --- Images -----------------------------------------------------------------

const fichiers = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{webp,jpg,jpeg,png}', {
  eager: true,
});
const images = new Map<string, ImageMetadata>(
  Object.entries(fichiers).map(([chemin, module]) => [
    chemin.replace('../assets/', '').replace(/\.(webp|jpe?g|png)$/, ''),
    module.default,
  ]),
);

/** Rapport largeur / hauteur d'une image du JSON, pour choisir son cadre. */
export function rapport(chemin: string): number {
  const { width, height } = image(chemin);
  return width / height;
}

/** Résout un chemin d'image du JSON ; échoue au build si le fichier n'existe pas. */
export function image(chemin: string): ImageMetadata {
  const trouvee = images.get(chemin);
  if (!trouvee) {
    throw new Error(`Image introuvable dans src/assets : « ${chemin} ». Lancer « npm run images » ?`);
  }
  return trouvee;
}

// Vérification au chargement : toute image citée par le JSON existe.
[
  contenu.identite.portrait.image,
  contenu.projetPhare.image,
  ...contenu.travaux.flatMap((s) => s.projets.map((p) => p.image)),
].forEach(image);
