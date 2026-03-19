import twilio from 'twilio';

// ==========================================================
// ⚠️ REPLACE THESE 3 VALUES WITH YOUR REAL TWILIO CREDENTIALS
// ==========================================================
const TWILIO_ACCOUNT_SID = 'ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';
const TWILIO_AUTH_TOKEN = 'your_auth_token_here';
const TWILIO_PHONE_NUMBER = '+1234567890'; // Your Twilio Sender Number

// The phone number you want to SEND the SMS to (must be verified if on a trial string)
const DESTINATION_NUMBER = '+10987654321'; 

console.log('--- Starting Standalone Twilio SMS Test ---');

async function testSMS() {
  if (TWILIO_ACCOUNT_SID.startsWith('ACXXXX')) {
    console.error('❌ ERROR: You must replace the dummy ACXXXX credentials with your real keys before running this script.');
    return;
  }

  try {
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    
    console.log(`Attempting to send an SMS from ${TWILIO_PHONE_NUMBER} to ${DESTINATION_NUMBER}...`);
    
    const messageResponse = await client.messages.create({
      body: 'Hello from RuralCare! This is a test SMS.',
      from: TWILIO_PHONE_NUMBER,
      to: DESTINATION_NUMBER
    });

    console.log(`✅ SUCCESS! SMS sent to ${DESTINATION_NUMBER}. Message SID: ${messageResponse.sid}`);
    
  } catch (error) {
    console.error(`❌ TWILIO ERROR:`, error.message);
    console.error(`\n-- TROUBLESHOOTING GUIDE --`);
    
    if (error.message.includes('Authentication Error')) {
      console.error('Your ACCOUNT_SID or AUTH_TOKEN is incorrect.');
    } else if (error.message.includes('unverified')) {
      console.error('Twilio Trial Accounts can ONLY send SMS to phone numbers you have explicitly verified in your Twilio Console (Under Phone Numbers -> Verified Caller IDs). Verify your destination number.');
    } else if (error.message.includes('valid phone number')) {
      console.error('Ensure phone numbers include the country code (e.g., +1 for US, +91 for India).');
    }
  }
}

testSMS();
