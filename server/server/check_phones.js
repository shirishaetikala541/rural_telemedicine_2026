import mongoose from 'mongoose';

mongoose.connect('mongodb://localhost:27017/rural_telemedicine').then(async () => {
  try {
    const users = await mongoose.connection.collection('users').find({}).toArray();
    console.log('--- ALL USERS PHONE LOOKUP ---');
    users.forEach(u => {
      console.log(`Name: ${u.name} | Role: ${u.role} | Phone: ${u.phone || 'UNDEFINED'}`);
    });
    console.log('------------------------------');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
