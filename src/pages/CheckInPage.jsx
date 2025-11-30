import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const CheckInPage = () => {
  const [searchParams] = useSearchParams();
  const [alertId, setAlertId] = useState(searchParams.get('alertId') || '');
  const [recipientId, setRecipientId] = useState('');
  const [status, setStatus] = useState('');
  const [shareLocation, setShareLocation] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Simulate location if enabled
      const locationData = shareLocation ? { lat: 12.9716, lng: 77.5946 } : null;

      const response = await fetch(`/api/alerts/${alertId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId,
          response: status,
          location: locationData
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✅ Status updated successfully! Stay safe.');
      } else {
        setMessage(`❌ Error: ${data.message || 'Failed to update status.'}`);
      }
    } catch (error) {
      setMessage('❌ Error: Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="check-in-container">
      <div className="card check-in-card">
        <h1 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Safety Check-In</h1>
        <p className="muted-text" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          Please confirm your safety status during this emergency.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={alertId}
            onChange={(e) => setAlertId(e.target.value)}
            className="input-field"
            placeholder="Alert ID (from message)"
            required
          />

          <input
            type="text"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            className="input-field"
            placeholder="Your Name or ID"
            required
          />

          <label className="muted-text" style={{ display: 'block', marginBottom: '0.5rem' }}>Current Status</label>
          <div className="status-grid">
            <button
              type="button"
              onClick={() => setStatus('S')}
              className={`status-btn safe ${status === 'S' ? 'active' : ''}`}
            >
              <span className="status-icon">🟢</span>
              <span>I am Safe</span>
            </button>
            <button
              type="button"
              onClick={() => setStatus('H')}
              className={`status-btn help ${status === 'H' ? 'active' : ''}`}
            >
              <span className="status-icon">🔴</span>
              <span>Need Help</span>
            </button>
            <button
              type="button"
              onClick={() => setStatus('C')}
              className={`status-btn ${status === 'C' ? 'active' : ''}`}
            >
              <span className="status-icon">🔵</span>
              <span>Received</span>
            </button>
          </div>

          <div className="location-toggle" onClick={() => setShareLocation(!shareLocation)}>
            <div className={`toggle-switch ${shareLocation ? 'on' : ''}`}>
              <div className="toggle-knob"></div>
            </div>
            <span style={{ fontSize: '0.9rem' }}>Share my current location</span>
          </div>

          <button
            type="submit"
            disabled={loading || !status}
            className="primary-button"
            style={{ width: '100%', opacity: loading || !status ? 0.7 : 1 }}
          >
            {loading ? 'Updating...' : 'Submit Status'}
          </button>
        </form>

        {message && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            borderRadius: '12px',
            background: message.includes('Error') ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
            textAlign: 'center',
            border: `1px solid ${message.includes('Error') ? 'rgba(239, 68, 68, 0.4)' : 'rgba(34, 197, 94, 0.4)'}`
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckInPage;
