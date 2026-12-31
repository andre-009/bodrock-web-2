import { services, type Offers } from "../content/agency";

const checkoutHosts = new Set(["buy.stripe.com", "checkout.stripe.com", "paystack.com", "checkout.paystack.com", "flutterwave.com", "checkout.flutterwave.com"]);

function hostedCheckout(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.port || url.username || url.password || !checkoutHosts.has(url.hostname)) return;
    if ((url.hostname === "paystack.com" || url.hostname === "flutterwave.com") && !/^\/pay\/[^/]+/.test(url.pathname)) return;
    if (url.pathname === "/") return;
    return url.href;
  } catch { return; }
}

export function approvedOffers(configuration: string | undefined, siteEnvironment: string | undefined): Offers {
  if (siteEnvironment !== "production" || !configuration) return {};
  let data: Record<string, unknown>;
  try {
    const decoded: unknown = JSON.parse(configuration);
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) return {};
    data = decoded as Record<string, unknown>;
  } catch { return {}; }

  const result: Offers = {};
  for (const { id } of services) {
    const entry = data[id];
    if (!entry || typeof entry !== "object") continue;
    const { amount, currency, checkoutUrl } = entry as Record<string, unknown>;
    const url = hostedCheckout(checkoutUrl);
    if (!url || typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 ||
      typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency) || !Intl.supportedValuesOf("currency").includes(currency)) continue;
    const price = new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "code" }).format(amount);
    result[id] = { price, checkoutUrl: url };
  }
  return result;
}
