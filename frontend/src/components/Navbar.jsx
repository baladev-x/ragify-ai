
import { Sun, Moon, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-[#424242] dark:bg-[#212121]">

      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          <Sparkles size={18} />
        </div>

        <div>
          <h1 className="text-sm font-semibold text-slate-900 dark:text-white">
            RAGify AI
          </h1>

          <p className="text-[11px] text-slate-500 dark:text-[#B4B4B4]">
            AI Research Workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden text-xs text-slate-500 sm:block dark:text-[#B4B4B4]">
          {theme === "dark" ? "Dark mode" : "Light mode"}
        </span>

        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:border-[#424242] dark:bg-[#2F2F2F] dark:text-[#B4B4B4] dark:hover:bg-[#383838]"
        >
          {theme === "dark" ? (
            <Sun size={17} />
          ) : (
            <Moon size={17} />
          )}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
