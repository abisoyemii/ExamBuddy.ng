// ExamBuddy and PrepLoom payments (one function, because Paystack has one webhook). In Supabase, turn OFF "Verify JWT" for this function:
// Paystack's webhook has no login token. Student requests are checked below.
import { createClient } from "npm:@supabase/supabase-js@2";

// The server decides the price, never the browser.
const SITES = {
  exambuddy: { price: 200000, back: "https://www.exambuddy.com.ng/upgrade/", grant: "grant_access" }, // N2,000
  preploom: { price: 750000, back: "https://preploom.com.ng/upgrade.html", grant: "grant_preploom_access" }, // N7,500
};
type Site = keyof typeof SITES;
const ORIGINS = ["https://www.exambuddy.com.ng", "https://preploom.com.ng", "https://www.preploom.com.ng"];
const SECRET = Deno.env.get("PAYSTACK_SECRET_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("PAYSTACK_WEBHOOK_SECRET") ?? "";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function corsFor(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Vary": "Origin",
  };
}

// Teacher codes are short letters and numbers. Anything else is ignored.
function cleanCode(value: unknown) {
  const code = String(value ?? "").trim().toUpperCase();
  return /^[A-Z0-9]{3,12}$/.test(code) ? code : undefined;
}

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
async function confirm(reference: string, expectedUser?: string, expectedSite?: Site) {
  const tx = await paystack("/transaction/verify/" + encodeURIComponent(reference));
  const meta = typeof tx.metadata === "string" ? JSON.parse(tx.metadata || "{}") : tx.metadata ?? {};
  const user = meta.user_id;
  // Payments started before PrepLoom was added have no site, so they are ExamBuddy's.
  const site: Site = meta.site === "preploom" ? "preploom" : "exambuddy";
  if (expectedSite && site !== expectedSite) return false;
  if (tx.status !== "success" || tx.currency !== "NGN" || tx.amount < SITES[site].price || !user) return false;
  if (expectedUser && user !== expectedUser) return false;
  const { error } = await db.rpc(SITES[site].grant, { p_reference: tx.reference, p_user: user, p_amount: tx.amount });
  if (error) throw new Error(error.message);
  // Record which teacher referred the student. A problem here must not block access.
  if (site === "exambuddy" && meta.ref) {
    const saved = await db.from("payments").update({ ref_code: meta.ref }).eq("reference", tx.reference);
    if (saved.error) console.error("Could not save teacher code", saved.error.message);
  }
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
  const cors = corsFor(req);
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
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

    const { action, reference, site: asked, ref } = JSON.parse(raw || "{}");
    const site: Site = asked === "preploom" ? "preploom" : "exambuddy";
    if (action === "start") {
      const tx = await paystack("/transaction/initialize", {
        email: user.email,
        amount: SITES[site].price,
        currency: "NGN",
        callback_url: SITES[site].back,
        metadata: { user_id: user.id, site, ref: cleanCode(ref) },
      });
      return reply({ url: tx.authorization_url });
    }
    if (action === "verify" && reference) return reply({ paid: await confirm(reference, user.id, site) });
    return reply({ error: "Unknown request" }, 400);
  } catch (e) {
    console.error(e);
    return reply({ error: "Payment service error. Please try again." }, 500);
  }
});
