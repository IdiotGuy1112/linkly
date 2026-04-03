import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api";
import ThemeToggle from "../components/ThemeToggle";

function faviconUrl(originalUrl) {
  try {
    const host = new URL(originalUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
  } catch {
    return null;
  }
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  const mon = d.toLocaleDateString("en-US", { month: "short" });
  return `${mon} - ${d.getDate()} - ${d.getFullYear()}`;
}

export default function Home() {
  const { user, logout } = useAuth();
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const loadLinks = useCallback(async () => {
    try {
      const data = await apiFetch("/api/links");
      setLinks(Array.isArray(data) ? data : []);
    } catch {
      setLinks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const shorten = async (e) => {
    e.preventDefault();
    setError("");
    if (!url.trim()) return;
    setSubmitting(true);
    try {
      const created = await apiFetch("/api/links", {
        method: "POST",
        body: JSON.stringify({ url: url.trim() }),
      });
      setLinks((prev) => [created, ...prev]);
      setUrl("");
    } catch (err) {
      setError(err.message || "Could not shorten URL");
    } finally {
      setSubmitting(false);
    }
  };

  const copyShort = async (shortUrl, id) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Could not copy to clipboard");
    }
  };

  const toggleStatus = async (id) => {
    try {
      const { active } = await apiFetch(`/api/links/${id}/toggle`, { method: "PATCH" });
      setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, active } : l)));
    } catch {
      setError("Could not update status");
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden font-sans">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[120%] w-[120%] -translate-x-1/2 rounded-full border border-sky-500/5 dark:border-sky-400/10" />
        <div className="absolute -right-24 top-32 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl dark:bg-violet-500/15" />
        <div className="absolute -left-16 bottom-40 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-400/10" />
      </div>

      <ThemeToggle />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <Link to="/" className="text-2xl font-bold tracking-tight text-transparent bg-gradient-to-r from-fuchsia-400 via-purple-400 to-sky-400 bg-clip-text">
          Linkly
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-600 sm:inline dark:text-slate-400">{user?.email}</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h1 className="text-center text-4xl font-bold tracking-tight text-transparent bg-gradient-to-r from-sky-400 via-fuchsia-400 to-sky-300 bg-clip-text sm:text-5xl md:text-6xl">
          Shorten Your Loooong Links :)
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600 dark:text-slate-400">
          Linkly is an efficient and easy-to-use URL shortening service that streamlines your online experience.
        </p>

        <form onSubmit={shorten} className="mx-auto mt-10 max-w-3xl">
          <div className="flex flex-col gap-3 rounded-full border border-slate-200 bg-white/80 p-2 shadow-lg backdrop-blur-sm sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#12182a]/80">
            <div className="flex min-w-0 flex-1 items-center gap-3 pl-4">
              <span className="text-slate-400 dark:text-slate-500" aria-hidden>
                🔗
              </span>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter the link here"
                className="min-w-0 flex-1 bg-transparent py-3 text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="shrink-0 rounded-full bg-sky-500 px-8 py-3 font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting ? "…" : "Shorten Now!"}
            </button>
          </div>
          {error && (
            <p className="mt-3 text-center text-sm text-red-500 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
        </form>

        <section className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/60 shadow-xl backdrop-blur-sm dark:border-white/10 dark:bg-[#0f1424]/70">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-700 dark:border-white/10 dark:bg-[#1a2235] dark:text-slate-300">
                    <th className="px-4 py-4 font-semibold">Short Link</th>
                    <th className="px-4 py-4 font-semibold">Original Link</th>
                    <th className="px-4 py-4 font-semibold">Clicks</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-4 py-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                        Loading history…
                      </td>
                    </tr>
                  ) : links.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                        No links yet. Shorten your first URL above.
                      </td>
                    </tr>
                  ) : (
                    links.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-slate-100 transition hover:bg-slate-50/80 dark:border-white/5 dark:hover:bg-white/[0.03]"
                      >
                        <td className="px-4 py-3 align-middle">
                          <div className="flex items-center gap-2">
                            <a
                              href={row.shortUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="max-w-[200px] truncate text-sky-600 hover:underline dark:text-sky-400"
                            >
                              {row.shortUrl}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyShort(row.shortUrl, row.id)}
                              className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
                              title="Copy"
                            >
                              {copiedId === row.id ? "✓" : "📋"}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <div className="flex max-w-xs items-center gap-2">
                            {faviconUrl(row.originalUrl) && (
                              <img
                                src={faviconUrl(row.originalUrl)}
                                alt=""
                                className="h-5 w-5 shrink-0 rounded"
                                loading="lazy"
                              />
                            )}
                            <a
                              href={row.originalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate text-slate-700 hover:underline dark:text-slate-300"
                            >
                              {row.originalUrl}
                            </a>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-middle font-mono text-slate-800 dark:text-slate-200">{row.clickCount}</td>
                        <td className="px-4 py-3 align-middle">
                          <button
                            type="button"
                            onClick={() => toggleStatus(row.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              row.active
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            <span aria-hidden>{row.active ? "●" : "○"}</span>
                            {row.active ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {formatDate(row.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-200 px-4 py-3 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              Signed in as <span className="font-medium text-sky-600 dark:text-sky-400">{user?.email}</span> — your history is private to you.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
