// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://josephakintunde.com',

  // Every page stays static except /favorites, which is rendered on each visit for its comments. The
  // adapter turns that page and src/pages/api/* into Vercel Functions.
  adapter: vercel(),

  // The site is one page now; the old pages' links still land in the right place.
  redirects: {
    '/projects': '/#work',
    '/experience': '/#experience',
    '/contact': '/#contact',
    '/resume': '/resume.pdf',
  },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [sitemap(), react()]
});