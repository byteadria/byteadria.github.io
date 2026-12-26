import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const work = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/work" }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences, shown in lists and used as the meta description. */
    summary: z.string().max(230),
    kind: z.enum(["demo", "open-source", "assignment", "commercial"]),
    period: z.string(),
    role: z.string(),
    stack: z.array(z.string()),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    /** Key of a figure in src/components/CaseFigure.astro */
    figure: z.enum(["framebuffer", "index-result", "resort-map", "length-result", "migration-stages", "outage-result", "event-lanes"]).optional(),
    order: z.number(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(230),
    date: z.date(),
    /** What the article is based on: shown at the top so readers can judge it. */
    basis: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing };
