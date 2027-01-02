import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
function compile(file, resolve = require) {
  const js = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  const exports = {};
  new Function("exports", "require", js)(exports, resolve);
  return exports;
}

const ui = compile("src/components/ui/index.tsx");
const arrow = compile("src/components/ui/arrow.tsx");
const patterns = compile("src/components/patterns/index.tsx", id => id === "../ui" ? ui : require(id));
const agency = compile("src/content/agency.ts");
const offers = compile("src/lib/service-offers.ts", id => id === "../content/agency" ? agency : require(id));
const utilityDisclosure = compile("src/components/agency/utility-disclosure.tsx");
const compiledClient = (name) => compile("src/components/home/" + name + ".tsx", id => {
  if (id === "@/components/ui/arrow") return arrow;
  if (id === "../ui") return ui;
  if (id === "../patterns") return patterns;
  if (id === "../agency/utility-disclosure") return utilityDisclosure;
  if (id === "../../content/agency") return agency;
  return require(id);
});
const fakeImage = { default: ({ alt }) => React.createElement("span", { alt }) };
const headerUtilities = compile("src/components/agency/header-utilities.tsx", id => {
  if (id === "../ui") return ui;
  if (id === "./utility-disclosure") return utilityDisclosure;
  if (id === "../home/theme-control") return compiledClient("theme-control");
  if (id === "../../app/workspace/auth-actions") return {};
  return require(id);
});
const shell = compile("src/components/agency/shell.tsx", id => {
  if (id === "@/components/ui/arrow") return arrow;
  if (id === "../ui") return ui;
  if (id === "../patterns") return patterns;
  if (id === "./header-utilities") return headerUtilities;
  if (id === "../../content/agency") return agency;
  return require(id);
});
const projects = compile("src/components/agency/projects.tsx", id => {
  if (id === "next/image") return fakeImage;
  if (id === "../../content/agency") return agency;
  if (id === "@/components/ui/arrow") return arrow;
  if (id === "../ui") return ui;
  return require(id);
});
const appModules = id => {
  if (id === "@/components/ui/arrow") return arrow;
  if (id === "next/image") return fakeImage;
  if (id.endsWith("/ui")) return ui;
  if (id.endsWith("/agency/shell")) return shell;
  if (id.endsWith("/agency/projects")) return projects;
  if (id.endsWith("/agency/selected-work")) return compile("src/components/agency/selected-work.tsx", appModules);
  if (id.endsWith("/agency/workspace-intro")) return compile("src/components/agency/workspace-intro.tsx", appModules);
  if (id.endsWith(".css")) return {};
  if (id.endsWith("/content/agency")) return agency;
  if (id.endsWith("/lib/service-offers")) return offers;
  if (id.includes("/components/home/")) return compiledClient(id.split("/").at(-1));
  return require(id);
};
const home = compile("src/app/page.tsx", appModules);
const servicesPage = compile("src/app/services/page.tsx", appModules);

test("homepage presents the workflow lab, project proof and dedicated service routes", () => {
  const html = renderToStaticMarkup(React.createElement(home.default));
  for (const id of ["main", "approach", "work", "workspace", "contact"]) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /Skip to content/);
  assert.match(html, /alt="Bodrock Web Design"/);
  assert.match(html, /href="\/work\/melanin-circle"/);
  assert.match(html, /href="https:\/\/bodrock-connect\.vercel\.app\/"/);
  assert.match(html, /href="\/contact"/);
  assert.match(html, /href="\/ai-lab"/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/terms"/);
  assert.match(html, /aria-label="Bodrock account"/);
  assert.match(html, /Run sample/);
  assert.match(html, /Simulated AI workflow\. No messages or records are created/);
  assert.match(html, /Workspace concept/);
  assert.match(html, /Open Workspace/);
  assert.match(html, /href="\/workspace"/);
  assert.match(html, /href="\/work\/inuka-africa"/);
  assert.match(html, /href="\/about"/);
  assert.match(html, /href="\/brief"/);
  assert.doesNotMatch(html, /href="#"/);
  for (const image of ["bodrock-symbol.png", "studio-glass.webp", "bodrock-connect-preview.webp", "inuka-africa-preview.webp", "melanin-circle-preview.webp"]) {
    assert.ok(existsSync("public/images/" + image));
  }
});

test("services page presents the approved service catalogue and defaults to quote requests", () => {
  const html = renderToStaticMarkup(React.createElement(servicesPage.default));
  assert.equal(agency.services.length, 10);
  assert.match(html, /Custom quote/);
  assert.match(html, /aria-label="Service packages"/);
  for (const { name } of agency.services) assert.ok(html.includes(name.replaceAll("&", "&amp;")));
});

test("checkout only activates with an approved service, amount, currency and hosted payment URL", () => {
  assert.deepEqual(offers.approvedOffers(undefined, "production"), {});
  assert.deepEqual(offers.approvedOffers("malformed", "production"), {});
  const link = "https://buy.stripe.com/test_example";
  const config = (entry) => JSON.stringify({ "corporate-website": entry, "unlisted-service": entry });
  const result = offers.approvedOffers(config({ amount: 400, currency: "USD", checkoutUrl: link }), "production");
  for (const environment of [undefined, "development", "preview"]) {
    assert.deepEqual(offers.approvedOffers(config({ amount: 400, currency: "USD", checkoutUrl: link }), environment), {});
  }
  assert.deepEqual(Object.keys(result), ["corporate-website"]);
  assert.equal(result["corporate-website"].checkoutUrl, link);
  assert.match(result["corporate-website"].price, /USD\s+400\.00/);
  for (const entry of [
    { amount: 0, currency: "USD", checkoutUrl: link },
    { amount: 400, currency: "XXX", checkoutUrl: "https://paystack.com/" },
    { amount: 400, currency: "USD", checkoutUrl: "https://buy.stripe.com.example.test/fake" },
    { amount: 400, currency: "USD", checkoutUrl: "https://name:secret@buy.stripe.com/test" },
    { amount: 400, currency: "USD", checkoutUrl: "http://buy.stripe.com/test" },
  ]) assert.deepEqual(offers.approvedOffers(config(entry), "production"), {});
});
