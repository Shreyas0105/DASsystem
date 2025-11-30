import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Admin from './pages/Admin.jsx';
import CheckInPage from './pages/CheckInPage.jsx';
import NavigationBar from './components/NavigationBar.jsx';
import { useAuth } from './context/AuthContext.jsx';

import SOSListener from './components/SOSListener.jsx';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const RestrictedAuthRoute = ({ children }) => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const location = useLocation();
  const showNavigation = !['/login', '/signup', '/check-in'].includes(location.pathname);

  return (
    <div className="app-shell">
      <SOSListener />
      {showNavigation && <NavigationBar />}
      <main className="app-content">
        <Routes>
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            }
          />
          <Route
            path="/login"
            element={
              <RestrictedAuthRoute>
                <Login />
              </RestrictedAuthRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <RestrictedAuthRoute>
                <Signup />
              </RestrictedAuthRoute>
            }
          />
          <Route path="/check-in" element={<CheckInPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;





