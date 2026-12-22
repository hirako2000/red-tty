import { defineConfig } from '@rsbuild/core';
import { pluginVue } from '@rsbuild/plugin-vue';

export default defineConfig({
  plugins: [pluginVue()],
  source: {
    entry: {
      index: './src/main.js',
    },
  },
  html: {
    title: 'Red TTY — Offensive Security playground in the browser',
  },
  resolve: {
    alias: {
      '@': './src',
    },
  },
});
