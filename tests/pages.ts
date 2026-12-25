import { readdirSync } from "node:fs";

const slugs = (folder: string) =>
  readdirSync(new URL(`../src/content/${folder}/`, import.meta.url)).map((file) => `/${folder}/${file.replace(/\.md$/, "")}/`);

export const pages = [
  "/", "/legacy-php/", "/integrations/", "/databases/", "/work/", "/workshop/", "/writing/", "/about/", "/contact/",
  ...slugs("work"), ...slugs("writing"),
];
