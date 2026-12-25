import { expect, test, type Page } from "@playwright/test";

// The real form service is never called: every test intercepts it.
const endpoint = "https://api.web3forms.com/submit";

async function fill(page: Page) {
  await page.getByLabel("Name").fill("Test Person");
  await page.getByLabel("Email", { exact: true }).fill("person@example.com");
  await page.getByLabel("What is it about?").selectOption("An integration");
  await page.getByLabel("Message").fill("Two systems disagree.");
}

test.beforeEach(async ({ page }) => {
  await page.route("https://api.web3forms.com/**", (route) => route.abort());
  await page.goto("/contact/");
});

test("empty and malformed fields are explained next to the field", async ({ page }) => {
  const send = page.getByRole("button", { name: "Send message" });
  await send.click();
  await expect(page.locator("#name-error")).toHaveText("Enter your name.");
  await expect(page.locator("#name")).toBeFocused();
  await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");

  await fill(page);
  await page.locator("#email").fill("person@");
  await send.click();
  await expect(page.locator("#email-error")).toContainText("looks incomplete");
  await expect(page.locator("#email")).toBeFocused();
  await page.locator("#email").fill("person@example.com");
  await expect(page.locator("#email-error")).toBeEmpty();
});

test("a valid message is sent once and confirmed", async ({ page }) => {
  const bodies: Record<string, string>[] = [];
  await page.route(endpoint, async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ json: { success: true } });
  });
  await fill(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#form-status")).toHaveText("Message sent. I will reply by email.");
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({ name: "Test Person", email: "person@example.com", topic: "An integration", message: "Two systems disagree." });
  expect(bodies[0].access_key).toBeTruthy();
  expect(bodies[0].botcheck).toBeUndefined();
  await expect(page.locator("#message")).toHaveValue("");
});

for (const [name, respond] of [
  ["the service refuses the message", { status: 400, json: { success: false } }],
  ["the service returns something unreadable", { status: 502, body: "Bad gateway" }],
  ["the network fails", null],
] as const) {
  test(`the text is kept and an email address offered when ${name}`, async ({ page }) => {
    await page.route(endpoint, (route) => (respond ? route.fulfill(respond) : route.abort()));
    await fill(page);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("#form-status")).toContainText("was not sent");
    await expect(page.locator("#form-status")).toContainText("hello.gitbyte@gmail.com");
    await expect(page.locator("#message")).toHaveValue("Two systems disagree.");
    await expect(page.getByRole("button", { name: "Send message" })).toBeEnabled();
  });
}
