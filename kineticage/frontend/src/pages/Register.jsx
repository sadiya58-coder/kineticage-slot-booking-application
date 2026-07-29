import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', age: '', address: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resumeBooking = location.state?.resumeBooking;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ ...form, age: form.age ? Number(form.age) : undefined });
      navigate(resumeBooking ? '/book?resume=1' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card auth-card--wide">
        <h1>Create Your Account</h1>
        <p className="text-muted">Join KineticAge to book wellness sessions in minutes.</p>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Full Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </label>
          <label>
            Phone Number
            <input name="phone" value={form.phone} onChange={handleChange} required />
          </label>
          <label>
            Age
            <input type="number" name="age" min="0" max="130" value={form.age} onChange={handleChange} />
          </label>
          <label className="form-grid__full">
            Address
            <input name="address" value={form.address} onChange={handleChange} />
          </label>
          <button type="submit" className="btn btn--primary btn--block form-grid__full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  );
}
