import { expect, test } from "@playwright/test";
import { pages } from "./pages";

test.describe("navigation", () => {
  test("marks the current section", async ({ page }) => {
    await page.goto("/work/chip8-emulator/");
    await expect(page.locator('nav[aria-label="Main navigation"] [aria-current="page"]')).toHaveText("Work");
  });

  test("the skip link moves focus to the content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("the small-screen menu opens, closes with Escape and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");
    const menu = page.locator("#menu");
    await menu.locator("summary").click();
    await expect(menu).toHaveAttribute("open", "");
    await page.keyboard.press("Escape");
    await expect(menu).not.toHaveAttribute("open", "");
    await menu.locator("summary").click();
    await menu.getByRole("link", { name: "Databases" }).click();
    await expect(page.locator("h1")).toHaveText("Slow queries and tables that no longer fit");
  });

  test("the header stays on one row on phones", async ({ page }) => {
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      expect((await page.locator("body > header").boundingBox())!.height, `at ${width}px`).toBeLessThan(80);
    }
  });
});

// Checks real computed colors against WCAG AA.
for (const path of pages) {
  test(`text contrast on ${path} meets AA`, async ({ page }) => {
    await page.goto(path);
    const failures = await page.evaluate(() => {
      const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const rgba = (color: string) => {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        return [...canvas.getImageData(0, 0, 1, 1).data];
      };
      const luminance = (color: number[]) => {
        const [r, g, b] = color.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const background = (start: Element) => {
        const layers: number[][] = [];
        for (let el: Element | null = start; el; el = el.parentElement) {
          const color = rgba(getComputedStyle(el).backgroundColor);
          if (color[3]) layers.push(color);
          if (color[3] === 255) break;
        }
        return layers.reverse().reduce((base, layer) => base.map((value, i) => value + (layer[i] - value) * (layer[3] / 255)), [255, 255, 255]);
      };
      const found = new Set<string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const el = walker.currentNode.parentElement!;
        if (!walker.currentNode.textContent!.trim() || !el.checkVisibility({ checkVisibilityCSS: true }) || el.closest("script, style, .sr-only, option")) continue;
        const style = getComputedStyle(el);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        const pair = [luminance(rgba(style.color).slice(0, 3)), luminance(background(el))].sort((a, b) => b - a);
        const ratio = (pair[0] + 0.05) / (pair[1] + 0.05);
        if (ratio < (large ? 3 : 4.5)) found.add(`${ratio.toFixed(2)} ${el.textContent!.trim().slice(0, 40)}`);
      }
      return [...found];
    });
    expect(failures).toEqual([]);
  });
}
