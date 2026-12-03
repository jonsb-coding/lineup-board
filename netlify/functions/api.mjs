// Team database for Lineup Board, stored in Netlify Blobs.
//   GET  /api/list            -> every team document
//   GET  /api/doc?path=...    -> one document ("board/meta" or "teams/<id>")
//   PUT  /api/doc?path=...    -> save one document (JSON object body)
//   POST /api/db {op:"list"|"get"|"set", path, data}  -> same, used by the app
//        (POST so no browser or service-worker cache can ever answer it)
// Optional lock: set a TEAM_CODE environment variable in Netlify and the app
// will ask for that code once on each device before it can read or write.
import { getStore } from "@netlify/blobs";

const VALID_PATH = /^(board\/meta|teams\/[A-Za-z0-9_-]{1,40})$/;
const MAX_BYTES = 4_000_000;

// A team must have a name and a players list; the team list must be a list of ids.
const validFor = (path, data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  if (path === "board/meta") return Array.isArray(data.teams) && data.teams.every((id) => typeof id === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(id));
  return typeof data.name === "string" && Array.isArray(data.players);
};

const listTeams = async (store) => {
  const { blobs } = await store.list({ prefix: "teams/" });
  const docs = await Promise.all(
    blobs.map(async (b) => ({ id: b.key.slice("teams/".length), data: await store.get(b.key, { type: "json" }) }))
  );
  return docs.filter((d) => validFor("teams/" + d.id, d.data));
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const teamCode = () => {
  try {
    return globalThis.Netlify?.env?.get("TEAM_CODE") || process.env.TEAM_CODE || "";
  } catch {
    return process.env.TEAM_CODE || "";
  }
};

export default async (req) => {
  const code = teamCode();
  if (code && req.headers.get("x-team-code") !== code) return json({ error: "team_code" }, 401);

  const store = getStore({ name: "lineup-board", consistency: "strong" });
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");

  try {
    if (route === "ping") return json({ ok: true, locked: Boolean(code) });

    if (route === "db" && req.method === "POST") {
      const text = await req.text();
      if (text.length > MAX_BYTES) return json({ error: "too_large" }, 413);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: "bad_json" }, 400); }
      const op = body?.op;
      if (op === "list") return json({ op, docs: await listTeams(store) });
      const path = String(body?.path || "");
      if (!VALID_PATH.test(path)) return json({ error: "bad_path" }, 400);
      if (op === "get") {
        const data = await store.get(path, { type: "json" });
        return json({ op, exists: data != null, data });
      }
      if (op === "set") {
        if (!validFor(path, body.data)) return json({ error: "bad_body" }, 400);
        await store.setJSON(path, body.data);
        return json({ op, ok: true });
      }
      return json({ error: "bad_op" }, 400);
    }

    if (route === "list" && req.method === "GET") return json({ docs: await listTeams(store) });

    if (route === "doc") {
      const path = url.searchParams.get("path") || "";
      if (!VALID_PATH.test(path)) return json({ error: "bad_path" }, 400);

      if (req.method === "GET") {
        const data = await store.get(path, { type: "json" });
        return json({ exists: data != null, data });
      }

      if (req.method === "PUT") {
        const text = await req.text();
        if (text.length > MAX_BYTES) return json({ error: "too_large" }, 413);
        let data;
        try { data = JSON.parse(text); } catch { return json({ error: "bad_json" }, 400); }
        if (!validFor(path, data)) return json({ error: "bad_body" }, 400);
        await store.setJSON(path, data);
        return json({ ok: true });
      }

      return json({ error: "method" }, 405);
    }

    return json({ error: "not_found" }, 404);
  } catch (e) {
    return json({ error: "server", message: String(e?.message || e) }, 500);
  }
};

export const config = { path: "/api/*" };
