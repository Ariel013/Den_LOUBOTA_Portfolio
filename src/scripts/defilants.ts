// Défilants : trois façons de feuilleter une série d'œuvres.
//
// - « courbe » (logos) : un anneau 3D vu de l'intérieur ; on le fait tourner
//   au doigt ou à la souris, il file sur son élan puis se cale sur un logo.
//   Les logos de face reculent, ceux des côtés avancent et s'assombrissent ;
//   le logo survolé (au doigt : celui de face) vient à plat, en avant.
// - « vitrine » (packaging) : le produit du centre fait face, les autres
//   pivotent sur le côté et se serrent derrière lui, sur un sol qui reflète.
// - « pile » (affiches) : un paquet d'affiches ; on chasse celle du dessus
//   d'un glissement ou d'un bouton, la suivante apparaît.
// - « eventail » (flyers) : les flyers s'ouvrent en arc comme des cartes en
//   main ; on fait tourner l'éventail du doigt, ou on touche une voisine.
//
// Sans ce module, chaque série reste une rangée qui défile au doigt (CSS
// seul). Si le visiteur réduit les animations, les commandes marchent mais
// sans courbure, inclinaison ni envol.

import { gsap } from 'gsap';

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const relief = document.documentElement.classList.contains('relief3d');

declare global {
  interface Window {
    __defilantsPrets?: boolean;
  }
}
window.__defilantsPrets = true;
const survol = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const SEUIL_GLISSE = 6;

const deuxChiffres = (n: number) => String(n).padStart(2, '0');

interface Defilant {
  racine: HTMLElement;
  piste: HTMLElement;
  cartes: HTMLElement[];
  position: HTMLElement | null;
  progression: HTMLElement | null;
  precedent: HTMLButtonElement | null;
  suivant: HTMLButtonElement | null;
}

function preparer(racine: HTMLElement): Defilant | null {
  const piste = racine.querySelector<HTMLElement>('[data-piste]');
  if (!piste) return null;
  const commandes = racine.querySelector<HTMLElement>('[data-commandes]');
  commandes?.removeAttribute('hidden');
  return {
    racine,
    piste,
    cartes: Array.from(piste.querySelectorAll<HTMLElement>('[data-carte]')),
    position: racine.querySelector('[data-position]'),
    progression: racine.querySelector('[data-progression]'),
    precedent: racine.querySelector('[data-precedent]'),
    suivant: racine.querySelector('[data-suivant]'),
  };
}

function afficherPosition(d: Defilant, index: number, avancement: number) {
  if (d.position) d.position.textContent = deuxChiffres(index + 1);
  if (d.progression) d.progression.style.transform = `scaleX(${Math.min(1, Math.max(0, avancement))})`;
}

/** Une glissade de plus de quelques pixels ne doit pas ouvrir la visionneuse. */
function bloquerClicApresGlisse(piste: HTMLElement, aGlisse: () => boolean) {
  piste.addEventListener(
    'click',
    (e) => {
      if (aGlisse()) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
}

/**
 * Pavé tactile à deux doigts (ou molette horizontale) : appelle `avancer` avec
 * le déplacement horizontal, sans voler le défilement vertical de la page.
 * `fin` est appelé quand le geste s'arrête.
 */
function gesteHorizontal(zone: HTMLElement, avancer: (dx: number) => void, fin: () => void) {
  let attente = 0;
  zone.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      avancer(e.deltaX);
      clearTimeout(attente);
      attente = window.setTimeout(fin, 140);
    },
    { passive: false },
  );
}

// --- Rangées défilantes (logos sans relief, vitrine) -------------------------

function rangee(d: Defilant, alignement: 'center' | 'start', effet?: () => void) {
  const { piste, cartes } = d;

  const repere = (carte: HTMLElement) =>
    alignement === 'center' ? carte.offsetLeft + carte.offsetWidth / 2 - piste.clientWidth / 2 : carte.offsetLeft - cartes[0].offsetLeft;

  const indexCourant = () => {
    let meilleur = 0;
    cartes.forEach((carte, i) => {
      if (Math.abs(repere(carte) - piste.scrollLeft) < Math.abs(repere(cartes[meilleur]) - piste.scrollLeft)) meilleur = i;
    });
    return meilleur;
  };

  const aller = (i: number) => {
    const cible = cartes[Math.max(0, Math.min(cartes.length - 1, i))];
    piste.scrollTo({ left: repere(cible), behavior: reduit ? 'auto' : 'smooth' });
  };

  let attente = 0;
  const mettreAJour = () => {
    attente = 0;
    const max = piste.scrollWidth - piste.clientWidth;
    const index = piste.scrollLeft >= max - 2 ? cartes.length - 1 : indexCourant();
    afficherPosition(d, index, max > 0 ? piste.scrollLeft / max : 1);
    if (d.precedent) d.precedent.disabled = piste.scrollLeft <= 2;
    if (d.suivant) d.suivant.disabled = piste.scrollLeft >= max - 2;
    effet?.();
  };
  const demander = () => {
    if (!attente) attente = requestAnimationFrame(mettreAJour);
  };

  piste.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  d.precedent?.addEventListener('click', () => aller(indexCourant() - 1));
  d.suivant?.addEventListener('click', () => aller(indexCourant() + 1));

  // Saisie à la souris : on tire la rangée comme au doigt.
  let depart = 0;
  let origine = 0;
  let glisse = false;
  let saisie = false;
  piste.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    saisie = true;
    glisse = false;
    depart = e.clientX;
    origine = piste.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!saisie) return;
    const dx = e.clientX - depart;
    if (!glisse && Math.abs(dx) > SEUIL_GLISSE) {
      glisse = true;
      piste.classList.add('est-saisie');
    }
    if (glisse) piste.scrollLeft = origine - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!saisie) return;
    saisie = false;
    if (glisse) {
      piste.classList.remove('est-saisie');
      aller(indexCourant());
    }
  });
  piste.addEventListener('dragstart', (e) => e.preventDefault());
  bloquerClicApresGlisse(piste, () => {
    const v = glisse;
    glisse = false;
    return v;
  });

  mettreAJour();
}

/**
 * Anneau 3D : les cartes sont posées à l'intérieur d'un cylindre de rayon R,
 * dont le centre est placé entre le visiteur et le fond de la scène. Les
 * cartes de face sont donc plus loin que celles des côtés : l'anneau se
 * creuse. Une seule grandeur évolue, l'angle de rotation de l'anneau.
 */
function anneau(d: Defilant) {
  const { piste, cartes } = d;
  const n = cartes.length;
  const pas = 360 / n;
  const etat = { angle: 0 };
  let survolee: HTMLElement | null = null;
  let rayon = 0;
  let decalage = 0;
  let degresParPixel = 0;

  const mesurer = () => {
    const largeur = cartes[0].offsetWidth;
    // Rayon : les cartes se touchent presque sur le cercle.
    rayon = (largeur * 1.12 * n) / (2 * Math.PI);
    // Centre de l'anneau en avant de la scène : la carte de face recule à ~80 %.
    decalage = rayon - 0.25 * 1100;
    degresParPixel = pas / (largeur * 1.1);
  };

  const normaliser = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
  const indexDeFace = () => ((Math.round(etat.angle / pas) % n) + n) % n;

  const dessiner = () => {
    const face = indexDeFace();
    const active = survol ? survolee : cartes[face];
    cartes.forEach((carte, i) => {
      // Angle de la carte vu du visiteur ; négatif : à droite (sens de lecture).
      const a = -normaliser(i * pas - etat.angle);
      const visible = Math.abs(a) < 95;
      carte.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const enAvant = carte === active && Math.abs(a) < pas * 0.75;
      carte.style.transform =
        `translateY(-50%) translateZ(${decalage.toFixed(1)}px) rotateY(${a.toFixed(2)}deg) translateZ(${(-rayon).toFixed(1)}px)` +
        (carte === active ? ` rotateY(${(-a).toFixed(2)}deg) translateZ(${enAvant ? 90 : 60}px)` : '');
      carte.style.setProperty('--ombre', carte === active ? '0' : Math.min(0.65, (Math.abs(a) / 90) * 0.75 + 0.1).toFixed(2));
      carte.style.zIndex = String(carte === active ? 200 : 100 - Math.round(Math.abs(a)));
    });
    afficherPosition(d, face, face / (n - 1));
  };

  const tourner = (cible: number, duree = 0.9) =>
    gsap.to(etat, { angle: cible, duration: duree, ease: 'expo.out', onUpdate: dessiner, overwrite: true });
  const caler = (angle: number) => tourner(Math.round(angle / pas) * pas);
  const aller = (i: number) => {
    // Chemin le plus court vers la carte i.
    const ecart = normaliser(i * pas - etat.angle);
    tourner(etat.angle + ecart);
  };

  d.precedent?.addEventListener('click', () => aller(indexDeFace() - 1));
  d.suivant?.addEventListener('click', () => aller(indexDeFace() + 1));
  if (d.precedent) d.precedent.disabled = false;
  if (d.suivant) d.suivant.disabled = false;
  d.racine.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') aller(indexDeFace() + 1);
    if (e.key === 'ArrowLeft') aller(indexDeFace() - 1);
  });

  cartes.forEach((carte, i) => {
    carte.addEventListener('focusin', () => {
      survolee = carte;
      aller(i);
    });
    if (survol) {
      carte.addEventListener('pointerenter', () => {
        if (saisie) return;
        survolee = carte;
        dessiner();
      });
      carte.addEventListener('pointerleave', () => {
        if (survolee === carte) survolee = null;
        dessiner();
      });
    }
  });

  // Glisser : l'anneau suit le doigt, puis file sur son élan et se cale.
  let saisie = false;
  let glisse = false;
  let dernierX = 0;
  let dernierT = 0;
  let vitesse = 0;
  piste.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    saisie = true;
    glisse = false;
    dernierX = e.clientX;
    dernierT = performance.now();
    vitesse = 0;
    gsap.killTweensOf(etat);
  });
  window.addEventListener('pointermove', (e) => {
    if (!saisie) return;
    const dx = e.clientX - dernierX;
    if (!glisse && Math.abs(dx) < SEUIL_GLISSE) return;
    if (!glisse) {
      glisse = true;
      piste.classList.add('est-saisie');
      survolee = null;
    }
    const t = performance.now();
    vitesse = (-dx * degresParPixel) / Math.max(1, t - dernierT);
    etat.angle -= dx * degresParPixel;
    dernierX = e.clientX;
    dernierT = t;
    dessiner();
  });
  const relacher = () => {
    if (!saisie) return;
    saisie = false;
    piste.classList.remove('est-saisie');
    if (glisse) caler(etat.angle + vitesse * 260);
  };
  window.addEventListener('pointerup', relacher);
  window.addEventListener('pointercancel', relacher);
  piste.addEventListener('dragstart', (e) => e.preventDefault());
  bloquerClicApresGlisse(piste, () => {
    const v = glisse;
    glisse = false;
    return v;
  });

  // Pavé tactile : un geste horizontal fait tourner l'anneau, sans voler le défilement vertical.
  let attenteCalage = 0;
  piste.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      gsap.killTweensOf(etat);
      etat.angle += e.deltaX * degresParPixel;
      dessiner();
      clearTimeout(attenteCalage);
      attenteCalage = window.setTimeout(() => caler(etat.angle), 140);
    },
    { passive: false },
  );

  window.addEventListener('resize', () => {
    mesurer();
    dessiner();
  });
  mesurer();
  dessiner();
}

/** Logos : anneau 3D, ou simple rangée si le visiteur réduit les animations. */
function courbe(d: Defilant) {
  if (relief) anneau(d);
  else rangee(d, 'center');
}

/**
 * Vitrine 3D : position calculée d'après le défilement natif, donc le doigt,
 * le pavé tactile à deux doigts et la molette marchent sans code de plus.
 * |e| < 1 : la carte tourne progressivement ; au-delà, elle reste de profil
 * et se serre contre ses voisines.
 */
function vitrine(d: Defilant) {
  const { piste, cartes } = d;
  const ANGLE = 58;
  const RECUL = 170;
  const SERRE = 0.62;
  const poser = () => {
    const centre = piste.scrollLeft + piste.clientWidth / 2;
    const pasCarte = cartes.length > 1 ? cartes[1].offsetLeft - cartes[0].offsetLeft : 1;
    // Écran étroit : les voisines immédiates se rapprochent du centre pour
    // rester dans l'écran, comme sur ordinateur où la place le permet.
    const rapproche = piste.clientWidth < 768 ? 0.42 : 0;
    cartes.forEach((carte) => {
      const e = (carte.offsetLeft + carte.offsetWidth / 2 - centre) / pasCarte;
      const a = Math.min(1, Math.abs(e));
      const signe = Math.sign(e);
      const serre =
        -signe * a * rapproche * pasCarte - (Math.abs(e) > 1 ? signe * (Math.abs(e) - 1) * SERRE * pasCarte : 0);
      carte.style.transform = `perspective(1200px) translateX(${serre.toFixed(1)}px) translateZ(${(-a * RECUL).toFixed(1)}px) rotateY(${(-signe * a * ANGLE).toFixed(2)}deg)`;
      carte.style.zIndex = String(100 - Math.round(Math.abs(e) * 10));
    });
  };
  rangee(d, 'center', relief ? poser : undefined);
}

// --- Pile d'affiches ---------------------------------------------------------

function pile(d: Defilant) {
  const { piste, cartes } = d;
  const n = cartes.length;
  if (n < 2) return;
  piste.classList.add('est-pile');
  let courant = 0;
  let occupe = false;
  const duree = reduit ? 0 : 0.6;

  const placer = (anime: boolean) => {
    cartes.forEach((carte, i) => {
      const k = (i - courant + n) % n;
      const dessus = k === 0;
      carte.classList.toggle('est-dessus', dessus);
      carte.inert = !dessus;
      carte.setAttribute('aria-hidden', String(!dessus));
      const visible = k < 4;
      gsap.to(carte, {
        x: k * 22,
        y: k * -14,
        rotation: k * 3.5,
        scale: 1 - k * 0.05,
        autoAlpha: visible ? 1 - k * 0.12 : 0,
        zIndex: n - k,
        duration: anime ? duree : 0,
        ease: 'expo.out',
        overwrite: true,
      });
    });
    afficherPosition(d, courant, n > 1 ? courant / (n - 1) : 1);
  };

  const suivante = () => {
    if (occupe) return;
    occupe = true;
    const dessus = cartes[courant];
    gsap.to(dessus, {
      x: '-115%',
      rotation: -14,
      autoAlpha: 0,
      duration: reduit ? 0 : 0.4,
      ease: 'power2.in',
      onComplete: () => {
        courant = (courant + 1) % n;
        placer(true);
        occupe = false;
      },
    });
  };

  const precedente = () => {
    if (occupe) return;
    courant = (courant - 1 + n) % n;
    gsap.set(cartes[courant], { x: '-115%', rotation: -14, autoAlpha: 0, zIndex: n + 1 });
    placer(true);
  };

  d.suivant?.addEventListener('click', suivante);
  d.precedent?.addEventListener('click', precedente);
  d.racine.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') suivante();
    if (e.key === 'ArrowLeft') precedente();
  });

  // Glisser l'affiche du dessus : au-delà du seuil, elle s'envole.
  let depart = 0;
  let dx = 0;
  let saisie = false;
  let glisse = false;
  piste.addEventListener('pointerdown', (e) => {
    if (occupe || e.button !== 0) return;
    saisie = true;
    glisse = false;
    depart = e.clientX;
    dx = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!saisie) return;
    dx = e.clientX - depart;
    if (!glisse && Math.abs(dx) > SEUIL_GLISSE) glisse = true;
    if (glisse) gsap.set(cartes[courant], { x: dx, rotation: dx * 0.06 });
  });
  const relacher = () => {
    if (!saisie) return;
    saisie = false;
    if (!glisse) return;
    if (dx < -80) suivante();
    else if (dx > 80) {
      gsap.to(cartes[courant], { x: '115%', rotation: 14, autoAlpha: 0, duration: reduit ? 0 : 0.35, ease: 'power2.in' });
      courant = (courant + 1) % n;
      placer(true);
    } else placer(true);
  };
  window.addEventListener('pointerup', relacher);
  window.addEventListener('pointercancel', relacher);
  piste.addEventListener('dragstart', (e) => e.preventDefault());
  bloquerClicApresGlisse(piste, () => {
    const v = glisse;
    glisse = false;
    return v;
  });

  // Deux doigts : chaque balayage d'environ 60 px tourne une affiche.
  let cumul = 0;
  gesteHorizontal(
    d.racine,
    (dx) => {
      cumul += dx;
      if (cumul > 60) {
        cumul = 0;
        suivante();
      } else if (cumul < -60) {
        cumul = 0;
        precedente();
      }
    },
    () => (cumul = 0),
  );

  if (d.precedent) d.precedent.disabled = false;
  if (d.suivant) d.suivant.disabled = false;
  placer(false);
}

// --- Éventail de flyers -----------------------------------------------------

function eventail(d: Defilant) {
  const { piste, cartes } = d;
  const n = cartes.length;
  if (n < 2) return;
  piste.classList.add('est-eventail');
  let courant = 0;
  const vignettes = cartes.map((c) => c.querySelector<HTMLElement>('.vignette'));

  /** `pos` peut être fractionnaire : pendant un glissement, l'éventail suit le doigt. */
  const placer = (pos: number, anime: boolean) => {
    const actif = Math.round(pos);
    cartes.forEach((carte, i) => {
      const k = i - pos;
      const a = Math.abs(k);
      const dessus = i === actif;
      carte.classList.toggle('est-dessus', dessus);
      carte.setAttribute('aria-hidden', String(!dessus));
      vignettes[i]?.setAttribute('tabindex', dessus ? '0' : '-1');
      gsap.to(carte, {
        // Pas de mise à l'échelle : avec un pivot si bas, elle ferait plonger les cartes.
        rotation: reduit ? 0 : k * 8,
        x: reduit ? k * 40 : 0,
        autoAlpha: a < 3.5 ? 1 - Math.min(a, 3) * 0.1 : 0,
        zIndex: 100 - Math.round(a * 10),
        duration: anime && !reduit ? 0.7 : 0,
        ease: 'expo.out',
        overwrite: true,
      });
    });
    afficherPosition(d, actif, actif / (n - 1));
    if (d.precedent) d.precedent.disabled = actif <= 0;
    if (d.suivant) d.suivant.disabled = actif >= n - 1;
  };

  const aller = (i: number) => {
    courant = Math.max(0, Math.min(n - 1, i));
    placer(courant, true);
  };

  d.precedent?.addEventListener('click', () => aller(courant - 1));
  d.suivant?.addEventListener('click', () => aller(courant + 1));
  d.racine.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') aller(courant + 1);
    if (e.key === 'ArrowLeft') aller(courant - 1);
  });

  // Toucher une voisine l'amène au centre ; seule la carte du centre s'ouvre en grand.
  let glisse = false;
  piste.addEventListener(
    'click',
    (e) => {
      const carte = (e.target as HTMLElement).closest<HTMLElement>('[data-carte]');
      const i = carte ? cartes.indexOf(carte) : -1;
      if (glisse || (i >= 0 && i !== courant)) {
        e.preventDefault();
        e.stopPropagation();
        if (!glisse && i >= 0) aller(i);
      }
      glisse = false;
    },
    true,
  );

  // Glisser fait tourner l'éventail ; au lâcher, il se cale sur la carte la plus proche.
  const PAS = 140;
  let depart = 0;
  let dx = 0;
  let saisie = false;
  piste.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    saisie = true;
    glisse = false;
    depart = e.clientX;
    dx = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!saisie) return;
    dx = e.clientX - depart;
    if (!glisse && Math.abs(dx) > SEUIL_GLISSE) glisse = true;
    if (glisse) placer(Math.max(-0.4, Math.min(n - 0.6, courant - dx / PAS)), false);
  });
  const relacher = () => {
    if (!saisie) return;
    saisie = false;
    if (glisse) aller(Math.round(courant - dx / PAS));
  };
  window.addEventListener('pointerup', relacher);
  window.addEventListener('pointercancel', relacher);
  piste.addEventListener('dragstart', (e) => e.preventDefault());

  // Deux doigts : l'éventail tourne en continu, puis se cale sur la carte la plus proche.
  let flottant = 0;
  let enGeste = false;
  gesteHorizontal(
    d.racine,
    (dx) => {
      if (!enGeste) {
        enGeste = true;
        flottant = courant;
      }
      flottant = Math.max(-0.4, Math.min(n - 0.6, flottant + dx / PAS));
      placer(flottant, false);
    },
    () => {
      enGeste = false;
      aller(Math.round(flottant));
    },
  );

  placer(0, false);
}

// --- Démarrage ---------------------------------------------------------------

const comportements = { courbe, vitrine, pile, eventail } as const;

document.querySelectorAll<HTMLElement>('[data-defilant]').forEach((racine) => {
  const d = preparer(racine);
  const nom = racine.dataset.defilant as keyof typeof comportements;
  if (d && nom in comportements) comportements[nom](d);
});
