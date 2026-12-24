import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative asset paths work both at stormyducks.com and at a github.io project URL.
export default defineConfig({ base: './', plugins: [tailwindcss()] })
