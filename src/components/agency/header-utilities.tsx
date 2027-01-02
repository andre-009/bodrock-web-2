"use client";

import { useState } from "react";
import { signOut } from "../../app/workspace/auth-actions";
import { ThemeControl } from "../home/theme-control";
import { Link } from "../ui";
import { UtilityDisclosure, UtilityIcon } from "./utility-disclosure";

const group = "bodrock-header-utilities";

export function HeaderUtilities() {
  const [account, setAccount] = useState<"loading" | "guest" | "member" | "unknown">("loading");

  async function checkAccount() {
    setAccount("loading");
    try {
      const response = await fetch("/workspace/account/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Account status unavailable.");
      const { signedIn } = await response.json();
      setAccount(signedIn ? "member" : "guest");
    } catch {
      setAccount("unknown");
    }
  }

  return <>
    <Link href="/support" className="studio-icon-button" aria-label="Help and support" title="Help and support"><UtilityIcon name="help" /></Link>
    <UtilityDisclosure label="Language and region" icon={<UtilityIcon name="globe" />} group={group}>
      <h2>Language and region</h2>
      <dl className="studio-locale"><dt>Language</dt><dd>English</dd><dt>Coverage</dt><dd>International</dd></dl>
    </UtilityDisclosure>
    <UtilityDisclosure label="Bodrock account" icon={<UtilityIcon name="account" />} group={group} onOpen={checkAccount}>
      <h2>Bodrock account</h2>
      {account === "loading" && <p role="status">Checking your session…</p>}
      {account === "unknown" && <p role="status">Open Workspace to check your session.</p>}
      {account === "guest" && <><Link href="/workspace/login">Sign in</Link><Link href="/workspace/register">Create an account</Link></>}
      {account === "member" && <Link href="/workspace/account">Account settings</Link>}
      <Link href="/workspace">Open Workspace</Link>
      {account === "member" && <form action={signOut}><button type="submit">Sign out</button></form>}
    </UtilityDisclosure>
    <ThemeControl group={group} />
  </>;
}
