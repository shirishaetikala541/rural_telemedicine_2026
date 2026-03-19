import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('[EMAIL WARNING] EMAIL_USER or EMAIL_PASS is missing in .env. Email will fail to send.');
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `Rural Telemedicine Network <${process.env.EMAIL_USER || 'no-reply@telemedicine.com'}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL SUCCESS] Gmail sent to ${options.email} - Message ID: ${info.messageId}`);
    
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send Gmail to ${options.email}:`, error.message);
  }
};

export default sendEmail;
