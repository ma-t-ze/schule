import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevtools from 'vite-plugin-vue-devtools';
import localGradesPlugin from './dev/localGradesPlugin.js';
import localLessonPlugin from './dev/localLessonPlugin.js';
import localAssessmentPlugin from './dev/localAssessmentPlugin.js';
import localStyleKitPlugin from './dev/localStyleKitPlugin.js';
import localDraftPlugin from './dev/localDraftPlugin.js';
import localLetterBoardPlugin from './dev/localLetterBoardPlugin.js';
import publicHtmlReloadPlugin from './dev/publicHtmlReloadPlugin.js';
import { fileURLToPath } from 'node:url';
import path from 'path'; // Import the 'path' module to work with file paths

export default defineConfig(({ command }) => ({
  base: command === 'build' ? 'https://visualizer.matthiasheckel.com/' : '/',
  plugins: [
    localGradesPlugin(fileURLToPath(new URL('.', import.meta.url))),
    localLessonPlugin(fileURLToPath(new URL('.', import.meta.url))),
    localAssessmentPlugin(fileURLToPath(new URL('.', import.meta.url))),
    localStyleKitPlugin(fileURLToPath(new URL('.', import.meta.url))),
    localDraftPlugin(fileURLToPath(new URL('.', import.meta.url))),
    localLetterBoardPlugin(fileURLToPath(new URL('.', import.meta.url))),
    publicHtmlReloadPlugin(),
    vue(),
    vueDevtools()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src') // Use path.resolve to construct file paths
    }
  },
  server: {
    allowedHosts: 'all',
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/local-noten/**', '**/local-anwesenheit/**', '**/local-bewertungen/**', '**/local-entwuerfe/**', '**/local-praesentationsboard/**'] },
    proxy: {
      '/site-auth/': {
        target: 'https://visualizer.matthiasheckel.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/site-auth/, ''),
        cookieDomainRewrite: '',
        configure(proxy) {
          proxy.on('proxyRes', response => {
            // Only the local dev proxy uses HTTP. Production cookies stay Secure.
            const cookies = response.headers['set-cookie'];
            if (cookies) response.headers['set-cookie'] = cookies.map(cookie => cookie.replace(/;\s*Secure\b/gi, ''));
          });
        },
      },
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
}));
