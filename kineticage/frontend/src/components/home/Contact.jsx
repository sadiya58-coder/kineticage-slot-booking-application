import { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    // This is a static contact form (no backend endpoint required per spec).
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <section className="contact" id="contact">
      <div className="container contact__inner">
        <div className="contact__info">
          <span className="eyebrow">Contact Us</span>
          <h2>We'd love to hear from you</h2>
          <p>Have a question about our services or need help booking? Reach out anytime.</p>
          <div className="contact__detail">📞 +1 (555) 010-1234</div>
          <div className="contact__detail">✉️ care@kineticage.com</div>
          <div className="contact__detail">📍 221 Maple Street, Springfield</div>
        </div>
        <form className="contact__form" onSubmit={handleSubmit}>
          {submitted && <div className="alert alert--success">Thanks! We'll get back to you soon.</div>}
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Message
            <textarea name="message" rows="4" value={form.message} onChange={handleChange} required />
          </label>
          <button type="submit" className="btn btn--primary btn--block">
            Send Message
          </button>
        </form>
      </div>
    </section>
  );
}
