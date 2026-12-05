import nodemailer from 'nodemailer';
import 'dotenv/config';

const emailConfig = {
  service: 'gmail',
  auth: {
    user: process.env.SMTPUSER,
    pass: process.env.SMTPPASS
  },
  tls: {
    rejectUnauthorized: false
  }
};

const transporter = nodemailer.createTransport(emailConfig);

export default transporter;