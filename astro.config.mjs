// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Change `base` (e.g. to '/Math') when hosting under a sub-path such as GitHub Pages.
  base: '/',
  trailingSlash: 'always',
  integrations: [mdx(), react()],
  markdown: {
    // $inline$ and $$block$$ math, rendered to HTML at build time (no JavaScript needed).
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    // Code highlighting with separate light and dark colours (switched in global.css).
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light',
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
