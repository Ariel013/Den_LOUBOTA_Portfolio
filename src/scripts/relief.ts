// Relief 3D, une seule grammaire pour tout le site.
//
// - [data-relief] : les pièces maîtresses (portrait de l'accueil, affiche du
//   projet à l'honneur). Elles pivotent vers le pointeur depuis toute leur
//   section (souris) ou basculent au défilement (doigt) ; leurs couches
//   [data-profondeur] sont décalées en profondeur.
// - [data-carte3d] : toutes les cartes (œuvres, services, encarts, logiciels,
//   étapes). Au survol, la carte s'incline vers le pointeur, se soulève, son
//   ombre glisse à l'opposé et un reflet suit la lumière.
//
// Mêmes perspective, angles, durées et reflet partout. Rien ne tourne si le
// visiteur réduit les animations.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const souris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Grammaire commune. */
export const RELIEF = { perspective: 1000, inclinaison: 9, levee: 28, duree: 0.8, ease: 'expo.out' } as const;

/** Ajoute le reflet de lumière à un élément qui n'en a pas. */
function reflet(el: HTMLElement): HTMLElement {
  const existant = el.querySelector<HTMLElement>(':scope > [data-reflet]');
  if (existant) return existant;
  const span = document.createElement('span');
  span.className = 'reflet';
  span.dataset.reflet = '';
  span.setAttribute('aria-hidden', 'true');
  el.append(span);
  return span;
}

function eclairer(lumiere: HTMLElement, x: number, y: number) {
  lumiere.style.setProperty('--rx', `${50 + x * 40}%`);
  lumiere.style.setProperty('--ry', `${50 + y * 40}%`);
  lumiere.style.opacity = '1';
}

function carte3d(el: HTMLElement) {
  gsap.set(el, { transformPerspective: RELIEF.perspective });
  const lumiere = reflet(el);
  const rY = gsap.quickTo(el, 'rotationY', { duration: RELIEF.duree, ease: RELIEF.ease });
  const rX = gsap.quickTo(el, 'rotationX', { duration: RELIEF.duree, ease: RELIEF.ease });
  const z = gsap.quickTo(el, 'z', { duration: RELIEF.duree, ease: RELIEF.ease });
  el.addEventListener('pointermove', (e) => {
    // Pendant qu'on fait glisser une rangée, la carte reste à plat.
    if (el.closest('.est-saisie')) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    rY(x * 2 * RELIEF.inclinaison);
    rX(-y * 2 * RELIEF.inclinaison * 0.8);
    z(RELIEF.levee);
    el.style.boxShadow = `${(-x * 30).toFixed(0)}px ${(22 - y * 16).toFixed(0)}px 44px -16px rgb(15 15 18 / 0.5)`;
    eclairer(lumiere, x * 2, y * 2);
  });
  el.addEventListener('pointerleave', () => {
    rY(0);
    rX(0);
    z(0);
    el.style.boxShadow = '';
    lumiere.style.opacity = '0';
  });
}

if (!reduit) {
  gsap.registerPlugin(ScrollTrigger);

  // Les cartes d'une pièce maîtresse suivent déjà le relief de celle-ci.
  if (souris) {
    document.querySelectorAll<HTMLElement>('[data-carte3d]').forEach((el) => {
      if (!el.closest('[data-relief]')) carte3d(el);
    });
  }

  document.querySelectorAll<HTMLElement>('[data-relief]').forEach((el) => {
    const amplitude = Number(el.dataset.relief) || 10;
    gsap.set(el, { transformPerspective: RELIEF.perspective, transformStyle: 'preserve-3d' });
    el.querySelectorAll<HTMLElement>('[data-profondeur]').forEach((couche) => {
      gsap.set(couche, { z: Number(couche.dataset.profondeur) || 0 });
    });
    const lumiere = el.querySelector<HTMLElement>('[data-reflet]');

    if (souris) {
      const versX = gsap.quickTo(el, 'rotationY', { duration: RELIEF.duree, ease: RELIEF.ease });
      const versY = gsap.quickTo(el, 'rotationX', { duration: RELIEF.duree, ease: RELIEF.ease });
      // Zone de suivi : la section entière, pour que le relief réagisse avant le survol.
      const zone = el.closest('section') ?? el;
      zone.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2)));
        const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2)));
        versX(x * amplitude);
        versY(-y * amplitude * 0.8);
        if (lumiere) eclairer(lumiere, x, y);
      });
      zone.addEventListener('pointerleave', () => {
        versX(0);
        versY(0);
        if (lumiere) lumiere.style.opacity = '0';
      });
    } else {
      // Au doigt : l'élément bascule en traversant l'écran, comme une carte qu'on incline.
      gsap.fromTo(
        el,
        { rotationX: amplitude * 0.9, rotationY: -amplitude * 0.4 },
        {
          rotationX: -amplitude * 0.6,
          rotationY: amplitude * 0.4,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    }
  });
}
