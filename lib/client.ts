/** Calls one of our API routes and always returns either data or a message that can be shown to the user. */
export async function api<T>(url: string, body?: unknown, method = "POST"): Promise<{ data?: T; error?: string }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    return res.ok ? { data } : { error: data?.error ?? "Something went wrong. Please try again." };
  } catch {
    return { error: "Connection problem. Check your internet and try again." };
  }
}
