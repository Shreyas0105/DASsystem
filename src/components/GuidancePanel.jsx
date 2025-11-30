const toRadians = (value) => (value * Math.PI) / 180;

const haversineDistance = (from, to) => {
  if (!from || !to) return null;

  const R = 6371; // km
  const dLat = toRadians(to.lat - from.lat);
  const dLon = toRadians(to.lng - from.lng);

  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const bearing = (from, to) => {
  if (!from || !to) return null;

  const y = Math.sin(toRadians(to.lng - from.lng)) * Math.cos(toRadians(to.lat));
  const x =
    Math.cos(toRadians(from.lat)) * Math.sin(toRadians(to.lat)) -
    Math.sin(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.cos(toRadians(to.lng - from.lng));
  const brng = Math.atan2(y, x);
  return ((brng * 180) / Math.PI + 360) % 360;
};

const bearingToDirection = (angle) => {
  if (angle === null) return null;

  const directions = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  const index = Math.round(angle / 45) % 8;
  return directions[index];
};

const GuidancePanel = ({ userLocation, selectedZone }) => {
  if (!selectedZone) {
    return (
      <section className="card guidance-card">
        <h2>Evacuation Guidance</h2>
        <p className="muted-text">Select a safe zone on the map to get turn-by-turn guidance.</p>
      </section>
    );
  }

  const distance = haversineDistance(userLocation, selectedZone.coordinates);
  const heading = bearing(userLocation, selectedZone.coordinates);
  const direction = bearingToDirection(heading);

  return (
    <section className="card guidance-card">
      <h2>Navigate to Safety</h2>
      <div className="guidance-meta">
        <h3>{selectedZone.name}</h3>
        <p className="muted-text">{selectedZone.address}</p>
        {typeof distance === 'number' && (
          <p>
            Distance: <strong>{distance.toFixed(2)} km</strong>
          </p>
        )}
        {direction && (
          <p>
            General direction: <strong>{direction}</strong>
          </p>
        )}
      </div>
      <ol className="guidance-steps">
        <li>Move steadily towards higher ground away from the shoreline.</li>
        <li>Avoid bridges or low-lying roads that could be compromised.</li>
        <li>
          Follow evacuation signage and coordinate with local responders when you arrive at {selectedZone.name}.
        </li>
      </ol>
      <p className="muted-text">Share your live location with responders for faster assistance.</p>
    </section>
  );
};

export default GuidancePanel;





