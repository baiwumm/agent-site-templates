import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { content } from './src/content.ts'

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
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'content-metadata',
      transformIndexHtml(html) {
        return html
          .replace('<title></title>', `<title>${escapeHtml(content.meta.title)}</title>`)
          .replace(
            '<meta name="description" content="" />',
            `<meta name="description" content="${escapeHtml(content.meta.description)}" />`,
          )
      },
    },
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
})
