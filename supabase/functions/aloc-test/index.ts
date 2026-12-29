// Private quality check of ALOC questions. ALOC's free plan is for testing only,
// so this function answers one account: the email in the TESTER_EMAIL secret.
// In Supabase, turn OFF "Verify JWT"; the login is checked below.
import { createClient } from "npm:@supabase/supabase-js@2";

const BASE = "https://dev.aloc.com.ng/api/v1";
const KEY = (Deno.env.get("ALOC_API_KEY") ?? "").trim();
const TESTER = (Deno.env.get("TESTER_EMAIL") ?? "").trim().toLowerCase();
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const cors = {
  "Access-Control-Allow-Origin": "https://www.exambuddy.com.ng",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { ...cors, "Content-Type": "application/json" } });

async function aloc(path: string, params: Record<string, string>) {
  const res = await fetch(BASE + path + "?" + new URLSearchParams(params), { headers: { "X-API-Key": KEY } });
  const text = await res.text();
  if (!res.ok) return { error: "ALOC said " + res.status + ": " + text.slice(0, 300) };
  return JSON.parse(text);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (!KEY || !TESTER) return reply({ error: "Add the ALOC_API_KEY and TESTER_EMAIL secrets in Supabase." });
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data } = await db.auth.getUser(token);
    if (data.user?.email?.toLowerCase() !== TESTER) return reply({ error: "This test page is only for the site owner." });

    const body = await req.json();
    const exam = ["jamb", "waec", "neco"].includes(body.exam) ? body.exam : "jamb";
    if (body.action === "subjects") return reply(await aloc("/subjects", { examType: exam }));

    const params: Record<string, string> = {
      examType: exam,
      subject: String(body.subject ?? "").slice(0, 60),
      limit: String(Math.min(Math.max(Number(body.count) || 20, 1), 40)),
      random: "true",
      contentSource: "historical",
    };
    if (/^(19|20)\d\d$/.test(String(body.year ?? ""))) params.year = String(body.year);
    return reply(await aloc("/questions", params));
  } catch (e) {
    return reply({ error: (e as Error).message });
  }
});
