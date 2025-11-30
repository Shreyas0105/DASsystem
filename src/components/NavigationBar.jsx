import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NavigationBar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="nav-shell">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">🌊</span>
          <span className="brand-text">DAS</span>
        </Link>
        <nav className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Dashboard
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
              Broadcast Alert
            </Link>
          )}
        </nav>
        <div className="nav-actions">
          <span className="nav-user">{user?.name}</span>
          <button type="button" className="primary-button" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default NavigationBar;

