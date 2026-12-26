import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://byteadria.github.io",
  trailingSlash: "always",
  integrations: [sitemap()],
  // Plain code. Colors would need their own contrast check for every theme.
  markdown: { syntaxHighlight: false },
});
