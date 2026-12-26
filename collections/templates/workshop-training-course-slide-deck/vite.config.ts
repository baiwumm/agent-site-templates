import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { brand } from './src/content.ts';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character] ?? character;
  });
}

export default defineConfig({
  // Served from /<slug> on the gallery host, so every asset path must stay relative.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'deck-content-metadata',
      transformIndexHtml(html) {
        return html
          .replace('<title></title>', `<title>${escapeHtml(brand.pageTitle)}</title>`)
          .replace(
            '<meta name="description" content="" />',
            `<meta name="description" content="${escapeHtml(brand.pageDescription)}" />`,
          );
      },
    },
  ],
  server: {
    // Match GitHub Pages / gallery previews (Access-Control-Allow-Origin: *) so the
    // built demo also runs inside sandbox="allow-scripts" iframes during local preview.
    cors: { origin: '*' },
  },
  preview: {
    cors: { origin: '*' },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
});
