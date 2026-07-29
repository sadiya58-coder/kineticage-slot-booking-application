import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingApi, paymentApi, userApi } from '../api/services';

const TABS = ['Upcoming Bookings', 'Past Bookings', 'Payment History', 'Profile'];

function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status}`}>{status}</span>;
}

function BookingCard({ booking, onCancel, cancellable }) {
  return (
    <div className="booking-card">
      <div className="booking-card__main">
        <h3>{booking.service?.name}</h3>
        <p className="text-muted">
          {new Date(booking.date).toDateString()} · {booking.startTime} - {booking.endTime}
        </p>
        <div className="booking-card__tags">
          <StatusBadge status={booking.status} />
          <span className="status-badge status-badge--neutral">
            {booking.paymentMethod === 'prepaid' ? 'Prepaid' : 'COD'}
          </span>
          <span className="status-badge status-badge--neutral">{booking.paymentStatus}</span>
        </div>
      </div>
      <div className="booking-card__side">
        <p className="booking-card__amount">${booking.amount}</p>
        {cancellable && (
          <button className="btn btn--outline btn--sm" onClick={() => onCancel(booking._id)}>
            Cancel Booking
          </button>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [profileForm, setProfileForm] = useState({ name: '', phone: '', age: '', address: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [upcomingRes, pastRes, paymentsRes, summaryRes] = await Promise.all([
        bookingApi.getMine('upcoming'),
        bookingApi.getMine('past'),
        paymentApi.getMine(),
        userApi.getDashboardSummary(),
      ]);
      setUpcoming(upcomingRes.data.bookings);
      setPast(pastRes.data.bookings);
      setPayments(paymentsRes.data.payments);
      setSummary(summaryRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        age: user.age || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingApi.cancel(bookingId, 'Cancelled by user');
      setMessage('Booking cancelled successfully.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleProfileChange = (e) => setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setMessage('');
    try {
      const res = await userApi.updateProfile({
        ...profileForm,
        age: profileForm.age ? Number(profileForm.age) : undefined,
      });
      setUser(res.data.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    setError('');
    setMessage('');
    try {
      await userApi.changePassword(passwordForm);
      setMessage('Password changed successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <section className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p className="text-muted">Manage your bookings, payments, and profile.</p>
          </div>
        </div>

        {summary && (
          <div className="summary-grid">
            <div className="summary-card">
              <span>Upcoming</span>
              <strong>{summary.upcomingCount}</strong>
            </div>
            <div className="summary-card">
              <span>Completed / Past</span>
              <strong>{summary.pastCount}</strong>
            </div>
            <div className="summary-card">
              <span>Cancelled</span>
              <strong>{summary.cancelledCount}</strong>
            </div>
            <div className="summary-card">
              <span>Total Spent</span>
              <strong>${summary.totalSpent}</strong>
            </div>
          </div>
        )}

        {message && <div className="alert alert--success">{message}</div>}
        {error && <div className="alert alert--error">{error}</div>}

        <div className="tabs">
          {TABS.map((tab, idx) => (
            <button
              key={tab}
              className={`tabs__item ${activeTab === idx ? 'is-active' : ''}`}
              onClick={() => {
                setActiveTab(idx);
                setError('');
                setMessage('');
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-muted">Loading your dashboard…</p>
        ) : (
          <div className="tab-panel">
            {activeTab === 0 && (
              <div className="booking-list">
                {upcoming.length === 0 && <p className="text-muted">No upcoming bookings yet.</p>}
                {upcoming.map((b) => (
                  <BookingCard key={b._id} booking={b} onCancel={handleCancel} cancellable />
                ))}
              </div>
            )}

            {activeTab === 1 && (
              <div className="booking-list">
                {past.length === 0 && <p className="text-muted">No past bookings yet.</p>}
                {past.map((b) => (
                  <BookingCard key={b._id} booking={b} cancellable={false} />
                ))}
              </div>
            )}

            {activeTab === 2 && (
              <div className="payment-list">
                {payments.length === 0 && <p className="text-muted">No payment history yet.</p>}
                {payments.map((p) => (
                  <div className="payment-row" key={p._id}>
                    <div>
                      <strong>{p.booking?.service?.name || 'Service'}</strong>
                      <p className="text-muted small-text">{new Date(p.createdAt).toLocaleString()}</p>
                    </div>
                    <span className="status-badge status-badge--neutral">{p.method.toUpperCase()}</span>
                    <StatusBadge status={p.status} />
                    <strong>${p.amount}</strong>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 3 && (
              <div className="profile-panels">
                <form className="form-grid" onSubmit={handleSaveProfile}>
                  <h3 className="form-grid__full">Profile Details</h3>
                  <label>
                    Full Name
                    <input name="name" value={profileForm.name} onChange={handleProfileChange} required />
                  </label>
                  <label>
                    Phone Number
                    <input name="phone" value={profileForm.phone} onChange={handleProfileChange} required />
                  </label>
                  <label>
                    Age
                    <input type="number" name="age" value={profileForm.age} onChange={handleProfileChange} />
                  </label>
                  <label className="form-grid__full">
                    Address
                    <input name="address" value={profileForm.address} onChange={handleProfileChange} />
                  </label>
                  <button type="submit" className="btn btn--primary form-grid__full" disabled={savingProfile}>
                    {savingProfile ? 'Saving…' : 'Save Profile'}
                  </button>
                </form>

                <form className="form-grid" onSubmit={handleChangePassword}>
                  <h3 className="form-grid__full">Change Password</h3>
                  <label>
                    Current Password
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </label>
                  <label>
                    New Password
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      minLength={6}
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    className="btn btn--outline form-grid__full"
                    disabled={changingPassword}
                  >
                    {changingPassword ? 'Updating…' : 'Change Password'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
