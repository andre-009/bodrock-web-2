import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const base = process.env.BODROCK_BROWSER_URL || "http://127.0.0.1:4196";
const output = process.env.BODROCK_BROWSER_OUTPUT || "test-results/phase-one";
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const source = process.env.BODROCK_BROWSER_URL ? null : spawn(process.execPath, [
  require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "4196",
], { stdio: "inherit" });
const results = [];

await mkdir(output, { recursive: true });

async function waitForBuild() {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (source?.exitCode != null) throw new Error("The Next.js preview exited.");
    const response = await fetch(base).catch(() => null);
    if (response?.ok && (await response.text()).includes("Simulated AI workflow")) return;
    await delay(250);
  }
  throw new Error("Phase 1 production preview did not respond.");
}

async function exerciseLab(page) {
  const lab = page.locator("#approach");
  const choose = lab.getByRole("combobox", { name: "Sample enquiry" });
  await choose.selectOption("support");
  assert.match(await lab.getByRole("status").innerText(), /storefront/i);
  await choose.focus();
  await page.keyboard.press("Tab");
  const action = lab.getByRole("button", { name: "Run sample" });
  assert.equal(await action.evaluate(button => button === document.activeElement), true);
  await page.keyboard.press("Enter");
  const approve = lab.getByRole("button", { name: "Approve sample handoff" });
  await approve.waitFor();
  assert.equal(await approve.evaluate(button => button === document.activeElement), true);
  assert.match(await lab.getByRole("status").innerText(), /Storefront support/);
  await page.keyboard.press("Space");
  const reset = lab.getByRole("button", { name: "Reset sample" });
  assert.equal(await reset.evaluate(button => button === document.activeElement), true);
  assert.match(await lab.getByRole("status").innerText(), /Sample handoff staged/);
  await page.keyboard.press("Enter");
  assert.equal(await action.evaluate(button => button === document.activeElement), true);
  await choose.selectOption("enquiry");
}

async function exerciseRoutes(page) {
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const menu = nav.getByRole("button", { name: "Menu", exact: true });
  const mobile = await menu.isVisible();
  if (mobile) {
    await menu.click();
    const close = nav.getByRole("button", { name: "Close menu" });
    assert.equal(await close.getAttribute("aria-expanded"), "true");
    await nav.getByRole("link", { name: "Work" }).focus();
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.equal(await menu.evaluate(button => button === document.activeElement), true);
  }
  const routes = [
    ["/services", /find the right\s+starting point/i],
    ["/work", /in use\.\s+out in the world/i],
    ["/about", /about bodrock/i],
    ["/ai-lab", /ai lab/i],
    ["/contact", /contact bodrock/i],
    ["/privacy", /privacy/i],
    ["/terms", /terms of use/i],
    ["/support", /help and support/i],
    ["/work/bodrock-connect", /bodrock connect/i],
    ["/work/inuka-africa", /inuka africa/i],
    ["/work/melanin-circle", /melanin circle/i],
  ];
  for (const [path, title] of routes) {
    assert.equal(await page.locator(`a[href="${path}"]`).count() > 0, true);
    const response = await page.goto(base + path);
    assert.equal(response.status(), 200);
    assert.match(await page.getByRole("heading", { level: 1 }).innerText(), title);
    await page.goto(base);
  }
  const detailRoutes = [
    "/work/hitbay-apparels", "/services/corporate-website", "/services/ecommerce-development",
    "/services/automation-sprint", "/services/mobile-app", "/services/website-audit",
    "/services/seo-optimization", "/services/custom-software", "/services/digital-products",
    "/services/systems-integration", "/services/technical-support",
  ];
  for (const path of detailRoutes) {
    assert.equal((await page.goto(base + path)).status(), 200, path);
    await page.getByRole("heading", {level:1}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`No overflow on ${path}`);
  }
  await page.goto(base);
  await page.getByRole("link", { name: "Explore our work", exact: true }).click();
  await page.waitForURL("**/work");
  await page.goto(base);
  await page.getByRole("link", { name: "Open Workspace", exact: true }).click();
  await page.waitForURL("**/workspace/login");
  await page.getByRole("heading", { name: "Sign in to Workspace", exact: true }).waitFor();
  await page.goto(base);
  const locale = page.locator("summary[aria-label='Language and region']");
  await locale.focus();
  await page.keyboard.press("Enter");
  await page.getByText("English", { exact:true }).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await locale.evaluate(summary => summary.parentElement.open), false);
  await page.locator("summary[aria-label='Bodrock account']").click();
  await page.getByRole("link", { name:"Create an account", exact:true }).click();
  await page.getByRole("heading", { name:"Create a Bodrock account" }).waitFor();
  await page.getByRole("link", { name:"Already have a code?" }).click();
  await page.getByRole("heading", { name:"Verify your email" }).waitFor();
  await page.goto(base);
  await page.locator(".studio-hero").getByRole("link", { name: "Start a project" }).click();
  await page.getByRole("link", { name: "Open email draft" }).waitFor({ state: "hidden" });
  const submit = page.getByRole("button", { name: "Prepare email brief" });
  await submit.click();
  assert.equal(await page.locator("form").evaluate(form => form.checkValidity()), false);
  await page.getByLabel("Your name").fill("Preview tester");
  await page.getByLabel("Email", {exact:true}).fill("tester@example.com");
  await page.getByLabel("Tell us about your project").fill("A sample project enquiry.");
  await submit.click();
  assert.match(await page.getByRole("link", { name: "Open email draft" }).getAttribute("href"), /^mailto:hello@bodrockwebdesign\.com\?subject=/);
}

try {
  await waitForBuild();
  const browser = await chromium.launch({
    executablePath: process.env.BODROCK_CHROMIUM_PATH || undefined,
  });
  try {
    for (const theme of ["light", "dark"]) for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      const context = await browser.newContext({
        viewport: { width, height:900 }, colorScheme: theme, reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.addInitScript(() => {
          window.phaseOneVitals = { lcp: 0, cls: 0 };
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) window.phaseOneVitals.lcp = entry.startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.phaseOneVitals.cls += entry.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
        });
        assert.equal((await page.goto(base, { waitUntil: "networkidle" })).status(), 200);
        assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images, image => {
            image.loading = "eager";
            return image.decode();
          }));
        });
        const perf = await page.evaluate(() => ({
          ...window.phaseOneVitals,
          encodedJsBytes: performance.getEntriesByType("resource").filter(resource => resource.name.endsWith(".js"))
            .reduce((total, resource) => total + resource.encodedBodySize, 0),
        }));
        await page.screenshot({ path: `${output}/${theme}-${width}.png`, fullPage: true, animations: "disabled" });
        await page.evaluate(axe);
        const issues = await page.evaluate(async () => (await window.axe.run({
          runOnly: {type:"tag", values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]},
        })).violations.map(({id,nodes}) => ({id, targets:nodes.map(node => node.target)})));
        const footer = page.getByRole("contentinfo");
        assert.equal(await footer.locator("img").count(), 0);
        assert.equal(await footer.getByRole("navigation", { name: "Explore Bodrock" }).getByRole("link").count(), 4);
        assert.equal(await footer.getByRole("navigation", { name: "Connect with Bodrock" }).getByRole("link").count(), 4);
        const backTop = footer.getByRole("link", { name: "Back to top" });
        await backTop.focus();
        await page.keyboard.press("Enter");
        assert.equal(new URL(page.url()).hash, "#top");
        await exerciseLab(page);
        if (width === 390 && theme === "light") await exerciseRoutes(page);
        if (width === 1440 && theme === "dark") {
          await page.locator("summary[aria-label='Appearance']").click();
          await page.getByRole("radio", { name:"Light" }).check();
          await page.reload();
          assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
          await page.locator("summary[aria-label='Appearance']").click();
          await page.getByRole("radio", { name:"System" }).check();
          await page.emulateMedia({colorScheme:"dark"});
          await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
          await page.emulateMedia({colorScheme:"light"});
          await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
        }
        assert.deepEqual(errors, []);
        results.push({theme,width,issues,...perf});
        console.log(theme, width, JSON.stringify({issues,...perf}));
      } finally {
        await context.close();
      }
    }
    assert.equal(results.filter(result => result.issues.length).length, 0, "axe violations found");
  } finally {
    await browser.close();
  }
} finally {
  await writeFile(`${output}/results.json`, JSON.stringify(results,null,2) + "\n");
  source?.kill();
}
