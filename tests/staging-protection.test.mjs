import assert from "node:assert/strict";
import test from "node:test";
import { assertStagingProject, verifiedVercelOrigin, verifyAnonymous } from "../scripts/check-staging-protection.mjs";

const origin = "https://bodrock-workspace-staging.vercel.app";
const fixture = () => ({
  project: { name:"bodrock-workspace-staging", ssoProtection:{ deploymentType:"all" } },
  team:{ billing:{plan:"pro"} }, members:[{role:"OWNER",uid:"test-owner"}],
  ownerId:"test-owner", origin, domains:[{name:new URL(origin).hostname}],
  envs:["WORKSPACE_SUPABASE_URL","WORKSPACE_SUPABASE_PUBLISHABLE_KEY","WORKSPACE_SUPABASE_SECRET_KEY","WORKSPACE_SITE_URL"].map(key=>({key,target:["production"]})),
});

test("staging rejects the wrong owner, Hobby plan, disabled protection and extra domains",()=>{
  assert.doesNotThrow(()=>assertStagingProject(fixture()));
  const plans = fixture(); plans.team.billing.plan="hobby";
  assert.throws(()=>assertStagingProject(plans),/business staging/);
  const owners = fixture(); owners.members.push({role:"MEMBER",uid:"other"});
  assert.throws(()=>assertStagingProject(owners),/confirmed owner/);
  const protection = fixture(); protection.project.ssoProtection.deploymentType="all_except_custom_domains";
  assert.throws(()=>assertStagingProject(protection),/All Deployments/);
  const domains = fixture(); domains.domains.push({name:"bodrockwebdesign.com"});
  assert.throws(()=>assertStagingProject(domains),/dedicated staging alias/);
  const bypass = fixture(); bypass.project.protectionBypass={ test:"credential" };
  assert.throws(()=>assertStagingProject(bypass),/bypasses/);
  const incomplete = fixture(); incomplete.envs.pop();
  assert.throws(()=>assertStagingProject(incomplete),/WORKSPACE_SITE_URL/);
});

test("staging only accepts a Vercel HTTPS origin and denies every required path",async()=>{
  assert.equal(verifiedVercelOrigin(origin),origin);
  for (const url of ["http://stage.vercel.app","https://vercel.app.example.org","https://x.vercel.app/workspace","https://x.vercel.app/?bypass=value"]) {
    assert.throws(()=>verifiedVercelOrigin(url));
  }
  const visited = [];
  await verifyAnonymous(origin,async (url,options)=>{
    assert.equal(options.redirect,"manual");
    visited.push(new URL(url).pathname);
    return new Response(null,{status:401});
  });
  assert.deepEqual(visited,["/","/workspace/login","/workspace/admin","/workspace/client","/images/bodrock-symbol.png"]);
  await assert.rejects(verifyAnonymous(origin,async url=>new Response(null,{
    status:url.endsWith("/workspace/client") ? 200 : 401,
  })),/did not deny \/workspace\/client/);
});
