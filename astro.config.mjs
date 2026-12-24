import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://futurocientifico.es',
  trailingSlash: 'never',
  output: 'static',
  server: { host: '127.0.0.1' },
});
