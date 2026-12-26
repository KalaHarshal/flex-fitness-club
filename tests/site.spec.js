import { test, expect } from "@playwright/test";
test("trial selection, validation and WhatsApp draft", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator(".offers a").last().click();
  await expect(page.locator("[name=plan]")).toHaveValue("Annual");
  await page.locator("form .cta").click();
  await expect(page.locator("#actions")).toBeHidden();
  await page.locator("[name=firstName]").fill("Jay & Sam");
  await page.locator("form .cta").click();
  const url = new URL(await page.locator("#wa").getAttribute("href"));
  expect(url.hostname).toBe("wa.me");
  expect(url.searchParams.get("text")).toContain("Jay & Sam");
  expect(url.searchParams.get("text")).toContain("annual");
  await page.locator(".days button").last().click();
  await expect(page.locator("#sessions a")).toHaveCount(2);
  await page.locator("#sessions a").first().click();
  await expect(page.locator("[name=plan]")).toHaveValue("Free trial");
  await expect(page.locator("#actions")).toBeHidden();
  await expect(page.locator("[name=session]")).toHaveValue(/Sun · 08:00/);
  expect(errors).toEqual([]);
});
test("reduced motion, menu, zones and layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#weight")).toBeHidden();
  if (await page.locator("#menu").isVisible()) {
    await page.locator("#menu").click();
    await page.keyboard.press("Escape");
    await expect(page.locator("nav")).toBeHidden();
  }
  await page.locator("#list button").last().click();
  await expect(page.locator("#match")).toContainText("Group conditioning");
  await page.locator(".zonebar button").last().click();
  await expect(page.locator("#zone")).toHaveText("CLASSES");
  await expect(page.locator("video[src]")).toHaveCount(0);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});
test("scroll scrubs the model in both directions", async ({ page }) => {
  await page.goto("/");
  const transform = () =>
    page.locator("#weight").evaluate((el) => el.style.transform);
  await expect(page.locator("#weight canvas")).toHaveCount(1);
  const start = await transform();
  await page.evaluate(() => window.scrollTo(0, 260));
  await expect.poll(transform).not.toBe(start);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(transform).toBe(start);
});
test("training media loads on demand and the comparison works", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("video[src]")).toHaveCount(0);
  await page.evaluate(() => document.getElementById("zones").scrollIntoView());
  await page.locator(".zonebar button").last().click();
  await expect(page.locator("#zone")).toHaveText("CLASSES");
  await expect(page.locator("video.on")).toHaveAttribute("src", "media/3.mp4");
  await expect
    .poll(() => page.locator("video.on").evaluate((v) => v.readyState))
    .toBeGreaterThan(1);
  await page.locator(".compare input").press("ArrowRight");
  await expect(page.locator(".compare")).toHaveCSS("--split", "51%");
});
