export function parseHash(hash) {
  const clean = String(hash || "#/dashboard").replace(/^#/, "");
  const [pathPart, queryPart = ""] = clean.split("?");
  const path = pathPart.startsWith("/") ? pathPart : "/" + pathPart;
  const query = Object.fromEntries(new URLSearchParams(queryPart).entries());
  const segments = path.split("/").filter(Boolean);

  if (segments.length === 0 || segments[0] === "dashboard") {
    return { name: "dashboard", path: "#/dashboard", params: {}, query };
  }
  if (segments[0] === "bills" && segments[1]) {
    return { name: "billDetail", path: "#/bills", params: { billId: segments[1] }, query };
  }
  if (segments[0] === "bills") {
    return { name: "bills", path: "#/bills", params: {}, query };
  }
  if (segments[0] === "students") {
    return { name: "students", path: "#/students", params: {}, query };
  }
  if (segments[0] === "settings") {
    return { name: "settings", path: "#/settings", params: {}, query };
  }
  if (segments[0] === "__tests") {
    return { name: "tests", path: "#/__tests", params: {}, query };
  }
  return { name: "dashboard", path: "#/dashboard", params: {}, query };
}

export function buildHashWithQuery(currentPath, currentQuery, patch) {
  const next = new URLSearchParams(currentQuery);
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === "" || v === "all") next.delete(k);
    else next.set(k, String(v));
  }
  const qs = next.toString();
  return currentPath + (qs ? "?" + qs : "");
}
