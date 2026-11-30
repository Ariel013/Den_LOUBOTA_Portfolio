// Relief 3D des pièces maîtresses : le portrait de l'accueil et l'affiche du
// projet à l'honneur. L'élément [data-relief] pivote vers le pointeur (souris)
// ou bascule doucement au défilement (doigt) ; ses couches [data-profondeur]
// sont décalées en profondeur, et un reflet [data-reflet] suit la lumière.
// Rien ne tourne si le visiteur réduit les animations.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const souris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (!reduit) {
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll<HTMLElement>('[data-relief]').forEach((el) => {
    const amplitude = Number(el.dataset.relief) || 10;
    gsap.set(el, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
    el.querySelectorAll<HTMLElement>('[data-profondeur]').forEach((couche) => {
      gsap.set(couche, { z: Number(couche.dataset.profondeur) || 0 });
    });
    const reflet = el.querySelector<HTMLElement>('[data-reflet]');

    if (souris) {
      const versX = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'expo.out' });
      const versY = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'expo.out' });
      // Zone de suivi : la section entière, pour que le relief réagisse avant le survol.
      const zone = el.closest('section') ?? el;
      zone.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2)));
        const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2)));
        versX(x * amplitude);
        versY(-y * amplitude * 0.8);
        if (reflet) {
          reflet.style.setProperty('--rx', `${50 + x * 40}%`);
          reflet.style.setProperty('--ry', `${50 + y * 40}%`);
          reflet.style.opacity = '1';
        }
      });
      zone.addEventListener('pointerleave', () => {
        versX(0);
        versY(0);
        if (reflet) reflet.style.opacity = '0';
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
