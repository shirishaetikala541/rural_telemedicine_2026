import axios from 'axios';

async function testMobileLogin() {
    try {
        const payload = {
            email: '9492448308',
            password: '12345678' 
        };
        console.log(`Sending Payload:`, payload);
        const { data } = await axios.post('http://localhost:5000/api/auth/login', payload);
        console.log('SUCCESS:', data);
    } catch (err) {
        console.error('ERROR RESPONSE:', err.response?.data || err.message);
    }
}

testMobileLogin();
