import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(async () => {
  const { default: tsconfigPaths } = await import('vite-tsconfig-paths');

  return {
    plugins: [react(), tsconfigPaths()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@/app': path.resolve(__dirname, './src/app'),
        '@/components': path.resolve(__dirname, './src/components'),
        '@/core': path.resolve(__dirname, './src/core'),
        '@/services': path.resolve(__dirname, './src/services'),
        '@/ui': path.resolve(__dirname, './src/ui'),
            'next/server': path.resolve(__dirname, './src/desktop-shims/next/server.ts'),
            'next/navigation': path.resolve(__dirname, './src/desktop-shims/next/navigation.ts'),
      },
    },
    base: './',
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
        },
        // Exclude Node.js modules from bundle
        external: ['better-sqlite3'],
      },
    },
    server: {
      port: 5173,
      strictPort: true,
    },
    optimizeDeps: {
      exclude: ['better-sqlite3'],
    },
    // Define global variables
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
    },
  };
});















