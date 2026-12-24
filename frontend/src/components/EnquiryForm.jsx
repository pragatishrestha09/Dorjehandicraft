import { useState } from 'react';

export default function EnquiryForm({ productId = null, productName = '' }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: productName ? `I would like to inquire about ${productName}.` : '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Please enter a message of at least 10 characters.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        message: form.message.trim(),
        ...(productId ? { product_id: productId } : {}),
      };

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const msg =
          data.errors?.[0]?.msg ||
          data.message ||
          'Unable to submit enquiry right now. Please email dorjehandicraft2@gmail.com.';
        setStatus({ type: 'error', text: msg });
        return;
      }

      setStatus({
        type: 'success',
        text: data.message || 'Thank you! Your enquiry has been received.',
      });
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch {
      setStatus({
        type: 'error',
        text: 'Server is currently unreachable. Please email dorjehandicraft2@gmail.com directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="enq-name">Your Name</label>
          <input
            id="enq-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Full name"
          />
        </div>
        <div className="form-field">
          <label htmlFor="enq-email">Email Address</label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="enq-phone">Phone / WhatsApp (Optional)</label>
        <input
          id="enq-phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          placeholder="+977 ..."
        />
      </div>

      <div className="form-field">
        <label htmlFor="enq-message">Message</label>
        <textarea
          id="enq-message"
          name="message"
          rows="4"
          required
          minLength={10}
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about the sculpture, dimensions, or custom commission you have in mind..."
        />
      </div>

      {status.text && (
        <p className={`form-status ${status.type}`}>{status.text}</p>
      )}

      <button type="submit" className="btn-solid" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
