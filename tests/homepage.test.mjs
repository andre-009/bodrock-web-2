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
const patterns = compile("src/components/patterns/index.tsx", id => id === "../ui" ? ui : require(id));
const agency = compile("src/content/agency.ts");
const offers = compile("src/lib/service-offers.ts", id => id === "../content/agency" ? agency : require(id));
const compiledClient = (name) => compile("src/components/home/" + name + ".tsx", id => {
  if (id === "../ui") return ui;
  if (id === "../patterns") return patterns;
  if (id === "../../content/agency") return agency;
  return require(id);
});
const home = compile("src/app/page.tsx", id => {
  if (id === "next/image") return { default: ({ alt }) => React.createElement("span", { "aria-label": alt }) };
  if (id === "../components/ui") return ui;
  if (id === "../components/patterns") return patterns;
  if (id === "../content/agency") return agency;
  if (id === "../lib/service-offers") return offers;
  if (id.startsWith("../components/home/")) return compiledClient(id.split("/").at(-1));
  if (id.endsWith(".css") || id.endsWith(".webp")) return {};
  return require(id);
});

test("homepage exposes useful links, the approved agency work and reference artwork", () => {
  const html = renderToStaticMarkup(React.createElement(home.default));
  for (const id of ["main", "services", "approach", "work", "contact"]) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /Skip to content/);
  assert.match(html, /aria-label="Bodrock Web Design"/);
  assert.match(html, /https:\/\/melanincircle\.com\//);
  assert.match(html, /mailto:hello@bodrockwebdesign\.com/);
  assert.match(html, /href="\/brief"/);
  assert.match(html, /Custom quote/);
  assert.equal(agency.services.length, 6);
  assert.doesNotMatch(html, /href="#"/);
  for (const image of ["bodrock-logo.png", "workflow-loop.webp", "automation-workflow.webp", "glass-steps.webp"]) {
    assert.ok(existsSync("public/images/" + image));
  }
});

test("checkout only activates with an approved service, amount, currency and hosted payment URL", () => {
  assert.deepEqual(offers.approvedOffers(undefined), {});
  assert.deepEqual(offers.approvedOffers("malformed"), {});
  const link = "https://buy.stripe.com/test_example";
  const config = (entry) => JSON.stringify({ "corporate-website": entry, "unlisted-service": entry });
  const result = offers.approvedOffers(config({ amount: 400, currency: "USD", checkoutUrl: link }));
  assert.deepEqual(Object.keys(result), ["corporate-website"]);
  assert.equal(result["corporate-website"].checkoutUrl, link);
  assert.match(result["corporate-website"].price, /USD\s+400\.00/);
  for (const entry of [
    { amount: 0, currency: "USD", checkoutUrl: link },
    { amount: 400, currency: "XXX", checkoutUrl: "https://paystack.com/" },
    { amount: 400, currency: "USD", checkoutUrl: "https://buy.stripe.com.example.test/fake" },
    { amount: 400, currency: "USD", checkoutUrl: "https://name:secret@buy.stripe.com/test" },
    { amount: 400, currency: "USD", checkoutUrl: "http://buy.stripe.com/test" },
  ]) assert.deepEqual(offers.approvedOffers(config(entry)), {});
});
