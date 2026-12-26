import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { brandConfig } from './src/content.ts'

function escapeHtml(value: string): string {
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
    {
      name: 'rooftop-document-title',
      transformIndexHtml(html) {
        return html.replace('<title></title>', `<title>${escapeHtml(brandConfig.brand)}</title>`)
      },
    },
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
})
