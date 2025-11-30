# DAS (Disaster Alert System)

DAS is a tsunami-themed full-stack web application that delivers real-time disaster alerts, evacuation guidance, SOS beaconing, and emergency contact information for India.

## Features

- Secure signup/login with JWT authentication stored in MongoDB
- Admin console to broadcast alerts with severity, instructions, and linked safe zones
- Real-time alert delivery with Socket.IO and audible attention tone
- Interactive India map with live user positioning, safe shelters, and guidance overlays
- SOS beacon that plays Morse-code style alarm tone and highlights broadcast
- Preparedness checklists and emergency contact directory curated for Indian coastal regions

## Tech Stack

- **Frontend**: React, Vite, React Router, React Leaflet
- **Backend**: Node.js, Express, Socket.IO
- **Database**: MongoDB with Mongoose ODM

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `env.example` to `.env` and configure MongoDB & JWT secrets.
3. Start development servers (backend + frontend):
   ```bash
   npm run dev
   ```
   - API served on `http://localhost:5000`
   - Frontend served on `http://localhost:5173`
4. Build production bundle:
   ```bash
   npm run build
   npm start
   ```

### Default Safe Zones

On first run the backend seeds representative Indian coastal shelters so the map and guidance panel work immediately. Manage additional shelters via the admin console.

## Notes

- The map centres on India and requests browser geolocation to personalize routing.
- SOS tone relies on browser Audio APIs; grant sound permissions when prompted.
- Replace the development JWT secret before deploying to production.

