import { Link, Outlet } from 'react-router';
import './AppLayout.scss';

export function AppLayout() {
  return (
    <div className="nt-app-shell">
      <nav className="nt-app-nav" aria-label="Main navigation">
        <Link className="nt-app-link" to="/">
          Summary
        </Link>
        <Link className="nt-app-link" to="/alarms">
          Alarms
        </Link>
        <Link className="nt-app-link" to="/settings">
          Settings
        </Link>
      </nav>

      <main className="nt-app-main">
        <Outlet />
      </main>
    </div>
  );
}
