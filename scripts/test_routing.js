const axios = require('axios');

async function testRouting() {
    try {
        const response = await axios.post('http://localhost:5000/api/routes/optimize', {
            origin: { lat: 12.9716, lng: 77.5946 }, // Bangalore
            destination: { lat: 13.3525, lng: 74.7028 } // Udupi
        });

        console.log('✅ Routing API Test Passed');
        console.log('Distance:', response.data.metadata.distance);
        console.log('Duration:', response.data.metadata.duration);
        console.log('Path points:', response.data.path.length);
    } catch (error) {
        console.error('❌ Routing API Test Failed:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

testRouting();
