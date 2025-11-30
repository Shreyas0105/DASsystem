import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const defaultCenter = { lat: 20.5937, lng: 78.9629 };

const createIcon = (color) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C7.52285 2 4 5.52285 4 10C4 15.25 10.4 21.45 11.33 22.36C11.7063 22.724 12.2937 22.724 12.67 22.36C13.6 21.45 20 15.25 20 10C20 5.52285 16.4771 2 12 2Z" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="12" cy="10" r="3" fill="white"/>
    </svg>`
  });

const userIcon = createIcon('#38bdf8');
const safeZoneIcon = createIcon('#22c55e');

const RecenterOnPosition = ({ position }) => {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lng], 6, { duration: 1.25 });
    }
  }, [map, position]);

  return null;
};

const EvacuationMap = ({
  safeZones,
  userPosition,
  onUserPositionChange,
  selectedZone,
  onSelectZone
}) => {
  const [routeData, setRouteData] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  useEffect(() => {
    if (!userPosition && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          onUserPositionChange?.(coords);
        },
        (error) => {
          console.warn('Geolocation error:', error.message);
          onUserPositionChange?.(defaultCenter);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 30_000,
          timeout: 20_000
        }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }

    if (!userPosition) {
      onUserPositionChange?.(defaultCenter);
    }
  }, [userPosition, onUserPositionChange]);

  // Fetch optimized route when user and selected zone are available
  useEffect(() => {
    const fetchRoute = async () => {
      if (userPosition && selectedZone) {
        setLoadingRoute(true);
        try {
          const response = await axios.post('http://localhost:5000/api/routes/optimize', {
            origin: userPosition,
            destination: selectedZone.coordinates
          });
          setRouteData(response.data);
        } catch (error) {
          console.error('Failed to fetch route:', error);
        } finally {
          setLoadingRoute(false);
        }
      } else {
        setRouteData(null);
      }
    };

    fetchRoute();
  }, [userPosition, selectedZone]);

  return (
    <section className="card map-card" style={{ position: 'relative' }}>
      <h2>Live Evacuation Map</h2>

      {routeData && (
        <div className="route-info-panel" style={{
          position: 'absolute',
          top: '80px',
          right: '20px',
          zIndex: 1000,
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '15px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          maxWidth: '250px',
          borderLeft: '4px solid #22c55e'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1a1a1a' }}>⚡ Smart Route Active</h3>
          <div style={{ fontSize: '14px', color: '#4a4a4a', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <span><strong>Distance:</strong> {routeData.metadata.distance}</span>
            <span><strong>Est. Time:</strong> {routeData.metadata.duration}</span>
            <span style={{ color: '#059669' }}><strong>Traffic Avoided:</strong> {routeData.metadata.trafficDelayAvoided}</span>
            <span><strong>Congestion:</strong> {routeData.metadata.congestionLevel}</span>
          </div>
        </div>
      )}

      <div className="map-wrapper">
        <MapContainer center={[defaultCenter.lat, defaultCenter.lng]} zoom={5} scrollWheelZoom className="map-view">
          <TileLayer
            attribution="&copy; <a href='https://www.openstreetmap.org/'>OpenStreetMap</a> contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {userPosition && <RecenterOnPosition position={userPosition} />}
          {userPosition && (
            <>
              <Marker position={[userPosition.lat, userPosition.lng]} icon={userIcon}>
                <Popup>
                  <strong>You are here</strong>
                  <br />
                  Share your live location with responders for assistance.
                </Popup>
              </Marker>
              <Circle center={[userPosition.lat, userPosition.lng]} radius={5000} pathOptions={{ color: '#38bdf8', opacity: 0.3 }} />
            </>
          )}
          {safeZones.map((zone) => (
            <Marker
              key={zone.id}
              position={[zone.coordinates.lat, zone.coordinates.lng]}
              icon={safeZoneIcon}
              eventHandlers={{
                click: () => onSelectZone?.(zone)
              }}
            >
              <Popup>
                <strong>{zone.name}</strong>
                <br />
                {zone.address}
                <br />
                <em>{zone.resources.join(', ')}</em>
              </Popup>
            </Marker>
          ))}

          {/* Render Optimized Route */}
          {routeData && routeData.path && (
            <Polyline
              positions={routeData.path.map(p => [p.lat, p.lng])}
              pathOptions={{ color: '#22c55e', weight: 5, opacity: 0.8, dashArray: '10, 10' }}
            />
          )}

          {/* Fallback straight line if route loading or failed but zone selected */}
          {!routeData && userPosition && selectedZone && (
            <Polyline
              positions={[
                [userPosition.lat, userPosition.lng],
                [selectedZone.coordinates.lat, selectedZone.coordinates.lng]
              ]}
              pathOptions={{ color: '#f97316', weight: 4, opacity: 0.5, dashArray: '5, 10' }}
            />
          )}
        </MapContainer>
      </div>
    </section>
  );
};

export default EvacuationMap;

