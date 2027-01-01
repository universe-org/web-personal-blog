// astro.config.mjs
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://www.devopsuniverse.cloud",
  base: "/", // custom domain (public/CNAME); do not change
  output: "static",
  integrations: [],
  redirects: {
    // Pages removed in the redesign; old links land somewhere useful.
    "/en/resume": "/en/contact/",
    "/es/resume": "/es/contact/",
    "/en/portfolio": "/en/labs/",
    "/es/portfolio": "/es/labs/",
    "/blog/devsecops-github-actions": "/es/blog/",
  },
  markdown: {
    // Colors come from CSS variables so code follows the site's theme toggle.
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: false,
    },
  },
});
