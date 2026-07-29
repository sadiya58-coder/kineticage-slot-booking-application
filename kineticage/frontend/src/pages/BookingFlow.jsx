import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { serviceApi, slotApi, bookingApi } from '../api/services';

const STORAGE_KEY = 'ka_pending_booking';

const STEP_LABELS = ['Service', 'Date', 'Time', 'Login', 'Review', 'Payment'];

function formatDateLabel(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function BookingFlow() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [slotsByDate, setSlotsByDate] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('prepaid');
  const [notes, setNotes] = useState('');

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load all services on mount.
  useEffect(() => {
    serviceApi
      .getAll()
      .then((res) => {
        setServices(res.data.services);
        const preselectSlug = searchParams.get('service');
        if (preselectSlug) {
          const match = res.data.services.find((s) => s.slug === preselectSlug);
          if (match) setSelectedService(match);
        }
      })
      .catch((err) => setError(err.message));
  }, [searchParams]);

  // Resume a booking after redirecting to login.
  useEffect(() => {
    if (searchParams.get('resume') === '1' && isAuthenticated) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const data = JSON.parse(saved);
          setSelectedService(data.service);
          setSelectedDate(data.date);
          setSelectedSlot(data.slot);
          setStep(4); // jump to Review
        } catch (e) {
          // ignore corrupted storage
        }
      }
    }
  }, [searchParams, isAuthenticated]);

  // When a service is selected, fetch its available slots (next 3 days).
  useEffect(() => {
    if (!selectedService) return;
    setLoading(true);
    setError('');
    slotApi
      .getAvailable(selectedService.slug)
      .then((res) => {
        setSlotsByDate(res.data.slotsByDate);
        const firstDate = Object.keys(res.data.slotsByDate)[0];
        setSelectedDate((prev) => prev || firstDate);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedService]);

  const dateKeys = useMemo(() => Object.keys(slotsByDate).sort(), [slotsByDate]);
  const slotsForSelectedDate = selectedDate ? slotsByDate[selectedDate] || [] : [];

  const goToStep = (n) => {
    setError('');
    setStep(n);
  };

  const handleSelectService = (service) => {
    setSelectedService(service);
    setSelectedDate(null);
    setSelectedSlot(null);
    goToStep(1);
  };

  const handleSelectDate = (dateKey) => {
    setSelectedDate(dateKey);
    setSelectedSlot(null);
    goToStep(2);
  };

  const handleSelectSlot = (slot) => {
    if (slot.isFull) return;
    setSelectedSlot(slot);
    if (!isAuthenticated) {
      goToStep(3); // Login step
    } else {
      goToStep(4); // Review step
    }
  };

  const handleLoginRedirect = () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ service: selectedService, date: selectedDate, slot: selectedSlot })
    );
    navigate('/login', { state: { resumeBooking: true } });
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await bookingApi.create({
        serviceId: selectedService._id,
        slotId: selectedSlot._id,
        paymentMethod,
        notes,
      });
      setConfirmedBooking(res.data.booking);
      localStorage.removeItem(STORAGE_KEY);
      goToStep(6);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <section className="booking-page">
        <div className="container">
          <div className="confirmation-card">
            <div className="confirmation-card__icon">✅</div>
            <h1>Booking Confirmed!</h1>
            <p className="text-muted">Your session has been reserved. A confirmation has been saved to your dashboard.</p>
            <div className="confirmation-card__details">
              <div>
                <span>Service</span>
                <strong>{confirmedBooking.service.name}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{new Date(confirmedBooking.date).toDateString()}</strong>
              </div>
              <div>
                <span>Time</span>
                <strong>
                  {confirmedBooking.startTime} - {confirmedBooking.endTime}
                </strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>
                  {confirmedBooking.paymentMethod === 'prepaid' ? 'Prepaid (Paid)' : 'Cash on Delivery'}
                </strong>
              </div>
              <div>
                <span>Amount</span>
                <strong>${confirmedBooking.amount}</strong>
              </div>
            </div>
            <div className="confirmation-card__actions">
              <button className="btn btn--primary" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </button>
              <button className="btn btn--outline" onClick={() => window.location.assign('/book')}>
                Book Another Slot
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="booking-page">
      <div className="container">
        <h1 className="booking-page__title">Book Your Wellness Session</h1>

        <ol className="stepper">
          {STEP_LABELS.map((label, idx) => (
            <li key={label} className={idx === step ? 'is-active' : idx < step ? 'is-done' : ''}>
              <span>{idx + 1}</span>
              {label}
            </li>
          ))}
        </ol>

        {error && <div className="alert alert--error">{error}</div>}

        {/* Step 0: Select Service */}
        {step === 0 && (
          <div className="booking-panel">
            <h2>1. Select a Service</h2>
            <div className="services__grid">
              {services.map((service) => (
                <button
                  key={service._id}
                  className={`service-card service-card--selectable ${
                    selectedService?._id === service._id ? 'is-selected' : ''
                  }`}
                  onClick={() => handleSelectService(service)}
                >
                  <h3>{service.name}</h3>
                  <p>{service.shortDescription}</p>
                  <div className="service-card__meta">
                    <span>{service.duration} mins</span>
                    <span>${service.price}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Select Date */}
        {step === 1 && selectedService && (
          <div className="booking-panel">
            <h2>2. Select a Date</h2>
            <p className="text-muted">Showing availability for {selectedService.name} over the next 3 days.</p>
            {loading && <p>Loading dates…</p>}
            <div className="date-picker">
              {dateKeys.map((dateKey) => (
                <button
                  key={dateKey}
                  className={`date-pill ${selectedDate === dateKey ? 'is-selected' : ''}`}
                  onClick={() => handleSelectDate(dateKey)}
                >
                  {formatDateLabel(dateKey)}
                </button>
              ))}
            </div>
            <button className="btn btn--ghost" onClick={() => goToStep(0)}>
              ← Back to Services
            </button>
          </div>
        )}

        {/* Step 2: Select Time Slot */}
        {step === 2 && selectedDate && (
          <div className="booking-panel">
            <h2>3. Select a Time Slot</h2>
            <p className="text-muted">{formatDateLabel(selectedDate)}</p>
            <div className="slot-grid">
              {slotsForSelectedDate.length === 0 && <p>No slots available for this date.</p>}
              {slotsForSelectedDate.map((slot) => (
                <button
                  key={slot._id}
                  disabled={slot.isFull}
                  className={`slot-pill ${selectedSlot?._id === slot._id ? 'is-selected' : ''} ${
                    slot.isFull ? 'is-full' : ''
                  }`}
                  onClick={() => handleSelectSlot(slot)}
                >
                  {slot.startTime}
                  <small>{slot.isFull ? 'Full' : `${slot.spotsLeft} left`}</small>
                </button>
              ))}
            </div>
            <button className="btn btn--ghost" onClick={() => goToStep(1)}>
              ← Back to Dates
            </button>
          </div>
        )}

        {/* Step 3: Login required */}
        {step === 3 && !isAuthenticated && (
          <div className="booking-panel booking-panel--center">
            <h2>4. Login to Continue</h2>
            <p className="text-muted">
              Please log in or create a free account to confirm your booking for{' '}
              <strong>{selectedService?.name}</strong> on {formatDateLabel(selectedDate)} at{' '}
              {selectedSlot?.startTime}.
            </p>
            <div className="hero__cta">
              <button className="btn btn--primary btn--lg" onClick={handleLoginRedirect}>
                Login / Sign Up
              </button>
            </div>
            <button className="btn btn--ghost" onClick={() => goToStep(2)}>
              ← Back to Time Slots
            </button>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && selectedService && selectedSlot && (
          <div className="booking-panel">
            <h2>5. Review Your Booking</h2>
            <div className="review-card">
              <div className="review-card__row">
                <span>Service</span>
                <strong>{selectedService.name}</strong>
              </div>
              <div className="review-card__row">
                <span>Date</span>
                <strong>{formatDateLabel(selectedDate)}</strong>
              </div>
              <div className="review-card__row">
                <span>Time</span>
                <strong>
                  {selectedSlot.startTime} - {selectedSlot.endTime}
                </strong>
              </div>
              <div className="review-card__row">
                <span>Booked For</span>
                <strong>{user?.name}</strong>
              </div>
              <div className="review-card__row">
                <span>Price</span>
                <strong>${selectedService.price}</strong>
              </div>
              <label className="review-card__notes">
                Notes for your therapist (optional)
                <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
            </div>
            <div className="hero__cta">
              <button className="btn btn--primary" onClick={() => goToStep(5)}>
                Continue to Payment
              </button>
              <button className="btn btn--ghost" onClick={() => goToStep(2)}>
                ← Back to Time Slots
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Payment Method */}
        {step === 5 && (
          <div className="booking-panel">
            <h2>6. Select Payment Method</h2>
            <div className="payment-options">
              <label className={`payment-option ${paymentMethod === 'prepaid' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="prepaid"
                  checked={paymentMethod === 'prepaid'}
                  onChange={() => setPaymentMethod('prepaid')}
                />
                <div>
                  <strong>Prepaid (Pay Online)</strong>
                  <p>Pay securely now. Your slot is confirmed instantly.</p>
                </div>
              </label>
              <label className={`payment-option ${paymentMethod === 'cod' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay in person at the time of your session.</p>
                </div>
              </label>
            </div>
            <div className="hero__cta">
              <button className="btn btn--primary btn--lg" onClick={handleConfirmBooking} disabled={submitting}>
                {submitting ? 'Confirming…' : 'Confirm Booking'}
              </button>
              <button className="btn btn--ghost" onClick={() => goToStep(4)}>
                ← Back to Review
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
