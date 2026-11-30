// Animations du portfolio : défilement doux (Lenis) et apparitions (GSAP).
//
// Principe : le contenu est lisible sans JavaScript. Le script inline du
// <head> pose la classe .anime (qui masque les éléments [data-revele]) ; ce
// module les révèle. S'il ne se charge pas, le filet du <head> retire .anime.
// Si le visiteur demande à réduire les animations, rien de tout cela ne tourne.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

declare global {
  interface Window {
    __animationsPretes?: boolean;
    __lenis?: Lenis;
  }
}

const racine = document.documentElement;
const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduit) {
  racine.classList.remove('anime');
} else {
  window.__animationsPretes = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out', duration: 1.1 });

  // --- Défilement doux ------------------------------------------------------
  const lenis = new Lenis({ autoRaf: false, anchors: { offset: -72 }, lerp: 0.11 });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((temps) => lenis.raf(temps * 1000));
  gsap.ticker.lagSmoothing(0);

  // --- Accueil : chorégraphie d'ouverture ------------------------------------
  const intro = gsap.timeline({ delay: 0.1 });
  intro
    .fromTo('[data-hero="marque"]', { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.8 })
    .fromTo('[data-hero="pastille"]', { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.9, transformOrigin: 'left center' }, '<0.1')
    .fromTo('[data-hero="ligne"]', { autoAlpha: 1, yPercent: 105 }, { yPercent: 0, stagger: 0.12 }, '<0.25')
    .fromTo('[data-hero="point"]', { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(3)' }, '-=0.6')
    .fromTo('[data-hero="portrait"]', { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0% round 1.75rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 1.75rem)', duration: 1.4, clearProps: 'clipPath' }, 0.35)
    .fromTo('[data-hero="aplat"]', { autoAlpha: 0, x: 40, y: 40 }, { autoAlpha: 1, x: 0, y: 0, duration: 1.2 }, 0.7)
    .fromTo('[data-hero="suite"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.08 }, 0.9);

  // --- Grands titres : les lettres basculent une à une hors de leur fente ---
  // Chaque ligne est découpée en mots puis en lettres. Le texte reste lu d'un
  // seul tenant par les lecteurs d'écran (copie masquée), les lettres sont
  // décoratives. Ensuite, au défilement, les deux lignes glissent en sens
  // contraire, comme deux bandes d'affiche.
  const decouper = (ligne: HTMLElement) => {
    const texte = ligne.textContent ?? '';
    const lu = document.createElement('span');
    lu.className = 'sr-only';
    lu.textContent = texte;
    const vu = document.createElement('span');
    vu.setAttribute('aria-hidden', 'true');
    texte.split(/(\s+)/).forEach((morceau) => {
      if (/^\s+$/.test(morceau)) {
        vu.append(document.createTextNode(' '));
        return;
      }
      if (!morceau) return;
      const mot = document.createElement('span');
      mot.className = 'mot';
      for (const caractere of morceau) {
        const lettre = document.createElement('span');
        lettre.className = 'lettre';
        lettre.textContent = caractere;
        mot.append(lettre);
      }
      vu.append(mot);
    });
    ligne.replaceChildren(lu, vu);
    return Array.from(vu.querySelectorAll<HTMLElement>('.lettre'));
  };

  gsap.utils.toArray<HTMLElement>('[data-revele="titre"]').forEach((titre) => {
    gsap.set(titre, { autoAlpha: 1 });
    const lignes = Array.from(titre.querySelectorAll<HTMLElement>('[data-ligne]'));
    const lettres = lignes.flatMap(decouper);
    gsap.set(lignes, { transformPerspective: 600 });
    gsap.fromTo(
      lettres,
      { yPercent: 110, rotationX: -80, autoAlpha: 0, transformOrigin: '50% 100%' },
      {
        yPercent: 0,
        rotationX: 0,
        autoAlpha: 1,
        duration: 1,
        stagger: 0.028,
        scrollTrigger: { trigger: titre, start: 'top 88%' },
      },
    );
    // Glissement proportionné à l'écran : sur mobile, la marge latérale est étroite.
    const glisse = Math.min(28, window.innerWidth * 0.03);
    lignes.forEach((ligne, i) => {
      const fente = ligne.closest<HTMLElement>('.fente') ?? ligne;
      const sens = i % 2 === 0 ? 1 : -1;
      gsap.fromTo(
        fente,
        { x: sens * glisse },
        { x: -sens * glisse, ease: 'none', scrollTrigger: { trigger: titre, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });
  });

  // --- Blocs : montée douce, par lots ---------------------------------------
  ScrollTrigger.batch('[data-revele="bloc"]', {
    start: 'top 90%',
    once: true,
    onEnter: (lot) =>
      gsap.fromTo(lot, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, stagger: 0.09, overwrite: true }),
  });

  // --- Cartes et œuvres : elles se lèvent depuis la profondeur ---------------
  // Même entrée 3D pour toutes les cartes du site (voir aussi relief.ts).
  const leverCartes = (lot: Element[]) =>
    gsap.fromTo(
      lot,
      { autoAlpha: 0, rotationX: 24, z: -120, y: 50, transformPerspective: 1000, transformOrigin: '50% 100%' },
      { autoAlpha: 1, rotationX: 0, z: 0, y: 0, duration: 1.2, stagger: 0.08, overwrite: true },
    );
  ScrollTrigger.batch('[data-revele="carte"], [data-revele="oeuvre"]', { start: 'top 92%', once: true, onEnter: leverCartes });

  // --- Compteurs -------------------------------------------------------------
  gsap.utils.toArray<HTMLElement>('[data-compteur]').forEach((el) => {
    const cible = Number(el.dataset.compteur);
    const valeur = { n: 0 };
    el.textContent = '0';
    gsap.to(valeur, {
      n: cible,
      duration: 1.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(valeur.n));
      },
    });
  });

  // --- Tracés (ligne du processus) --------------------------------------------
  gsap.utils.toArray<HTMLElement>('[data-trace]').forEach((trait) => {
    gsap.fromTo(
      trait,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        transformOrigin: 'left center',
        scrollTrigger: { trigger: trait, start: 'top 85%', end: 'top 45%', scrub: true },
      },
    );
  });

  // --- Parallaxe légère --------------------------------------------------------
  gsap.utils.toArray<HTMLElement>('[data-parallaxe]').forEach((el) => {
    const amplitude = Number(el.dataset.parallaxe) || 60;
    gsap.fromTo(
      el,
      { y: -amplitude / 2 },
      {
        y: amplitude / 2,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Les images chargées tard changent la hauteur de la page.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
