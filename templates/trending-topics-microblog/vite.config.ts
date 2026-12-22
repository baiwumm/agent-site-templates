import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { brand } from './src/content.ts'

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character] ?? character,
  )
}

export default defineConfig({
  // The demo is served from /trending-topics-microblog on the site root,
  // so every asset path must stay relative.
  base: './',
  build: {
    sourcemap: false,
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // The document title and description come from the same content file as the app,
      // so the static HTML is complete before React runs.
      name: 'content-metadata',
      transformIndexHtml(html) {
        return html
          .replace('<title></title>', `<title>${escapeHtml(brand.pageTitle)}</title>`)
          .replace(
            '<meta name="description" content="" />',
            `<meta name="description" content="${escapeHtml(brand.pageDescription)}" />`,
          )
      },
    },
  ],
})
