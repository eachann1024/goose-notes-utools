// URL.hostname normalizes IP literals before these range checks.
export function isServiceUrlAllowed(url: URL): boolean {
  if (url.protocol === "https:") return true;
  if (url.protocol !== "http:") return false;

  const host = url.hostname.replace(/\.$/, "");
  if (
    host === "localhost" ||
    host === "[::1]" ||
    (host !== ".local" && host.endsWith(".local"))
  ) {
    return true;
  }
  // Unique-local IPv6 (fc00::/7) and link-local IPv6 (fe80::/10).
  if (/^\[(?:f[cd][0-9a-f]{2}|fe[89ab][0-9a-f]):/.test(host)) return true;
  if (!/^[0-9]{1,3}(?:\.[0-9]{1,3}){3}$/.test(host)) return false;

  const [first, second] = host.split(".").map(Number);
  return (
    first === 127 ||
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}
