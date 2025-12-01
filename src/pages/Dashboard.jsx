import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import AlertBanner from '../components/AlertBanner.jsx';
import EvacuationMap from '../components/EvacuationMap.jsx';
import GuidancePanel from '../components/GuidancePanel.jsx';
import PrecautionList from '../components/PrecautionList.jsx';
import EmergencyContacts from '../components/EmergencyContacts.jsx';
import SOSButton from '../components/SOSButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Dashboard = () => {
  const { token } = useAuth();
  const [currentAlert, setCurrentAlert] = useState(null);
  const [safeZones, setSafeZones] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [precautions, setPrecautions] = useState([]);
  const [userPosition, setUserPosition] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [isBeeping, setIsBeeping] = useState(false);
  const audioRef = useRef(null);
  const socketRef = useRef(null);

  const authHeaders = useMemo(() => (token ? { headers: { Authorization: `Bearer ${token}` } } : {}), [token]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [alertRes, zoneRes, contactRes, precautionRes] = await Promise.all([
          axios.get('/api/alerts/latest', authHeaders),
          axios.get('/api/safe-zones', authHeaders),
          axios.get('/api/info/emergency-contacts', authHeaders),
          axios.get('/api/info/precautions', authHeaders)
        ]);

        setCurrentAlert(alertRes.data);
        setSafeZones(zoneRes.data);
        setContacts(contactRes.data);
        setPrecautions(precautionRes.data);
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      }
    };

    fetchInitialData();
  }, [authHeaders]);

  useEffect(() => {
    if (!selectedZone && safeZones.length > 0) {
      setSelectedZone(safeZones[0]);
    }
  }, [safeZones, selectedZone]);

  const [audioEnabled, setAudioEnabled] = useState(false);

  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_API_URL || '/', { transports: ['websocket', 'polling'] });

    socketRef.current.on('alert:new', (alert) => {
      setCurrentAlert(alert);
      setSelectedZone(alert.safeZones?.[0] || null);
      if (audioEnabled) {
        triggerBeep();
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [audioEnabled]);

  const enableAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    context.resume().then(() => {
      audioRef.current = context;
      setAudioEnabled(true);
      // Play a silent sound to unlock iOS/Chrome
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = 0;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(0);
      oscillator.stop(0.1);
    });
  };

  const triggerBeep = () => {
    try {
      if (audioRef.current && audioRef.current.state === 'suspended') {
        audioRef.current.resume();
      }

      if (!audioRef.current) {
        return; // Audio not enabled
      }

      const context = audioRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'triangle';
      oscillator.frequency.value = 660;
      gain.gain.value = 0.0001;

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      gain.gain.exponentialRampToValueAtTime(0.4, context.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1);
      oscillator.stop(context.currentTime + 1.2);

    } catch (error) {
      console.warn('Unable to play alert tone:', error.message);
    }

    setIsBeeping(true);
    setTimeout(() => setIsBeeping(false), 1200);
  };

  const handleSOS = () => {
    if (audioEnabled) {
      triggerBeep();
    }
  };

  return (
    <div className="dashboard-grid">
      {!audioEnabled && (
        <div className="audio-banner" style={{ gridColumn: '1 / -1', background: '#3b82f6', color: 'white', padding: '1rem', textAlign: 'center', borderRadius: '0.5rem', marginBottom: '1rem' }}>
          <p style={{ marginBottom: '0.5rem' }}>Enable audio to receive emergency alerts.</p>
          <button onClick={enableAudio} style={{ background: 'white', color: '#3b82f6', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.25rem', cursor: 'pointer', fontWeight: 'bold' }}>
            Enable Audio Monitoring
          </button>
        </div>
      )}
      <AlertBanner alert={currentAlert} />
      <EvacuationMap
        safeZones={safeZones}
        userPosition={userPosition}
        onUserPositionChange={setUserPosition}
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
      />
      <GuidancePanel userLocation={userPosition} selectedZone={selectedZone} />
      <PrecautionList guides={precautions} activeType={currentAlert?.type} />
      <EmergencyContacts contacts={contacts} />
      <SOSButton onTrigger={handleSOS} />
      {isBeeping && <div className="beep-indicator">Broadcasting emergency tone…</div>}
    </div>
  );
};

export default Dashboard;

