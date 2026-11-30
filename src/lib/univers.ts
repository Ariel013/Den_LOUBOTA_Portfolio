// Géométrie de l'univers des logiciels : un globe au centre, deux orbites
// inclinées sur lesquelles gravitent les logiciels. Partagée par le rendu
// (positions de départ, valables sans JavaScript) et par l'animation.
//
// Unités : pourcentages du carré de l'univers, centre en (50, 50).

export interface Orbite {
  /** Demi-grand axe et demi-petit axe de l'ellipse (en %). */
  rx: number;
  ry: number;
  /** Inclinaison de l'ellipse dans le plan de l'écran (degrés). */
  inclinaison: number;
  /** Vitesse angulaire (radians par seconde). */
  vitesse: number;
}

export const ORBITES: readonly Orbite[] = [
  { rx: 28, ry: 15, inclinaison: -22, vitesse: 0.22 },
  { rx: 38, ry: 27, inclinaison: 14, vitesse: -0.14 },
];

/** Répartit n logiciels : les premiers sur l'orbite intérieure, les autres dehors. */
export function placer(n: number) {
  const dedans = Math.min(n, Math.max(1, Math.round(n * 0.43)));
  return Array.from({ length: n }, (_, i) => {
    const orbite = i < dedans ? 0 : 1;
    const rang = orbite === 0 ? i : i - dedans;
    const total = orbite === 0 ? dedans : n - dedans;
    return { orbite, angle: (rang / total) * Math.PI * 2 + (orbite === 0 ? 0.6 : 0.2) };
  });
}

/**
 * Position d'un astre sur son orbite. `profondeur` vaut 1 au plus près du
 * visiteur (bas de l'ellipse), -1 au plus loin (derrière le globe).
 */
export function position(orbite: Orbite, angle: number) {
  const x = orbite.rx * Math.cos(angle);
  const y = orbite.ry * Math.sin(angle);
  const t = (orbite.inclinaison * Math.PI) / 180;
  return {
    x: 50 + x * Math.cos(t) - y * Math.sin(t),
    y: 50 + x * Math.sin(t) + y * Math.cos(t),
    profondeur: Math.sin(angle),
  };
}

/** Échelle et opacité d'après la profondeur : ce qui est loin rapetisse et pâlit. */
export function apparence(profondeur: number) {
  return { echelle: 0.78 + 0.22 * ((profondeur + 1) / 2), opacite: 0.55 + 0.45 * ((profondeur + 1) / 2) };
}
