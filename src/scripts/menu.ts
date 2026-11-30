// En-tête : menu plein écran sur mobile, et en-tête qui s'efface quand on
// descend puis revient quand on remonte.

const entete = document.querySelector<HTMLElement>('[data-entete]');
const bouton = document.querySelector<HTMLButtonElement>('[data-menu-bouton]');
const panneau = document.querySelector<HTMLElement>('[data-menu-panneau]');

if (entete && bouton && panneau) {
  const libelleOuvrir = bouton.dataset.ouvrir ?? 'Menu';
  const libelleFermer = bouton.dataset.fermer ?? 'Fermer';

  const basculer = (ouvert: boolean) => {
    bouton.setAttribute('aria-expanded', String(ouvert));
    bouton.setAttribute('aria-label', ouvert ? libelleFermer : libelleOuvrir);
    panneau.toggleAttribute('data-ouvert', ouvert);
    document.body.style.overflow = ouvert ? 'hidden' : '';
    if (ouvert) window.__lenis?.stop();
    else window.__lenis?.start();
  };

  bouton.addEventListener('click', () => basculer(bouton.getAttribute('aria-expanded') !== 'true'));
  panneau.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) basculer(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bouton.getAttribute('aria-expanded') === 'true') {
      basculer(false);
      bouton.focus();
    }
  });
  window.matchMedia('(min-width: 80rem)').addEventListener('change', (m) => {
    if (m.matches) basculer(false);
  });

  // En-tête escamotable.
  let derniereY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const menuOuvert = bouton.getAttribute('aria-expanded') === 'true';
      entete.toggleAttribute('data-cache', !menuOuvert && y > 400 && y > derniereY);
      entete.toggleAttribute('data-defile', y > 24);
      derniereY = y;
    },
    { passive: true },
  );
  // Un focus clavier dans l'en-tête le fait revenir.
  entete.addEventListener('focusin', () => entete.removeAttribute('data-cache'));
}
