import React, { useState } from 'react';

import { Reveal } from '../components/Reveal';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server error details:', errorData);
        throw new Error('Submission failed');
      }
      setStatus('success');
      setFormData({ fullName: '', email: '', phone: '', country: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      console.error('Contact submission error:', error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const labelStyle = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
    marginBottom: '8px'
  };

  const inputStyle = {
    width: '100%',
    padding: '16px 20px',
    backgroundColor: '#F3F4F6',
    border: '2px solid transparent',
    borderRadius: '12px',
    fontSize: '15px',
    color: '#1F2937',
    outline: 'none',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit'
  };

  const focusStyle = (e) => {
    e.target.style.border = `2px solid #E5E7EB`;
    e.target.style.backgroundColor = '#FFFFFF';
  };

  const blurStyle = (e) => {
    e.target.style.border = '2px solid transparent';
    e.target.style.backgroundColor = '#F3F4F6';
  };

  const asterix = <span style={{ color: '#EF4444' }}>*</span>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA', paddingTop: '140px', paddingBottom: '100px' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '0 24px' }}>
        <Reveal>
          <h1 style={{ fontSize: '48px', fontWeight: 700, color: '#111827', marginBottom: '16px', letterSpacing: '-1px' }}>
            Get in Touch
          </h1>
          <p style={{ fontSize: '18px', color: '#6B7280', marginBottom: '48px' }}>
            We'd love to hear from you. Please fill out the form below and we'll get back to you shortly.
          </p>
        </Reveal>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {status === 'success' && (
            <div style={{ padding: '16px', backgroundColor: '#D1FAE5', color: '#065F46', borderRadius: '8px', fontWeight: 600 }}>
              Message sent successfully! We will get back to you soon.
            </div>
          )}
          {status === 'error' && (
            <div style={{ padding: '16px', backgroundColor: '#FEE2E2', color: '#991B1B', borderRadius: '8px', fontWeight: 600 }}>
              Failed to send message. Please try again later.
            </div>
          )}
          <Reveal delay={100}>
            <label style={labelStyle}>Full Name {asterix}</label>
            <input 
              type="text" name="fullName" placeholder="Enter your full name" required
              value={formData.fullName} onChange={handleChange}
              style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={150}>
            <label style={labelStyle}>Email Address {asterix}</label>
            <input 
              type="email" name="email" placeholder="example@gmail.com" required
              value={formData.email} onChange={handleChange}
              style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={200}>
            <label style={labelStyle}>Phone Number {asterix}</label>
            <input 
              type="tel" name="phone" placeholder="Enter your phone number" required
              value={formData.phone} onChange={handleChange}
              style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={250}>
            <label style={labelStyle}>Country</label>
            <input 
              type="text" name="country" placeholder="Enter your country"
              value={formData.country} onChange={handleChange}
              style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={300}>
            <label style={labelStyle}>Subject Of Interest {asterix}</label>
            <input 
              type="text" name="subject" placeholder="Regarding Project" required
              value={formData.subject} onChange={handleChange}
              style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={350}>
            <label style={labelStyle}>How may we assist you?</label>
            <textarea 
              name="message" placeholder="Give us more info.." rows={5}
              value={formData.message} onChange={handleChange}
              style={{ ...inputStyle, resize: 'vertical' }} onFocus={focusStyle} onBlur={blurStyle}
            />
          </Reveal>

          <Reveal delay={400}>
            <button 
              type="submit"
              style={{
                width: '100%',
                padding: '20px',
                backgroundColor: '#000000',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                marginTop: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13"></path>
                <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
              </svg>
              {status === 'submitting' ? 'Sending...' : 'Send Message'}
            </button>
          </Reveal>
        </form>
      </div>
    </div>
  );
}
