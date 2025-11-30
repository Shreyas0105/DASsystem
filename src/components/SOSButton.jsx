import { useMemo, useRef, useState } from 'react';
import axios from 'axios';

const SOSButton = ({ onTrigger }) => {
  const [isActive, setIsActive] = useState(false);
  const audioContextRef = useRef(null);
  const timeoutRef = useRef();

  const ensureContext = () => {
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
    }

    return audioContextRef.current;
  };

  const pattern = useMemo(() => {
    // SOS pattern: three short, three long, three short (in ms)
    return [
      { duration: 150, gap: 100 },
      { duration: 150, gap: 100 },
      { duration: 150, gap: 250 },
      { duration: 400, gap: 150 },
      { duration: 400, gap: 150 },
      { duration: 400, gap: 250 },
      { duration: 150, gap: 100 },
      { duration: 150, gap: 100 },
      { duration: 150, gap: 0 }
    ];
  }, []);

  const stopPattern = () => {
    const context = audioContextRef.current;
    if (context) {
      context.close().catch(() => { });
      audioContextRef.current = null;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setIsActive(false);
  };

  const playPattern = () => {
    const context = ensureContext();
    const now = context.currentTime;

    pattern.reduce((acc, step) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      oscillator.type = 'square';
      oscillator.frequency.value = 880;
      gainNode.gain.setValueAtTime(0.0001, acc.startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.4, acc.startTime + 0.01);
      gainNode.gain.setValueAtTime(0.35, acc.startTime + step.duration / 1000);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, acc.startTime + step.duration / 1000 + 0.05);

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.start(acc.startTime);
      oscillator.stop(acc.startTime + step.duration / 1000 + 0.05);

      const nextStart = acc.startTime + (step.duration + step.gap) / 1000;
      return { startTime: nextStart };
    }, { startTime: now });

    timeoutRef.current = setTimeout(() => {
      stopPattern();
    }, pattern.reduce((total, step) => total + step.duration + step.gap, 0) + 200);
  };

  const handleClick = async () => {
    if (isActive) {
      stopPattern();
      return;
    }

    setIsActive(true);
    // Local feedback immediately
    playPattern();

    try {
      // Broadcast to everyone else
      await axios.post('/api/alerts/sos');
    } catch (error) {
      console.error('Failed to broadcast SOS:', error);
    }

    if (onTrigger) {
      onTrigger();
    }
  };

  return (
    <section className="card sos-card">
      <h2>SOS Emergency Beacon</h2>
      <p className="muted-text">Use only in emergencies to broadcast your location and emit an audible alert.</p>
      <button
        type="button"
        className={`primary-button sos-button ${isActive ? 'active' : ''}`}
        onClick={handleClick}
      >
        {isActive ? 'Stop SOS' : 'Activate SOS Beacon'}
      </button>
    </section>
  );
};

export default SOSButton;





