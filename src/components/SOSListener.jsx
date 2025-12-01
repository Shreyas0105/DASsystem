import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOSListener = () => {
    const [sosActive, setSosActive] = useState(false);
    const audioContextRef = useRef(null);
    const socketRef = useRef(null);

    useEffect(() => {
        socketRef.current = io(import.meta.env.VITE_API_URL || '/', { transports: ['websocket', 'polling'] });

        socketRef.current.on('alert:sos', () => {
            console.log('🚨 SOS Signal Received!');
            setSosActive(true);
            playSOSPattern();

            // Auto-dismiss visual alert after 10 seconds
            setTimeout(() => setSosActive(false), 10000);
        });

        return () => {
            socketRef.current?.disconnect();
            stopSOSPattern();
        };
    }, []);

    const playSOSPattern = () => {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!audioContextRef.current) {
            audioContextRef.current = new AudioContext();
        }

        const context = audioContextRef.current;
        if (context.state === 'suspended') {
            context.resume();
        }

        const now = context.currentTime;

        // Simple SOS pattern: 3 short, 3 long, 3 short
        const pattern = [
            0.1, 0.1, 0.1, // Short
            0.3, 0.3, 0.3, // Long
            0.1, 0.1, 0.1  // Short
        ];

        let startTime = now;

        pattern.forEach((duration, i) => {
            const oscillator = context.createOscillator();
            const gain = context.createGain();

            oscillator.type = 'square';
            oscillator.frequency.value = 880; // High pitch alert

            oscillator.connect(gain);
            gain.connect(context.destination);

            oscillator.start(startTime);
            oscillator.stop(startTime + duration);

            // Gap between beeps
            startTime += duration + 0.1;
        });
    };

    const stopSOSPattern = () => {
        if (audioContextRef.current) {
            audioContextRef.current.close().catch(() => { });
            audioContextRef.current = null;
        }
    };

    if (!sosActive) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(220, 38, 38, 0.9)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            animation: 'pulse 1s infinite'
        }}>
            <h1 style={{ fontSize: '5rem', margin: 0 }}>SOS</h1>
            <h2 style={{ fontSize: '2rem' }}>EMERGENCY SIGNAL RECEIVED</h2>
            <button
                onClick={() => {
                    setSosActive(false);
                    stopSOSPattern();
                }}
                style={{
                    marginTop: '2rem',
                    padding: '1rem 2rem',
                    fontSize: '1.5rem',
                    color: 'red',
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer'
                }}
            >
                DISMISS
            </button>
            <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.8; }
          100% { opacity: 1; }
        }
      `}</style>
        </div>
    );
};

export default SOSListener;
