import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { setTimeout as delay } from "node:timers/promises";

const require=createRequire(import.meta.url);
const axe=await readFile(require.resolve("axe-core/axe.min.js"),"utf8");
const origin=process.env.WORKSPACE_SITE_URL;
const mailOrigin=process.env.WORKSPACE_TEST_MAIL_URL;
const adminEmail=process.env.WORKSPACE_TEST_ADMIN_EMAIL;
const password=process.env.WORKSPACE_TEST_PASSWORD;
const output=process.env.WORKSPACE_TEST_OUTPUT || "test-results/workspace";
assert.equal(new URL(origin).hostname,"127.0.0.1","Use a local Workspace stack only");
assert.equal(new URL(mailOrigin).hostname,"127.0.0.1","Use a local email capture only");
assert.ok(adminEmail?.endsWith("@example.test") && password);
await mkdir(output,{recursive:true});
const clientEmail="review-client-"+Date.now()+"@example.test";
const projectName="Northwind onboarding "+Date.now().toString().slice(-6);

function currentCode(secret) {
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits=0, number=0;
  const bytes=[];
  for (const char of secret.toUpperCase().replace(/=+$/,"")) {
    const code=alphabet.indexOf(char);
    assert.ok(code>=0);
    number=(number<<5)|code; bits+=5;
    if (bits>=8) {bits-=8; bytes.push((number>>bits)&255);}
  }
  const counter=Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const digest=createHmac("sha1",Buffer.from(bytes)).update(counter).digest();
  return String((digest.readUInt32BE(digest.at(-1)&15)&0x7fffffff)%1000000).padStart(6,"0");
}

async function signIn(page,email) {
  await page.goto(origin+"/workspace/login");
  await page.getByLabel("Email",{exact:true}).fill(email);
  await page.getByLabel("Password",{exact:true}).fill(password);
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
}

async function invitation() {
  for(let i=0;i<25;i++) {
    const box=await fetch(mailOrigin+"/api/v1/messages").then(response=>response.json());
    const match=box.messages?.find(msg=>msg.To?.some(recipient=>recipient.Address===clientEmail));
    if(match) {
      const body=await fetch(mailOrigin+"/api/v1/message/"+match.ID).then(response=>response.json());
      const content=String(body.HTML ?? "").replaceAll("&amp;","&")+" "+String(body.Text ?? "");
      const token=content.match(/[?&]token_hash=([A-Za-z0-9_-]+)/)?.[1] ?? content.match(/[?&]token=([A-Za-z0-9_-]+)/)?.[1];
      assert.ok(token,"Invitation contained an Auth token");
      return token;
    }
    await delay(400);
  }
  assert.fail("Local invitation did not arrive.");
}

async function visual(page,route,views) {
  for (const theme of ["light","dark"]) for (const width of views) {
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({colorScheme:theme,reducedMotion:"reduce"});
    await page.goto(origin+route);
    await page.getByRole("heading",{level:1,name:route.startsWith("/workspace/admin") ? "Overview" : "Your projects"}).waitFor();
    await page.evaluate(async()=>{await document.fonts.ready;});
    assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`No overflow at ${width}`);
    await page.screenshot({path:`${output}/${route.split("/").at(-1).split("?")[0]}-${theme}-${width}.png`,fullPage:true});
    await page.evaluate(axe);
    const violations=await page.evaluate(async()=> (await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(v=>v.id));
    assert.deepEqual(violations,[],`axe ${route} ${theme} ${width}`);
  }
}

const browser=await chromium.launch({executablePath:process.env.BODROCK_CHROMIUM_PATH || undefined});
try {
  const admin=await browser.newPage({viewport:{width:1440,height:960}});
  await admin.goto(origin+"/workspace/admin");
  await admin.waitForURL("**/workspace/login");
  await signIn(admin,adminEmail);
  await admin.waitForURL("**/workspace/mfa");
  await admin.getByRole("button",{name:"Set up authenticator"}).click();
  const secret=await admin.locator(".workspace-key").innerText();
  await admin.getByLabel("Six-digit code").fill(currentCode(secret));
  await admin.getByRole("button",{name:"Verify code"}).click();
  await admin.waitForURL("**/workspace/admin");
  await admin.getByRole("link",{name:"Clients",exact:true}).click();
  await admin.locator("summary").filter({hasText:/^New client$/}).click();
  await admin.getByRole("textbox",{name:"Organization name",exact:true}).fill(projectName);
  await admin.getByRole("textbox",{name:"Billing email",exact:true}).fill(clientEmail);
  await admin.getByRole("button",{name:"Create client"}).click();
  await admin.getByText("Changes saved.",{exact:true}).waitFor();
  await admin.getByRole("link",{name:"Projects",exact:true}).click();
  await admin.locator("summary").filter({hasText:/^New project$/}).click();
  await admin.getByLabel("Project name",{exact:true}).fill(projectName);
  await admin.getByLabel("Client",{exact:true}).selectOption({label:projectName});
  await admin.getByLabel("Description",{exact:true}).fill("Fictional client onboarding portal for local QA.");
  await admin.getByRole("button",{name:"Create project"}).click();
  await admin.getByText("Changes saved.",{exact:true}).waitFor();
  await admin.getByRole("link",{name:projectName,exact:true}).click();
  await admin.locator("summary").filter({hasText:/^Add milestone$/}).click();
  await admin.getByLabel("Milestone title").fill("Discovery and planning");
  await admin.getByRole("button",{name:"Add milestone"}).click();
  await admin.getByText("Discovery and planning",{exact:true}).waitFor();
  await admin.getByRole("link",{name:"Agreements",exact:true}).click();
  await admin.locator("summary").filter({hasText:/^Add agreement$/}).click();
  await admin.getByLabel("Project",{exact:true}).selectOption({label:projectName});
  await admin.getByLabel("Agreement title").fill("Sample onboarding agreement");
  await admin.getByLabel("Agreement terms").fill("Bodrock will deliver the agreed sample onboarding portal.");
  await admin.getByRole("button",{name:"Add agreement"}).click();
  await admin.getByText("Changes saved.",{exact:true}).waitFor();
  await admin.getByRole("link",{name:"Invoices",exact:true}).click();
  await admin.locator("summary").filter({hasText:/^Create invoice$/}).click();
  await admin.getByLabel("Project",{exact:true}).selectOption({label:projectName});
  await admin.getByLabel("Invoice reference").fill("QA-"+Date.now());
  await admin.getByLabel("Invoice category").selectOption("final");
  await admin.getByLabel("Amount in project currency").fill("2500.00");
  await admin.getByLabel("Due date").fill("2027-02-01");
  await admin.getByRole("button",{name:"Create invoice"}).click();
  await admin.getByText("Changes saved.",{exact:true}).waitFor();
  await admin.getByRole("link",{name:"Clients",exact:true}).click();
  await admin.getByLabel("Client organization").selectOption({label:projectName});
  await admin.getByLabel("Invitee email").fill(clientEmail);
  await admin.getByRole("button",{name:"Send invitation"}).click();
  await admin.getByText("Invitation sent.",{exact:true}).waitFor();

  const token=await invitation();
  const client=await browser.newPage({viewport:{width:390,height:844}});
  await client.goto(origin+"/workspace/auth/confirm?type=invite&token_hash="+encodeURIComponent(token));
  await client.getByRole("button",{name:"Continue",exact:true}).click();
  await client.getByLabel("New password",{exact:true}).fill(password);
  await client.getByLabel("Confirm password",{exact:true}).fill(password);
  await client.getByRole("button",{name:"Save password"}).click();
  await client.waitForURL("**/workspace/client");
  await client.getByRole("heading",{name:projectName}).waitFor();
  await client.getByText("Discovery and planning").waitFor();
  await client.getByText("Awaiting payment",{exact:true}).waitFor();
  const invoiceUrl=await client.getByRole("link",{name:/QA-.* PDF/}).getAttribute("href");
  const pdf=await client.request.get(origin+invoiceUrl);
  assert.equal(pdf.status(),200);
  assert.match(pdf.headers()["content-type"],/^application\/pdf/);
  assert.match((await pdf.body()).toString("ascii"),/^%PDF-1\.4[\s\S]*NGN 2500\.00/);
  assert.ok([307,404].includes((await fetch(origin+invoiceUrl,{redirect:"manual"})).status));
  await client.locator("summary").filter({hasText:"Sample onboarding agreement"}).click();
  await client.getByLabel("Your full name").fill("Fictional Client Reviewer");
  await client.getByLabel("I have read and accept these terms").check();
  await client.getByRole("button",{name:"Accept agreement"}).click();
  await client.getByText("Changes saved.",{exact:true}).waitFor();
  await client.reload();
  await client.getByRole("heading",{name:projectName}).waitFor();
  await client.goto(origin+"/workspace/admin");
  await client.waitForURL("**/workspace/client");
  await client.getByRole("button",{name:"Sign out"}).click();
  await client.waitForURL("**/workspace/login");
  await signIn(client,clientEmail);
  await client.waitForURL("**/workspace/client");

  await admin.getByRole("link",{name:"Overview",exact:true}).click();
  await admin.getByRole("link",{name:projectName,exact:true}).click();
  assert.equal(await admin.getByRole("button",{name:"Authorize release"}).isDisabled(),true);
  await visual(admin,new URL(admin.url()).pathname+new URL(admin.url()).search,[320,390,768,1024,1440,1920]);
  await visual(client,"/workspace/client",[320,390,768,1024,1440,1920]);
  console.log("PASS: genuine Auth password and MFA, invitation and activation, digital agreement acceptance, protected invoice PDF, project and invoice persistence, role redirect, release blocked, and responsive axe checks on 24 dashboard renders.");
} finally {
  await browser.close();
}
