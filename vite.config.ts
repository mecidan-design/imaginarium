import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base './' ensures the app works at https://mecidesign.com/imaginarium (and http://mecidesign.com/imaginarium),
// and on GitHub Pages or local previews. Card artwork is bundled from lightweight
// WebP assets in src/assets/cards/ (publicDir disabled to avoid copying 465MB raw PNGs).
export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react()],
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
  },
})
