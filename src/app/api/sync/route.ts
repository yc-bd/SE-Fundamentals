const UPSTREAM = "https://classic-game-gym.limyecham.workers.dev/api/sync";
const CODE = /^Bearer [0-9ABCDEFGHJKMNPQRSTVWXYZ]{20}$/;
const MAX_BYTES = 1_500_000;

async function proxy(request: Request): Promise<Response> {
  const auth = request.headers.get("authorization") ?? "";
  if (!CODE.test(auth)) {
    return Response.json(
      { error: "bad code" },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  let body: string | undefined;
  if (request.method === "PUT") {
    const text = await request.text();
    if (text.length > MAX_BYTES) {
      return Response.json(
        { error: "too large" },
        { status: 413, headers: { "cache-control": "no-store" } },
      );
    }
    body = text;
  }

  try {
    const res = await fetch(UPSTREAM, {
      method: request.method,
      headers: {
        authorization: auth,
        ...(request.method === "PUT" ? { "content-type": "application/json" } : {}),
      },
      body,
      cache: "no-store",
    });
    const data = await res.text();
    return new Response(data, {
      status: res.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { error: "upstream error" },
      { status: 502, headers: { "cache-control": "no-store" } },
    );
  }
}

export const GET = proxy;
export const PUT = proxy;
export const DELETE = proxy;
