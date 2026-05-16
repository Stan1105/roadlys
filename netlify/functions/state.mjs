import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { appState } from "../../db/schema.js";

const STATE_KEY = "roadly";

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const respond = (body, init = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: { ...jsonHeaders, ...(init.headers || {}) },
  });

export default async (request) => {
  try {
    if (request.method === "GET") {
      const rows = await db
        .select()
        .from(appState)
        .where(eq(appState.key, STATE_KEY))
        .limit(1);

      return respond({
        state: rows[0]?.data ?? null,
        updatedAt: rows[0]?.updatedAt ?? null,
      });
    }

    if (request.method === "PUT") {
      const body = await request.json().catch(() => null);

      if (!body || typeof body.state !== "object" || Array.isArray(body.state)) {
        return respond({ error: "Invalid state payload" }, { status: 400 });
      }

      await db
        .insert(appState)
        .values({ key: STATE_KEY, data: body.state, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: appState.key,
          set: { data: body.state, updatedAt: new Date() },
        });

      return respond({ ok: true });
    }

    return respond({ error: "Method not allowed" }, { status: 405 });
  } catch (error) {
    console.error("state function failed", error);
    return respond({ error: "Backend unavailable" }, { status: 500 });
  }
};

export const config = {
  path: "/api/state",
};
