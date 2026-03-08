import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env': {},
    'globalThis.IS_GUTENBERG_PLUGIN': false,
    'globalThis.IS_WORDPRESS_CORE': false,
  },
  resolve: {
    alias: {
      'lodash': 'lodash-es',
      'path': 'path-browserify',
    },
  },
  optimizeDeps: {
    include: [
      '@wordpress/blocks',
      '@wordpress/block-library',
      '@wordpress/data',
      '@wordpress/element',
      '@wordpress/i18n',
      '@wordpress/hooks',
      '@wordpress/dom',
    ],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
})
