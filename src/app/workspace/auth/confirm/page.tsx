import { redirect } from "next/navigation";
import { AccessPanel } from "../../access-ui";
import { confirmEmail } from "../../auth-actions";
import { Button } from "../../../../components/ui";

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string; type?: string }> }) {
  const { token_hash: token, type } = await searchParams;
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{16,160}$/.test(token) || (type !== "invite" && type !== "recovery")) {
    redirect("/workspace/login?notice=expired");
  }
  return <AccessPanel title={type === "invite" ? "Accept your invitation" : "Reset your password"} description="Continue to confirm this email link.">
    <form action={confirmEmail}>
      <input type="hidden" name="token" value={token} /><input type="hidden" name="type" value={type} />
      <Button type="submit">Continue</Button>
    </form>
  </AccessPanel>;
}
