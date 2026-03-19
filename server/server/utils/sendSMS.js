import twilio from 'twilio';

const sendSMS = async (to, message) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !twilioNumber) {
    console.warn(`[SMS MOCK] Simulated SMS to ${to}: ${message}`);
    console.warn('Twilio credentials not found in .env. Please add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER to send real SMS alerts.');
    return;
  }

  try {
    const client = twilio(accountSid, authToken);
    
    // Ensure the "to" number is in E.164 format for Twilio
    // Twilio requires an exact format, but we'll prepend '+91' if it's purely digits.
    let formattedTo = to.toString().trim();
    if (!formattedTo.startsWith('+')) {
      formattedTo = '+91' + formattedTo;
    }

    // Twilio requires "whatsapp:" prefix for WhatsApp messages
    const messageResponse = await client.messages.create({
      body: message,
      from: `whatsapp:${twilioNumber}`,
      to: `whatsapp:${formattedTo}`
    });

    console.log(`[TWILIO WHATSAPP SUCCESS] Alert sent successfully to ${to}. Message SID: ${messageResponse.sid}`);
  } catch (error) {
    console.error(`[TWILIO ERROR] Failed to send SMS to ${to}:`, error.message);
  }
};

export default sendSMS;
