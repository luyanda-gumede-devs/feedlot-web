import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useCurrentOrganization } from "@/api/queries";
import { useAuth } from "@/auth/AuthContext";
import { titleCase } from "@/lib/format";

const NAV_ITEMS = [
  { to: "/", label: "Overview", end: true, icon: "▣" },
  { to: "/animals", label: "Animals", icon: "❡" },
  { to: "/organization", label: "Organization", icon: "◷" },
];

export function AppLayout() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const orgQuery = useCurrentOrganization();

  const identity =
    session?.mode === "dev" ? session.debugSubject : session?.debugEmail;

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark">▲</span>
          <span className="brand__name">Feedlot</span>
        </div>

        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav__link${isActive ? " nav__link--active" : ""}`
              }
            >
              <span className="nav__icon" aria-hidden>
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <span className="sidebar__role">Lender / Admin console</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar__org">
            <span className="topbar__org-name">
              {orgQuery.data?.name ?? "—"}
            </span>
            {orgQuery.data && (
              <span className="topbar__org-meta">
                {titleCase(orgQuery.data.org_type)} · {orgQuery.data.timezone}
              </span>
            )}
          </div>

          <div className="topbar__user">
            <span className="topbar__identity" title={identity ?? undefined}>
              {identity ?? "Authenticated"}
            </span>
            <button className="btn btn--ghost" onClick={handleSignOut} type="button">
              Sign out
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

