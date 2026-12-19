import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Custom Single-File Standalone Builder Plugin
 * - Dev mode (`vite`): runs normally with zero overhead.
 * - Build mode (`vite build`):
 *   1. Inlines all 6 approved visual reference JPGs as base64 data URIs.
 *   2. Inlines all compiled CSS and the complete IIFE JS bundle (React + Three.js + all levels)
 *      directly inside a single self-contained `dist/index.html` (plus a mirrored copy at
 *      `standalone/index.html` for direct download).
 *   3. Emits ZERO separate JS, CSS, or image files so `index.html` runs directly via Chrome
 *      (`file://`) and can be uploaded straight to itch.io HTML5.
 */
function standaloneSingleFilePlugin(): Plugin {
  const publicDir = path.resolve(__dirname, 'public');
  let isBuild = false;

  return {
    name: 'standalone-single-file',
    enforce: 'post',
    configResolved(resolvedConfig) {
      isBuild = resolvedConfig.command === 'build';
    },
    transform(code, id) {
      if (!isBuild) return null;
      if (!code.includes('./assets/aistudio/')) return null;

      let changed = false;
      const replaced = code.replace(
        /(['"`])\.\/assets\/aistudio\/([^'"`]+\.(?:jpg|jpeg|png|webp))\1/gi,
        (fullMatch, quote: string, filename: string) => {
          const filePath = path.join(publicDir, 'assets', 'aistudio', filename);
          if (!fs.existsSync(filePath)) return fullMatch;
          const ext = path.extname(filename).toLowerCase();
          const mime =
            ext === '.png'
              ? 'image/png'
              : ext === '.webp'
                ? 'image/webp'
                : 'image/jpeg';
          const b64 = fs.readFileSync(filePath).toString('base64');
          changed = true;
          return `${quote}data:${mime};base64,${b64}${quote}`;
        },
      );

      if (!changed) return null;
      return { code: replaced, map: null };
    },
    generateBundle(_options, bundle) {
      if (!isBuild) return;

      const htmlKey = Object.keys(bundle).find((k) => k.endsWith('.html'));
      if (!htmlKey) return;
      const htmlAsset = bundle[htmlKey];
      if (htmlAsset.type !== 'asset') return;

      let html =
        typeof htmlAsset.source === 'string'
          ? htmlAsset.source
          : Buffer.from(htmlAsset.source).toString('utf8');

      // Collect and inline all CSS assets
      const cssContents: string[] = [];
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && fileName.endsWith('.css')) {
          const cssText =
            typeof item.source === 'string'
              ? item.source
              : Buffer.from(item.source).toString('utf8');
          cssContents.push(cssText);
          delete bundle[fileName];
        }
      }

      // Collect and inline the single JS entry chunk
      const jsContents: string[] = [];
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && fileName.endsWith('.js')) {
          jsContents.push(item.code);
          delete bundle[fileName];
        }
      }

      // Strip only Vite's local bundled stylesheet/modulepreload links & external script tags (keep Google Fonts)
      html = html.replace(
        /<link\b[^>]*href=["'](?:\.?\/)?assets\/[^"']+["'][^>]*>\s*/gi,
        '',
      );
      html = html.replace(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*><\/script>\s*/gi, '');

      // Inject inlined CSS before </head>
      if (cssContents.length > 0) {
        const safeCss = cssContents.join('\n').replace(/<\/style/gi, '<\\/style');
        html = html.replace(/<\/head>/i, () => `    <style>\n${safeCss}\n    </style>\n  </head>`);
      }

      // Inject inlined classic IIFE JS before </body> (works on file:// in Chrome & itch.io)
      if (jsContents.length > 0) {
        const safeJs = jsContents.join('\n').replace(/<\/script/gi, '<\\/script');
        html = html.replace(/<\/body>/i, () => `    <script>\n${safeJs}\n    </script>\n  </body>`);
      }

      htmlAsset.source = html;
    },
    closeBundle() {
      if (!isBuild) return;
      const distHtml = path.resolve(__dirname, 'dist', 'index.html');
      if (!fs.existsSync(distHtml)) return;
      const standaloneDir = path.resolve(__dirname, 'standalone');
      fs.mkdirSync(standaloneDir, { recursive: true });
      fs.copyFileSync(distHtml, path.join(standaloneDir, 'index.html'));
      fs.mkdirSync(publicDir, { recursive: true });
      fs.copyFileSync(distHtml, path.join(publicDir, 'the-last-room-standalone.html'));
      const androidAssetsDir = path.resolve(__dirname, 'app', 'src', 'main', 'assets');
      fs.mkdirSync(androidAssetsDir, { recursive: true });
      fs.copyFileSync(distHtml, path.join(androidAssetsDir, 'index.html'));
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  return {
    base: './',
    plugins: [react(), tailwindcss(), standaloneSingleFilePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      target: 'es2020',
      copyPublicDir: false,
      cssCodeSplit: false,
      modulePreload: false,
      assetsInlineLimit: 100_000_000,
      chunkSizeWarningLimit: 5000,
      rollupOptions: isBuild
        ? {
            output: {
              format: 'iife',
              inlineDynamicImports: true,
              name: 'TheLastRoomApp',
            },
          }
        : undefined,
    },
  };
});
