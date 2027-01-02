import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'

// `vite build --mode webm` makes the "vidus-react/webm" build: the same code on top of
// "vidus-core/webm", which records in WebM and has no ffmpeg.
export default defineConfig(({ mode }) => {
  const webm = mode === 'webm'

  return {
  base: './',
  plugins: [
    react(),
    cssInjectedByJsPlugin(),
  ],

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },

  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.jsx'),
      name: 'VidusReact',
      fileName: (format) => `vidus-react.${webm ? 'webm.' : ''}${format}.js`,
      formats: ['es', 'umd']
    },
    cssCodeSplit: true,
    outDir: 'dist',
    // The second build must keep the files of the first.
    emptyOutDir: !webm,
    sourcemap: true,

    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'vidus-core',
        /^@tensorflow\//,
        'react-router-dom',
        '@mdi/js',
        'emoji-picker-react'
      ],
      output: {
        inlineDynamicImports: true,
        paths: webm ? { 'vidus-core': 'vidus-core/webm' } : {},
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
          'react/jsx-dev-runtime': 'jsxDevRuntime',
          'vidus-core': 'VidusCore',
          'react-router-dom': 'ReactRouterDOM',
          '@mdi/js': 'MdiJs',
          'emoji-picker-react': 'EmojiPickerReact'
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css' || assetInfo.names?.includes('style.css')) {
            return 'style.css'
          }
          return 'assets/[name]-[hash][extname]'
        }
      }
    }
  }

  }
})
