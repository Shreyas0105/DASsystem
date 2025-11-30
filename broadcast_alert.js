const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function broadcast() {
    try {
        // 1. Login or Register Admin
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: 'admin@example.com',
                password: 'password123'
            });
            token = loginRes.data.token;
            console.log('✅ Logged in as admin. Token:', token);
        } catch (err) {
            if (err.response && err.response.status === 401) {
                // Wrong password or user doesn't exist?
                // Let's try to register
                try {
                    const registerRes = await axios.post(`${API_URL}/auth/signup`, {
                        name: 'Admin User',
                        email: 'admin@example.com',
                        password: 'password123',
                        role: 'admin'
                    });
                    token = registerRes.data.token;
                    console.log('✅ Registered admin user. Token:', token);
                } catch (regErr) {
                    console.error('❌ Registration failed:', regErr.response?.data || regErr.message);
                    process.exit(1);
                }
            } else {
                // Maybe user doesn't exist
                try {
                    const registerRes = await axios.post(`${API_URL}/auth/signup`, {
                        name: 'Admin User',
                        email: 'admin@example.com',
                        password: 'password123',
                        role: 'admin'
                    });
                    token = registerRes.data.token;
                    console.log('✅ Registered admin user. Token:', token);
                } catch (regErr) {
                    console.error('❌ Login failed and Registration failed:', regErr.response?.data || regErr.message);
                    process.exit(1);
                }
            }
        }

        // 2. Broadcast Alert
        const alertPayload = {
            title: 'Test Alert from Script',
            type: 'flood',
            severity: 'high',
            message: 'This is a test alert broadcasted via script.',
            instructions: ['Stay calm', 'Wait for updates'],
            safeZoneIds: []
        };

        const broadcastRes = await axios.post(`${API_URL}/alerts`, alertPayload, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Alert broadcasted:', broadcastRes.data);

    } catch (error) {
        console.error('❌ Error Message:', error.message);
        if (error.response) {
            console.error('❌ Error Data:', JSON.stringify(error.response.data, null, 2));
            console.error('❌ Error Status:', error.response.status);
        }
    }
}

broadcast();
