import { Link, NavLink, useLocation } from "react-router-dom";
import { Sparkles, Library, Upload } from "lucide-react";

const links = [
  { to: "/", label: "Create", icon: Upload, testid: "nav-create" },
  { to: "/projects", label: "Library", icon: Library, testid: "nav-library" },
];

export default function AppShell({ children }) {
  const location = useLocation();
  const isEditor = location.pathname.includes("/editor");

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-40 backdrop-blur-xl bg-black/40 border-b border-white/5"
        data-testid="app-header"
      >
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group" data-testid="logo-home">
            <div className="relative w-9 h-9 rounded-xl bg-[#CCFF00] flex items-center justify-center transition-transform group-hover:rotate-6">
              <Sparkles className="w-4 h-4 text-black" strokeWidth={2.5} />
            </div>
            <div className="leading-none">
              <div className="font-display text-lg font-semibold tracking-tight">
                SonicVision
              </div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mt-0.5">
                AI Music Videos
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {links.map(({ to, label, icon: Icon, testid }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                data-testid={testid}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className={`flex-1 ${isEditor ? "" : "max-w-[1400px] w-full mx-auto px-6 py-10"}`}>
        {children}
      </main>

      {!isEditor && (
        <footer className="border-t border-white/5 py-6 text-center text-xs text-zinc-600">
          Built with Whisper + Gemini Nano Banana · MoviePy renders
        </footer>
      )}
    </div>
  );
}
