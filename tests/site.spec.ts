import { expect, test } from "@playwright/test";
import { pages } from "./pages";

for (const path of pages) {
  test(`${path} loads cleanly with complete metadata`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("requestfailed", (request) => problems.push(`failed: ${request.url()}`));
    page.on("request", (request) => {
      if (!request.url().startsWith("http://localhost:4321") && !request.url().startsWith("data:")) problems.push(`third party: ${request.url()}`);
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);

    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeLessThanOrEqual(75);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description!.length).toBeGreaterThan(50);
    expect(description!.length).toBeLessThanOrEqual(170);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://byteadria.github.io${path}`);
    for (const property of ["og:title", "og:description", "og:image", "og:url"]) {
      await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute("content", /.+/);
    }
    for (const block of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(block);

    // Heading levels never skip, and every image has alternative text.
    const levels = await page.locator("h1, h2, h3, h4").evaluateAll((all) => all.map((heading) => Number(heading.tagName[1])));
    levels.forEach((level, index) => index && expect(level - levels[index - 1], `heading ${index}`).toBeLessThanOrEqual(1));
    expect(await page.locator("img:not([alt])").count()).toBe(0);
    expect(problems).toEqual([]);
  });

  test(`${path} fits narrow, tablet and wide screens`, async ({ page }) => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test("every internal link and anchor resolves", async ({ page, request }) => {
  const seen = new Map<string, string>();
  for (const path of pages) {
    await page.goto(path);
    for (const href of await page.locator("a[href]").evaluateAll((all) => all.map((link) => link.getAttribute("href")!))) {
      if (href.startsWith("/") || href.startsWith("#")) seen.set(new URL(href, `http://localhost:4321${path}`).href, path);
    }
  }
  for (const [url, from] of seen) {
    const response = await request.get(url);
    expect(response.status(), `${url} linked from ${from}`).toBe(200);
    const hash = new URL(url).hash.slice(1);
    if (hash) expect(await response.text(), `${url} linked from ${from}`).toContain(`id="${hash}"`);
  }
});

test("anchors of the former single-page site still work", async ({ page }) => {
  await page.goto("/");
  for (const id of ["work", "services", "why-us", "stack", "about", "contact"]) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
});

test("unknown addresses get the 404 page", async ({ page }) => {
  const response = await page.goto("/nothing-here/");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("This page does not exist");
});

test("every case study says what kind of work it is", async ({ page }) => {
  for (const path of pages.filter((path) => /^\/work\/.+/.test(path))) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".kind").first()).toHaveText(/^(Commercial|Personal, open source|Demonstration|Technical assignment)$/);
  }
});

test("content is readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await page.locator("#menu summary").click();
  await page.locator("#menu a", { hasText: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator("#contact-form")).toHaveAttribute("method", "POST");
  await context.close();
});
