import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="fixed right-4 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-1 rounded-full border border-slate-300/80 bg-white/90 p-1 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-[#12182a]/90"
      role="group"
      aria-label="Theme"
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        className={`flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium transition ${
          theme === "light"
            ? "bg-sky-500 text-white shadow-md"
            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <span className="text-sm" aria-hidden>
          ☀
        </span>
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={`flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium transition ${
          theme === "dark"
            ? "bg-sky-600 text-white shadow-md"
            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <span className="text-sm" aria-hidden>
          ☾
        </span>
        Dark
      </button>
    </div>
  );
}
