const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testFrontendFlow() {
    try {
        // 1. Register/Login Admin
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: 'frontend_admin@example.com',
                password: 'password123'
            });
            token = loginRes.data.token;
            console.log('✅ Logged in as admin');
        } catch (err) {
            try {
                const registerRes = await axios.post(`${API_URL}/auth/signup`, {
                    name: 'Frontend Admin',
                    email: 'frontend_admin@example.com',
                    password: 'password123',
                    role: 'admin'
                });
                token = registerRes.data.token;
                console.log('✅ Registered admin user');
            } catch (regErr) {
                console.error('❌ Registration failed:', regErr.response?.data || regErr.message);
                process.exit(1);
            }
        }

        const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

        // 2. Fetch Safe Zones (mimic Admin.jsx)
        const zoneRes = await axios.get(`${API_URL}/safe-zones`, authHeaders);
        const safeZones = zoneRes.data;
        console.log(`✅ Fetched ${safeZones.length} safe zones`);

        // 3. Construct Payload (mimic Admin.jsx)
        const form = {
            title: 'Frontend Flow Test',
            type: 'tsunami',
            severity: 'high',
            message: 'Testing exact frontend payload structure.',
            instructions: 'Run\nHide\nTell',
            safeZoneIds: safeZones.length > 0 ? [safeZones[0].id] : []
        };

        const payload = {
            title: form.title,
            type: form.type,
            severity: form.severity,
            message: form.message,
            instructions: form.instructions
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
            safeZoneIds: form.safeZoneIds
        };

        console.log('Payload:', JSON.stringify(payload, null, 2));

        // 4. Broadcast
        const broadcastRes = await axios.post(`${API_URL}/alerts`, payload, authHeaders);
        console.log('✅ Alert broadcasted:', broadcastRes.data);

    } catch (error) {
        console.error('❌ Error Message:', error.message);
        if (error.response) {
            console.error('❌ Error Data:', JSON.stringify(error.response.data, null, 2));
            console.error('❌ Error Status:', error.response.status);
        }
    }
}

testFrontendFlow();
