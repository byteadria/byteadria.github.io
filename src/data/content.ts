import { getCollection } from "astro:content";

/** Case studies in display order. */
export async function getWork() {
  const all = await getCollection("work");
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getWriting() {
  const all = await getCollection("writing", ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
