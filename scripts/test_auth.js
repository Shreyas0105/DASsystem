const axios = require('axios');

const API_URL = 'http://localhost:5000/api/auth';

async function testAuth() {
    const testUser = {
        name: 'Test User',
        email: `test_${Date.now()}@example.com`,
        password: 'password123'
    };

    console.log('🧪 Testing Authentication...');

    try {
        // 1. Test Signup
        console.log('\n1. Testing Signup...');
        const signupRes = await axios.post(`${API_URL}/signup`, testUser);
        console.log('✅ Signup Successful');
        console.log('Token:', signupRes.data.token ? 'Received' : 'Missing');

        // 2. Test Login
        console.log('\n2. Testing Login...');
        const loginRes = await axios.post(`${API_URL}/login`, {
            email: testUser.email,
            password: testUser.password
        });
        console.log('✅ Login Successful');
        console.log('Token:', loginRes.data.token ? 'Received' : 'Missing');

    } catch (error) {
        console.error('❌ Auth Test Failed');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testAuth();
