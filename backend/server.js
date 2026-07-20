import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Ensure the DATABASE_URL and SMTP credentials are provided in .env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false
});

// Utility to create the table if it doesn't exist
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        country VARCHAR(100),
        subject VARCHAR(255) NOT NULL,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
};
initDb();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT, 10),
  secure: parseInt(process.env.SMTP_PORT, 10) === 465,
  family: 4, // Force IPv4 to bypass Render's IPv6 ENETUNREACH issue
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify SMTP connection on startup
if (process.env.SMTP_USER) {
  transporter.verify((error) => {
    if (error) {
      console.error('SMTP connection failed:', error.message);
    } else {
      console.log('SMTP server is ready to send emails');
    }
  });
}

app.post('/api/newsletter', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  
  try {
    await pool.query(
      `INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING`,
      [email]
    );
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/contact', async (req, res) => {
  const { fullName, email, phone, country, subject, message } = req.body;

  if (!fullName || !email || !phone || !subject) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Insert into Neon PostgreSQL
    const result = await pool.query(
      `INSERT INTO contact_submissions (full_name, email, phone, country, subject, message) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [fullName, email, phone, country, subject, message]
    );

    // 2. Send Email to Admin
    const adminMailOptions = {
      from: `"BuildHive Contact Form" <${process.env.SMTP_USER}>`,
      to: process.env.RECEIVER_EMAIL && process.env.RECEIVER_EMAIL !== 'where_to_send_leads@company.com' 
            ? process.env.RECEIVER_EMAIL 
            : process.env.SMTP_USER,
      subject: `New Lead: ${subject}`,
      text: `
        You have a new contact submission!

        Name: ${fullName}
        Email: ${email}
        Phone: ${phone}
        Country: ${country || 'N/A'}
        Subject: ${subject}

        Message:
        ${message}
      `,
    };

    // 3. Send Auto-Reply to the User
    const userMailOptions = {
      from: `"BuildHive Team" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Thank you for reaching out to BuildHive!`,
      text: `
        Hi ${fullName},

        Thank you for contacting BuildHive. We have received your message regarding "${subject}" and our team will get back to you shortly.

        Here is a copy of your message:
        ----------------------------------
        ${message}
        ----------------------------------

        Best regards,
        The BuildHive Team
      `,
    };

    if (process.env.SMTP_USER) {
      try {
        await transporter.sendMail(adminMailOptions);
        await transporter.sendMail(userMailOptions);
      } catch (emailError) {
        console.error('Failed to send email:', emailError.message);
      }
    } else {
      console.warn('SMTP_USER not provided. Skipping email dispatch.');
    }

    res.status(200).json({ success: true, id: result.rows[0].id });
  } catch (error) {
    console.error('Error handling contact form:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

const PORT = process.env.PORT || 3001;

// Serve static frontend files in production
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
