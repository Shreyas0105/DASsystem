const severityColors = {
  low: '#10b981',
  moderate: '#f59e0b',
  high: '#ef4444',
  critical: '#dc2626'
};

const AlertBanner = ({ alert }) => {
  if (!alert) {
    return (
      <section className="card alert-card neutral">
        <h2>No Active Alerts</h2>
        <p className="muted-text">Stay prepared and keep an eye on official advisories.</p>
      </section>
    );
  }

  const severityColor = severityColors[alert.severity] || severityColors.moderate;

  return (
    <section className="card alert-card" style={{ borderColor: severityColor }}>
      <header className="alert-header">
        <span className="alert-severity" style={{ backgroundColor: severityColor }}>
          {alert.severity.toUpperCase()}
        </span>
        <div>
          <h2>{alert.title}</h2>
          <p className="muted-text">{alert.type.toUpperCase()} ALERT</p>
        </div>
      </header>
      <p className="alert-message">{alert.message}</p>
      {alert.instructions?.length > 0 && (
        <div className="alert-instructions">
          <h3>Immediate Actions</h3>
          <ul>
            {alert.instructions.map((instruction, idx) => (
              <li key={idx}>{instruction}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default AlertBanner;





