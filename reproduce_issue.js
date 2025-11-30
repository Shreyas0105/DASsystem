const { io } = require('socket.io-client');
const axios = require('axios');

const SOCKET_URL = 'http://localhost:5000';
const API_URL = 'http://localhost:5000/api';

// Mock admin login to get token (if needed, but broadcast endpoint needs auth)
// For reproduction, we might need to login as admin first.
// But let's first check if we can connect to socket.

async function test() {
  console.log('Connecting to socket...');
  const socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('✅ Connected to socket:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.error('❌ Connection error:', err.message);
  });

  socket.on('alert:new', (data) => {
    console.log('🔔 Received alert:new event!');
    console.log(JSON.stringify(data, null, 2));
    process.exit(0);
  });

  // Wait for connection
  await new Promise(resolve => setTimeout(resolve, 1000));

  console.log('Waiting for alert...');
  
  // We can manually trigger an alert via API if we want to fully automate it,
  // but for now let's just listen.
  // Or better, let's try to trigger it if we can login.
  // But I don't have admin credentials.
  // I'll just leave it running and ask the user to broadcast, or I can try to register a user and make them admin (if possible)
  // or just rely on the fact that I can see the logs.
}

test();
