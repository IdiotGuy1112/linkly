const base = import.meta.env.VITE_API_URL || "";

export function apiUrl(path) {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function apiFetch(path, options = {}) {
  const { skipAuth, ...fetchOpts } = options;
  const token = skipAuth ? null : localStorage.getItem("linkly_token");
  const headers = {
    "Content-Type": "application/json",
    ...fetchOpts.headers,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(apiUrl(path), { ...fetchOpts, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || "Request failed" };
  }
  if (!res.ok) {
    const err = new Error(data?.message || res.statusText);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
