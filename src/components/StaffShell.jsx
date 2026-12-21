import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLogOut, FiVolume2, FiVolumeX } from "react-icons/fi";
import { useAuth } from "../lib/auth";
import { Logo, ThemeToggle, spring } from "./ui";

const ADMIN_TABS = [
  { to: "/manager", label: "Manager" },
  { to: "/waiter", label: "Waiter" },
  { to: "/kitchen", label: "Kitchen" },
];

const ROLE_LABEL = { waiter: "Waiter", chef: "Kitchen", admin: "Manager" };

function AdminTabs({ className = "", id }) {
  const { pathname } = useLocation();
  return (
    <nav className={`flex gap-1 rounded-xl bg-surface-2 p-1 ring-1 ring-line ${className}`}>
      {ADMIN_TABS.map((t) => {
        const active = pathname.startsWith(t.to);
        return (
          <NavLink key={t.to} to={t.to} className={`relative flex-1 rounded-lg px-3 py-1.5 text-center text-sm font-bold transition ${active ? "text-white" : "text-muted hover:text-fg"}`}>
            {active && <motion.span layoutId={`staff-tab-${id}`} transition={spring} className="absolute inset-0 rounded-lg bg-ember-500" />}
            <span className="relative">{t.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function StaffShell({ connected, sound, onToggleSound, actions, children }) {
  const { user, logout } = useAuth();
  const iconBtn = "grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg";

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-3 sm:px-5">
          <Link to="/" className="shrink-0" title="Website">
            <Logo compact />
          </Link>
          <div className="min-w-0 flex-1 sm:flex-none">
            <p className="truncate text-sm font-bold leading-tight">{user?.name}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <span className="relative flex h-2 w-2">
                {connected && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf-400 opacity-60" />}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${connected === false ? "bg-red-500" : "bg-leaf-500"}`} />
              </span>
              {ROLE_LABEL[user?.role]} · {connected === undefined ? "Online" : connected ? "Live" : "Reconnecting…"}
            </p>
          </div>
          {user?.role === "admin" && <AdminTabs id="desk" className="mx-auto hidden w-80 md:flex" />}
          <div className="ml-auto flex items-center gap-1">
            {actions}
            {onToggleSound && (
              <button onClick={onToggleSound} className={`${iconBtn} ${sound ? "text-leaf-600 dark:text-leaf-400" : ""}`} title={sound ? "Sound on" : "Sound off"} aria-label="Toggle sound">
                {sound ? <FiVolume2 size={18} /> : <FiVolumeX size={18} />}
              </button>
            )}
            <ThemeToggle />
            <button onClick={logout} className={iconBtn} title="Log out" aria-label="Log out">
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
        {user?.role === "admin" && <AdminTabs id="mob" className="mx-3 mb-2 md:hidden" />}
      </header>
      {children}
    </div>
  );
}
