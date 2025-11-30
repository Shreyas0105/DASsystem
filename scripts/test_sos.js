const axios = require('axios');

async function testSOS() {
    try {
        console.log('🚨 Testing SOS Broadcast...');
        const response = await axios.post('http://localhost:5000/api/alerts/sos');
        console.log('✅ SOS Broadcast Success:', response.data.message);
    } catch (error) {
        console.error('❌ SOS Broadcast Failed:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

testSOS();
