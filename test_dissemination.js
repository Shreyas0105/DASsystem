const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testDissemination() {
    try {
        // 1. Login as Admin
        console.log('Logging in as admin...');
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: 'admin@example.com',
                password: 'password123'
            });
            token = loginRes.data.token;
        } catch (err) {
            console.error('Login failed, trying to register...');
            const registerRes = await axios.post(`${API_URL}/auth/signup`, {
                name: 'Admin User',
                email: 'admin@example.com',
                password: 'password123',
                role: 'admin'
            });
            token = registerRes.data.token;
        }
        console.log('✅ Logged in/Registered.');

        // 2. Broadcast Alert with Channels
        console.log('Broadcasting alert with channels...');
        const alertPayload = {
            title: 'Multi-Channel Alert Test',
            type: 'flood',
            severity: 'high',
            message: 'This is a test alert with multiple channels.',
            instructions: ['Check your phone', 'Check your email'],
            safeZoneIds: [],
            channels: ['sms', 'email', 'voice']
        };

        const broadcastRes = await axios.post(`${API_URL}/alerts`, alertPayload, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const alertId = broadcastRes.data.alert.id;
        console.log('✅ Alert broadcasted with ID:', alertId);
        console.log('Channels:', broadcastRes.data.alert.channels);

        // 3. Update Recipient Status
        console.log('Updating recipient status...');
        const recipientId = '+15550199';
        const statusRes = await axios.post(`${API_URL}/alerts/${alertId}/status`, {
            recipientId: recipientId,
            response: 'S' // Safe
        });
        console.log('✅ Status updated:', statusRes.data.message);

        // 4. Get Stats
        console.log('Fetching alert stats...');
        const statsRes = await axios.get(`${API_URL}/alerts/${alertId}/stats`);
        console.log('✅ Stats:', statsRes.data);

        if (statsRes.data.safe === 1 && statsRes.data.totalRecipients === 1) {
            console.log('🎉 Verification Successful!');
        } else {
            console.error('❌ Verification Failed: Stats mismatch.');
        }

    } catch (error) {
        console.error('❌ Error:', error);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('No response received:', error.request);
        } else {
            console.error('Error setting up request:', error.message);
        }
    }
}

testDissemination();
