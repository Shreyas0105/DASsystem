import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

const defaultForm = {
  title: '',
  type: 'tsunami',
  severity: 'high',
  message: '',
  instructions: '',

  safeZoneIds: [],
  channels: []
};

const Admin = () => {
  const { token } = useAuth();
  const [form, setForm] = useState(defaultForm);
  const [safeZones, setSafeZones] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState({ message: '', tone: 'info' });
  const [loading, setLoading] = useState(false);

  const authHeaders = useMemo(() => (token ? { headers: { Authorization: `Bearer ${token}` } } : {}), [token]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zoneRes, alertRes] = await Promise.all([
          axios.get('/api/safe-zones', authHeaders),
          axios.get('/api/alerts', authHeaders)
        ]);

        setSafeZones(zoneRes.data);
        setAlerts(alertRes.data);
      } catch (error) {
        console.error('Failed to load admin data', error);
        setStatus({ message: 'Unable to load data. Check your connection.', tone: 'error' });
      }
    };

    fetchData();
  }, [authHeaders]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSafeZoneToggle = (zoneId) => {
    setForm((prev) => ({
      ...prev,
      safeZoneIds: prev.safeZoneIds.includes(zoneId)
        ? prev.safeZoneIds.filter((id) => id !== zoneId)
        : [...prev.safeZoneIds, zoneId]
    }));
  };

  const handleChannelToggle = (channel) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ message: '', tone: 'info' });
    setLoading(true);

    try {
      const payload = {
        title: form.title,
        type: form.type,
        severity: form.severity,
        message: form.message,
        instructions: form.instructions
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),

        safeZoneIds: form.safeZoneIds,
        channels: form.channels
      };

      const { data } = await axios.post('/api/alerts', payload, authHeaders);
      setAlerts((prev) => [data.alert, ...prev]);
      setForm(defaultForm);
      setStatus({ message: 'Alert broadcast successfully.', tone: 'success' });
    } catch (error) {
      setStatus({ message: error.response?.data?.message || 'Failed to broadcast alert.', tone: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      <section className="card admin-card">
        <h1>Broadcast Disaster Alert</h1>
        <p className="muted-text">Push real-time instructions to every connected user.</p>
        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="muted-text" htmlFor="title">
            Alert Title
          </label>
          <input
            id="title"
            name="title"
            className="input-field"
            placeholder="Example: Tsunami warning for Chennai"
            value={form.title}
            onChange={handleChange}
            required
          />
          <div className="form-row">
            <div>
              <label className="muted-text" htmlFor="type">
                Disaster Type
              </label>
              <select id="type" name="type" className="input-field" value={form.type} onChange={handleChange}>
                <option value="tsunami">Tsunami</option>
                <option value="cyclone">Cyclone</option>
                <option value="flood">Flood</option>
                <option value="earthquake">Earthquake</option>
                <option value="landslide">Landslide</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="muted-text" htmlFor="severity">
                Severity
              </label>
              <select
                id="severity"
                name="severity"
                className="input-field"
                value={form.severity}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <label className="muted-text" htmlFor="message">
            Alert Message
          </label>
          <textarea
            id="message"
            name="message"
            className="input-field"
            rows="4"
            placeholder="Describe the situation and critical updates."
            value={form.message}
            onChange={handleChange}
            required
          />
          <label className="muted-text" htmlFor="instructions">
            Step-by-step Instructions (one per line)
          </label>
          <textarea
            id="instructions"
            name="instructions"
            className="input-field"
            rows="5"
            placeholder={'Move to higher ground immediately\nCarry emergency kits\nAssist neighbors if safe'}
            value={form.instructions}
            onChange={handleChange}
          />
          <div className="channel-selector">
            <h2>Dissemination Channels</h2>
            <p className="muted-text">Select channels to broadcast this alert.</p>
            <div className="channel-grid">
              {['sms', 'email', 'voice', 'siren'].map((channel) => (
                <label key={channel} className={`channel-chip ${form.channels.includes(channel) ? 'selected' : ''}`}>
                  <input
                    type="checkbox"
                    checked={form.channels.includes(channel)}
                    onChange={() => handleChannelToggle(channel)}
                  />
                  <span>{channel.toUpperCase()}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="safezone-selector">
            <h2>Attach Safe Zones</h2>
            <p className="muted-text">Select the shelters relevant for this alert.</p>
            <div className="safezone-grid">
              {safeZones.map((zone) => (
                <label key={zone.id} className={`safezone-chip ${form.safeZoneIds.includes(zone.id) ? 'selected' : ''}`}>
                  <input
                    type="checkbox"
                    checked={form.safeZoneIds.includes(zone.id)}
                    onChange={() => handleSafeZoneToggle(zone.id)}
                  />
                  <span>{zone.name}</span>
                </label>
              ))}
            </div>
          </div>
          {status.message && <p className={`status-text ${status.tone}`}>{status.message}</p>}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Broadcasting…' : 'Broadcast Alert'}
          </button>
        </form>
      </section>
      <section className="card admin-history">
        <h2>Recent Broadcasts</h2>
        <div className="alert-history">
          {alerts.map((alert) => (
            <article key={alert.id} className="history-item">
              <header>
                <strong>{alert.title}</strong>
                <span className={`severity-tag ${alert.severity}`}>{alert.severity.toUpperCase()}</span>
              </header>
              <p className="muted-text">{new Date(alert.createdAt).toLocaleString()}</p>
              <p>{alert.message}</p>
              {alert.channels && alert.channels.length > 0 && (
                <div className="alert-channels">
                  <small>Channels: {alert.channels.join(', ')}</small>
                </div>
              )}
              {alert.recipientStatus && (
                <div className="alert-stats">
                  <div className="stat-pill">
                    <span className="label">Confirmed</span>
                    <span className="value">{alert.recipientStatus.filter(s => s.status === 'confirmed' || s.response === 'C').length}</span>
                  </div>
                  <div className="stat-pill">
                    <span className="label">Safe</span>
                    <span className="value success">{alert.recipientStatus.filter(s => s.response === 'S').length}</span>
                  </div>
                  <div className="stat-pill">
                    <span className="label">Help</span>
                    <span className="value danger">{alert.recipientStatus.filter(s => s.response === 'H').length}</span>
                  </div>
                </div>
              )}
            </article>
          ))}
          {alerts.length === 0 && <p className="muted-text">No alerts broadcast yet.</p>}
        </div>
      </section>
    </div>
  );
};

export default Admin;

