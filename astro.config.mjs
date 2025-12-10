// import { defineConfig } from "astro/config";
// import tailwind from "@astrojs/tailwind";
// import sitemap from "@astrojs/sitemap";

// export default defineConfig({
//   site: "https://flybitlux.com",
//   output: "static",
//   compressHTML: true,
//   integrations: [tailwind(), sitemap()],
// });


import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://flybitlux.com",
  output: "static",
  compressHTML: true,
  integrations: [tailwind(), sitemap()],
  vite: {
    server: {
      host: true,
      allowedHosts: [
        'unvitally-bisymmetric-monty.ngrok-free.dev', // your ngrok domain
        '.ngrok-free.dev',
        '.ngrok-free.app'
      ]
    }
  }
});
