import cron from 'node-cron';
import Reminder from '../models/Reminder.js';
import User from '../models/User.js';
import sendSMS from './sendSMS.js';

// Run every hour at minute 0
export const startCronJobs = () => {
  cron.schedule('0 * * * *', async () => {
    console.log('[CRON] Checking for medicine reminders...');
    try {
      const now = new Date();
      const reminders = await Reminder.find({ isActive: true }).populate('patient');
      
      for (let reminder of reminders) {
        if (now < reminder.startDate || now > reminder.endDate) continue;
        
        let shouldSend = false;
        const currentHourStr = now.getHours().toString().padStart(2, '0') + ':00';
        
        // Allow flexible format matching (like "09:00" vs "9:00 AM")
        const amPmTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        if (reminder.times.includes(currentHourStr) || reminder.times.includes(amPmTime)) {
          shouldSend = true;
        }

        if (shouldSend && reminder.patient && reminder.patient.phone) {
          const message = `Health Reminder: Please take your medicine ${reminder.medicineName} (${reminder.dosage}) now.`;
          await sendSMS(reminder.patient.phone, message);
          console.log(`[CRON] Sent reminder for ${reminder.medicineName} to ${reminder.patient.name}`);
        }
      }
    } catch (error) {
      console.error('[CRON] Error in reminder job', error);
    }
  });
};
