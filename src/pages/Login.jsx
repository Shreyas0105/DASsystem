import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axios.post('/api/auth/login', form);
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      console.error('Login Error:', err);
      let msg = 'Unable to login. Try again later.';
      if (err.response) {
        // Server responded with a status code outside 2xx
        msg = err.response.data?.message || `Server Error: ${err.response.status}`;
      } else if (err.request) {
        // Request was made but no response received
        msg = 'Network Error: Unable to reach the server. Please check your connection.';
      } else {
        // Something happened in setting up the request
        msg = err.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Welcome Back</h1>
        <p className="muted-text">Log in to access live evacuation intelligence.</p>
        <input
          className="input-field"
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          className="input-field"
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Authenticating…' : 'Login'}
        </button>
        <p className="muted-text">
          New responder? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;





