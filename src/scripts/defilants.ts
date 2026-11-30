// Défilants : trois façons de feuilleter une série d'œuvres.
//
// - « courbe » (logos) : la rangée se creuse comme un écran incurvé ; les
//   cartes du centre reculent, celles des bords avancent ; la carte survolée
//   (au doigt : celle du centre) revient à plat, à sa taille normale.
// - « rayon » (packaging) : un rayon de produits à la même hauteur ; chaque
//   produit s'incline sous le pointeur.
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

// --- Rangées défilantes (courbe et rayon) -----------------------------------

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
 * Écran incurvé vers l'intérieur : on regarde la rangée depuis le creux d'un
 * cylindre. Les cartes du centre reculent (plus petites), celles des bords
 * avancent et se tournent vers le centre. La carte survolée (ou, au doigt,
 * celle du centre) revient à plat, à sa taille normale.
 */
function courbe(d: Defilant) {
  const { piste, cartes } = d;
  const PERSPECTIVE = 1000;
  const PROFONDEUR = 380;
  const AVANCEE = 110;
  let survolee: HTMLElement | null = null;

  // Une seule perspective pour toute la rangée, son point de fuite suivant le
  // centre de la zone visible : les cartes du fond se resserrent vers lui.
  piste.style.perspective = `${PERSPECTIVE}px`;

  const courber = () => {
    const centre = piste.scrollLeft + piste.clientWidth / 2;
    piste.style.perspectiveOrigin = `${piste.clientWidth / 2}px 50%`;
    const demiLargeur = piste.clientWidth / 2;
    let auCentre = cartes[0];
    cartes.forEach((carte) => {
      const ecart = carte.offsetLeft + carte.offsetWidth / 2 - centre;
      if (Math.abs(ecart) < Math.abs(auCentre.offsetLeft + auCentre.offsetWidth / 2 - centre)) auCentre = carte;
      carte.dataset.ecart = String(ecart);
    });
    const active = survol ? survolee : auCentre;
    cartes.forEach((carte) => {
      const ecart = Number(carte.dataset.ecart);
      if (carte === active) {
        carte.style.transform = 'none';
        carte.style.zIndex = '20';
        return;
      }
      const e = Math.max(-1.3, Math.min(1.3, ecart / demiLargeur));
      // Centre au fond, bords en avant : la rangée se creuse comme un écran incurvé.
      const z = -PROFONDEUR * Math.max(0, 1 - e * e) + AVANCEE * Math.min(1, e * e);
      carte.style.transform = `translateZ(${z.toFixed(1)}px) rotateY(${(-e * 38).toFixed(2)}deg)`;
      carte.style.zIndex = String(10 - Math.round(Math.abs(e) * 5));
    });
  };

  if (!reduit && survol) {
    cartes.forEach((carte) => {
      carte.addEventListener('pointerenter', () => {
        if (piste.classList.contains('est-saisie')) return;
        survolee = carte;
        courber();
      });
      carte.addEventListener('pointerleave', () => {
        if (survolee === carte) survolee = null;
        courber();
      });
      carte.addEventListener('focusin', () => {
        survolee = carte;
        courber();
      });
    });
  }
  rangee(d, 'center', reduit ? undefined : courber);
}

/** Rayon : le produit sous le pointeur s'incline vers lui et se soulève. */
function rayon(d: Defilant) {
  rangee(d, 'start');
  if (reduit || !survol) return;
  d.cartes.forEach((carte) => {
    const vignette = carte.querySelector<HTMLElement>('.vignette');
    if (!vignette) return;
    carte.addEventListener('pointermove', (e) => {
      if (d.piste.classList.contains('est-saisie')) return;
      const r = vignette.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      vignette.style.transform = `translateY(-10px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
      vignette.style.boxShadow = `${(-x * 24).toFixed(0)}px 28px 40px -18px rgb(0 0 0 / 0.55)`;
    });
    carte.addEventListener('pointerleave', () => {
      vignette.style.transform = '';
      vignette.style.boxShadow = '';
    });
  });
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

  placer(0, false);
}

// --- Démarrage ---------------------------------------------------------------

const comportements = { courbe, rayon, pile, eventail } as const;

document.querySelectorAll<HTMLElement>('[data-defilant]').forEach((racine) => {
  const d = preparer(racine);
  const nom = racine.dataset.defilant as keyof typeof comportements;
  if (d && nom in comportements) comportements[nom](d);
});
