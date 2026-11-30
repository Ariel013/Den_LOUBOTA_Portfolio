// Visionneuse : ouvre une œuvre en grand dans un <dialog> natif.
// Navigation par boutons, flèches du clavier et glissement au doigt,
// limitée à la série de l'œuvre ouverte (logos, packaging…).

const dialogue = document.querySelector<HTMLDialogElement>('#visionneuse');

if (dialogue) {
  const img = dialogue.querySelector<HTMLImageElement>('[data-v="image"]')!;
  const legende = dialogue.querySelector<HTMLElement>('[data-v="legende"]')!;
  const position = dialogue.querySelector<HTMLElement>('[data-v="position"]')!;
  const precedent = dialogue.querySelector<HTMLButtonElement>('[data-v="precedent"]')!;
  const suivant = dialogue.querySelector<HTMLButtonElement>('[data-v="suivant"]')!;
  const fermer = dialogue.querySelector<HTMLButtonElement>('[data-v="fermer"]')!;
  const formatPosition = dialogue.dataset.formatPosition ?? '{i} / {n}';

  let serie: HTMLElement[] = [];
  let index = 0;

  const afficher = (i: number) => {
    index = (i + serie.length) % serie.length;
    const el = serie[index];
    img.classList.remove('est-chargee');
    img.src = el.dataset.grand ?? '';
    img.width = Number(el.dataset.largeur);
    img.height = Number(el.dataset.hauteur);
    img.alt = el.dataset.alt ?? '';
    legende.textContent = el.dataset.legende ?? '';
    position.textContent = formatPosition.replace('{i}', String(index + 1)).replace('{n}', String(serie.length));
    const seule = serie.length < 2;
    precedent.hidden = seule;
    suivant.hidden = seule;
    // Précharge les voisines pour une navigation sans attente.
    if (!seule) {
      [index - 1, index + 1].forEach((j) => {
        const voisine = serie[(j + serie.length) % serie.length];
        if (voisine.dataset.grand) new Image().src = voisine.dataset.grand;
      });
    }
  };

  img.addEventListener('load', () => img.classList.add('est-chargee'));

  document.addEventListener('click', (e) => {
    const declencheur = (e.target as HTMLElement).closest<HTMLElement>('[data-visionneuse]');
    if (!declencheur) return;
    const groupe = declencheur.dataset.visionneuse;
    serie = Array.from(document.querySelectorAll<HTMLElement>(`[data-visionneuse="${groupe}"]`));
    afficher(serie.indexOf(declencheur));
    dialogue.showModal();
    window.__lenis?.stop();
    fermer.focus();
  });

  precedent.addEventListener('click', () => afficher(index - 1));
  suivant.addEventListener('click', () => afficher(index + 1));
  fermer.addEventListener('click', () => dialogue.close());

  dialogue.addEventListener('close', () => {
    window.__lenis?.start();
    img.removeAttribute('src');
  });

  // Un clic sur le fond (hors image et commandes) ferme.
  dialogue.addEventListener('click', (e) => {
    if (e.target === dialogue || (e.target as HTMLElement).dataset.v === 'scene') dialogue.close();
  });

  dialogue.addEventListener('keydown', (e) => {
    if (serie.length < 2) return;
    if (e.key === 'ArrowLeft') afficher(index - 1);
    if (e.key === 'ArrowRight') afficher(index + 1);
  });

  // Glissement horizontal au doigt.
  let departX: number | null = null;
  dialogue.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') departX = e.clientX;
  });
  dialogue.addEventListener('pointerup', (e) => {
    if (departX === null || serie.length < 2) return;
    const ecart = e.clientX - departX;
    departX = null;
    if (Math.abs(ecart) > 50) afficher(index + (ecart < 0 ? 1 : -1));
  });
}
