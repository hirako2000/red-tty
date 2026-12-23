import { defineConfig } from '@rsbuild/core';
import { pluginVue } from '@rsbuild/plugin-vue';

export default defineConfig({
  plugins: [
    pluginVue(),
  ],
  tools: {
    rspack: {
      module: {
        rules: [
          {
            test: /\.mdx$/,
            type: 'asset/source',
          },
        ],
      },
    },
  },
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
