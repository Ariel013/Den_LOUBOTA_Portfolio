// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// L'URL de production est fournie par Vercel au build (VERCEL_PROJECT_PRODUCTION_URL).
// En local, une valeur de repli suffit : elle ne sert qu'aux balises canoniques et au plan du site.
const domaine = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = domaine ? `https://${domaine}` : 'http://localhost:4321';

export default defineConfig({
  site,
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-GB' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
