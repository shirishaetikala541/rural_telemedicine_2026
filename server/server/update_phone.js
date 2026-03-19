import mongoose from 'mongoose';

mongoose.connect('mongodb://localhost:27017/rural_telemedicine').then(async () => {
  try {
    const result = await mongoose.connection.collection('users').updateOne(
      { name: 'prabhakar' },
      { $set: { phone: '+919666124080' } }
    );
    
    console.log(`Updated phone to Twilio Standard E.164 (+91...). Modified count: ${result.modifiedCount}`);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
