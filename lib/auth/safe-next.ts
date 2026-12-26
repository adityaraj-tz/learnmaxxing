// Parse once and redirect to the parsed URL itself (never re-parse its pathname: "/..//evil.com" normalizes to "//evil.com").
export function safeRedirectUrl(next: string | null, origin: string): URL {
  try {
    const u = new URL(next ?? "/dashboard", origin);
    if (u.origin === origin && !/^\/[/\\]/.test(u.pathname)) return u;
  } catch {}
  return new URL("/dashboard", origin);
}
