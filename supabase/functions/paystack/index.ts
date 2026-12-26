// ExamBuddy payments. In Supabase, turn OFF "Verify JWT" for this function:
// Paystack's webhook has no login token. Student requests are checked below.
import { createClient } from "npm:@supabase/supabase-js@2";

const PRICE_KOBO = 200000; // N2,000. The server decides the price, never the browser.
const RETURN_URL = "https://www.exambuddy.com.ng/upgrade/";
const SECRET = Deno.env.get("PAYSTACK_SECRET_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("PAYSTACK_WEBHOOK_SECRET") ?? "";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const cors = {
  "Access-Control-Allow-Origin": "https://www.exambuddy.com.ng",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function paystack(path: string, body?: unknown) {
  const res = await fetch("https://api.paystack.co" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + SECRET, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!json.status) throw new Error(json.message ?? "Paystack error");
  return json.data;
}

// Asks Paystack directly, then grants access only for a full NGN payment.
async function confirm(reference: string, expectedUser?: string) {
  const tx = await paystack("/transaction/verify/" + encodeURIComponent(reference));
  const meta = typeof tx.metadata === "string" ? JSON.parse(tx.metadata || "{}") : tx.metadata ?? {};
  const user = meta.user_id;
  if (tx.status !== "success" || tx.currency !== "NGN" || tx.amount < PRICE_KOBO || !user) return false;
  if (expectedUser && user !== expectedUser) return false;
  const { error } = await db.rpc("grant_access", { p_reference: tx.reference, p_user: user, p_amount: tx.amount });
  if (error) throw new Error(error.message);
  return true;
}

async function hmac(key: string, message: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function fromPaystack(req: Request, raw: string) {
  const signed = req.headers.get("paystack-signature");
  if (signed && WEBHOOK_SECRET) {
    const parts = signed.split(",").map((p) => p.trim().split("="));
    const t = parts.find(([k]) => k === "t")?.[1] ?? "";
    if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
    const expected = await hmac(WEBHOOK_SECRET, t + "." + raw);
    return parts.some(([k, v]) => k === "v1" && v?.split(":")[1] === expected);
  }
  const legacy = req.headers.get("x-paystack-signature");
  return !!SECRET && !!legacy && legacy === await hmac(SECRET, raw);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Use POST" }, 405);
  try {
    const raw = await req.text();

    if (req.headers.has("x-paystack-signature") || req.headers.has("paystack-signature")) {
      if (!await fromPaystack(req, raw)) return reply({ error: "Bad signature" }, 401);
      const event = JSON.parse(raw);
      if (event.event === "charge.success") await confirm(event.data.reference);
      return reply({ received: true });
    }

    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: { user } } = await db.auth.getUser(token);
    if (!user) return reply({ error: "Please log in first" }, 401);

    const { action, reference } = JSON.parse(raw || "{}");
    if (action === "start") {
      const tx = await paystack("/transaction/initialize", {
        email: user.email,
        amount: PRICE_KOBO,
        currency: "NGN",
        callback_url: RETURN_URL,
        metadata: { user_id: user.id },
      });
      return reply({ url: tx.authorization_url });
    }
    if (action === "verify" && reference) return reply({ paid: await confirm(reference, user.id) });
    return reply({ error: "Unknown request" }, 400);
  } catch (e) {
    console.error(e);
    return reply({ error: "Payment service error. Please try again." }, 500);
  }
});
