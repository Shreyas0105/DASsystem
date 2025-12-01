const dotenv = require('dotenv');
dotenv.config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const infoRoutes = require('./routes/infoRoutes');
const safeZoneRoutes = require('./routes/safeZoneRoutes');
const buildAlertRoutes = require('./routes/alertRoutes');
const routingRoutes = require('./routes/routingRoutes');
const seedSafeZones = require('./utils/seedSafeZones');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  await connectDB(process.env.MONGO_URI);
  await seedSafeZones();
}

bootstrap().catch((error) => {
  console.error('Failed to bootstrap application:', error);
  process.exit(1);
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/info', infoRoutes);
app.use('/api/safe-zones', safeZoneRoutes);
app.use('/api/routes', routingRoutes);
app.use('/api/alerts', buildAlertRoutes(io));

if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));

  app.get('(.*)', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const serverInstance = server.listen(PORT, () => {
  console.log(`🚨 Disaster Alert Server listening on port ${PORT}`);
});

serverInstance.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ ERROR: Port ${PORT} is already in use!`);
    console.error(`👉 You likely have another instance of the server running.`);
    console.error(`   Please close other terminal windows or stop the other process.\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

const gracefulShutdown = () => {
  console.log('🛑 Received kill signal, shutting down gracefully');
  serverInstance.close(() => {
    console.log('✅ Closed out remaining connections');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('❌ Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);





