import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

await mkdir(".wrangler", { recursive: true });
const scratch = await mkdtemp(".wrangler/smoke-");
const configPath = `${scratch}/wrangler.json`;
const checks = [
  ["/", 200, /Make the complex work beautifully/],
  ["/workspace/login", 200, /Sign in to Workspace/],
  ["/workspace/register", 200, /Create a Bodrock account/],
  ["/workspace/verify", 200, /Verify your email/],
  ["/workspace/account/status", 200, /"signedIn":false/],
  ["/workspace/account", 307],
  ["/workspace/admin", 307],
  ["/workspace/client", 307],
  ["/workspace/documents/00000000-0000-4000-8000-000000000000", 307],
  ["/images/bodrock-symbol.png", 200],
];

async function smoke(main, routes, port) {
  await writeFile(configPath, JSON.stringify({
    name: "bodrock-staging-local-smoke",
    main: `../../${main}`,
    compatibility_date: "2026-12-31",
    compatibility_flags: ["nodejs_compat"],
    workers_dev: false,
    preview_urls: false,
    assets: { directory: "../../.open-next/assets", binding: "ASSETS", html_handling: "none", run_worker_first: true },
    vars: {
      SITE_ENV: "staging",
      ALLOW_INDEXING: "false",
      WORKSPACE_SUPABASE_URL: "http://127.0.0.1:1",
      WORKSPACE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_only",
      WORKSPACE_SITE_URL: `http://127.0.0.1:${port}`,
    },
  }));
  const origin = `http://127.0.0.1:${port}`;
  const command = spawn(process.execPath, [
    "node_modules/wrangler/bin/wrangler.js", "dev", "--config", configPath,
    "--local", "--ip", "127.0.0.1", "--port", String(port),
  ], { stdio: "inherit", env: { ...process.env, WRANGLER_SEND_METRICS: "false" } });

  try {
    let ready = false;
    for (let attempt = 0; attempt < 45 && command.exitCode === null; attempt++) {
      const response = await fetch(origin + "/?smoke=" + randomUUID(), {
        signal: AbortSignal.timeout(2000), redirect: "manual",
      }).catch(() => null);
      await response?.body?.cancel();
      if (response && response.status < 500) {
        ready = true;
        break;
      }
      await wait(500);
    }
    assert.ok(ready, "The local Workers runtime didn't start");
    for (const [path, status, text] of routes) {
      const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(8000) });
      assert.equal(response.status, status, path);
      if (text) assert.match(await response.text(), text);
      else await response.body?.cancel();
      if (status === 307) assert.equal(new URL(response.headers.get("location"), origin).pathname, "/workspace/login");
    }
  } finally {
    command.kill();
    if (command.exitCode === null && command.signalCode === null) {
      await new Promise(resolve => command.once("exit", resolve));
    }
  }
}

try {
  await smoke(".open-next/worker.js", checks, 4198);
  await smoke("cloudflare/staging-worker.mjs", checks.map(([path]) => [path, 403]), 4199);
  console.log("The Workers runtime served the application and denied anonymous requests to the protected entry point.");
} finally {
  await rm(scratch, { recursive: true, force: true });
}
