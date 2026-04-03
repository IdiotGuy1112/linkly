import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await register(email, password, name);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 font-sans">
      <div className="absolute inset-0 overflow-hidden bg-slate-200 dark:bg-[#060912]">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl dark:bg-fuchsia-600/20" />
        <div className="absolute -right-20 bottom-32 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />
      </div>
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-xl dark:border-white/10 dark:bg-[#0f1424]/90">
        <Link to="/" className="text-2xl font-bold tracking-tight text-transparent bg-gradient-to-r from-fuchsia-400 to-sky-400 bg-clip-text">
          Linkly
        </Link>
        <h1 className="mt-6 text-2xl font-semibold text-slate-900 dark:text-white">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Unlimited links and full history after you register.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <p className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">
              {error}
            </p>
          )}
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Name (optional)
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-sky-500 dark:border-white/10 dark:bg-[#151b2e] dark:text-white dark:focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-sky-500 dark:border-white/10 dark:bg-[#151b2e] dark:text-white dark:focus:ring-sky-500"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password (min 6 characters)
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-sky-500 dark:border-white/10 dark:bg-[#151b2e] dark:text-white dark:focus:ring-sky-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-sky-500 py-3 font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-400 disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Register now"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
