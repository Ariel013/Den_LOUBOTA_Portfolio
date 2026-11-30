// Univers des logiciels : les astres gravitent autour du globe, reliés par
// des lignes. Positions calculées par src/lib/univers.ts (la même géométrie
// que le rendu sans JavaScript). L'animation ne tourne que si l'univers est à
// l'écran ; elle ralentit et s'arrête sur l'astre survolé.
// Si le visiteur réduit les animations, tout reste immobile.

import { gsap } from 'gsap';
import { ORBITES, position, apparence } from '../lib/univers';

const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll<HTMLElement>('[data-univers]').forEach((univers) => {
  const astres = Array.from(univers.querySelectorAll<HTMLElement>('[data-astre]'));
  const liens = Array.from(univers.querySelectorAll<SVGLineElement>('[data-lien]'));
  const rayons = Array.from(univers.querySelectorAll<SVGLineElement>('[data-rayon]'));
  const globe = univers.querySelector<SVGSVGElement>('[data-globe]');
  const n = astres.length;
  if (!n) return;

  if (reduit) {
    globe?.pauseAnimations();
    return;
  }

  const angles = astres.map((a) => Number(a.dataset.angle));
  const orbites = astres.map((a) => ORBITES[Number(a.dataset.orbite)]);
  const vitesse = { facteur: 1 };
  let allume = -1;

  const dessiner = () => {
    const pos = angles.map((angle, i) => position(orbites[i], angle));
    pos.forEach((p, i) => {
      const { echelle, opacite } = apparence(p.profondeur);
      const astre = astres[i];
      astre.style.left = `${p.x}%`;
      astre.style.top = `${p.y}%`;
      astre.style.setProperty('--echelle', String(i === allume ? 1.12 : echelle));
      astre.style.opacity = String(i === allume ? 1 : opacite);
      // Derrière le globe quand l'astre est au fond de son orbite.
      astre.style.zIndex = String(p.profondeur > 0 || i === allume ? 30 : 5);
      rayons[i]?.setAttribute('x2', p.x.toFixed(2));
      rayons[i]?.setAttribute('y2', p.y.toFixed(2));
      const suivant = pos[(i + 1) % n];
      liens[i]?.setAttribute('x1', p.x.toFixed(2));
      liens[i]?.setAttribute('y1', p.y.toFixed(2));
      liens[i]?.setAttribute('x2', suivant.x.toFixed(2));
      liens[i]?.setAttribute('y2', suivant.y.toFixed(2));
    });
  };

  const avancer = (_temps: number, delta: number) => {
    const dt = Math.min(delta, 50) / 1000;
    angles.forEach((_, i) => (angles[i] += orbites[i].vitesse * dt * vitesse.facteur));
    dessiner();
  };

  // Allumer un astre : il s'arrête, ses lignes prennent l'or.
  const allumer = (i: number) => {
    allume = i;
    astres.forEach((a, j) => a.classList.toggle('est-allume', j === i));
    liens.forEach((l, j) => l.classList.toggle('est-allume', i >= 0 && (j === i || j === (i - 1 + n) % n)));
    rayons.forEach((r, j) => r.classList.toggle('est-allume', j === i));
    gsap.to(vitesse, { facteur: i >= 0 ? 0 : 1, duration: 0.8, ease: 'power2.out' });
    dessiner();
  };
  astres.forEach((astre, i) => {
    // Pas d'arrêt au clavier : les astres ne sont pas des commandes, la liste
    // des logiciels se lit d'un trait par les lecteurs d'écran.
    astre.addEventListener('pointerenter', () => allumer(i));
    astre.addEventListener('pointerleave', () => allumer(-1));
  });

  // Ne tourner que si l'univers est visible.
  let actif = false;
  new IntersectionObserver(([entree]) => {
    if (entree.isIntersecting && !actif) {
      gsap.ticker.add(avancer);
      globe?.unpauseAnimations();
      actif = true;
    } else if (!entree.isIntersecting && actif) {
      gsap.ticker.remove(avancer);
      globe?.pauseAnimations();
      actif = false;
    }
  }).observe(univers);
});
