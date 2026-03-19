import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

mongoose.connect('mongodb://localhost:27017/rural_telemedicine').then(async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash('password123', salt);
    
    const result = await mongoose.connection.collection('users').updateOne(
      { email: 'abhikotagiri789@gmail.com' },
      { $set: { password: newHash } }
    );
    
    console.log(`Password reset to 'password123'. Modified count: ${result.modifiedCount}`);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
