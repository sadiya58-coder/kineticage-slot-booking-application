import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__content">
          <span className="badge">Trusted Senior Wellness Care</span>
          <h1>
            Move Better. Feel Stronger. <span className="text-accent">Live Fully.</span>
          </h1>
          <p>
            KineticAge brings gentle yoga, physiotherapy, mobility training and in-home consultations
            to seniors — booked in minutes, delivered with care.
          </p>
          <div className="hero__cta">
            <Link to="/book" className="btn btn--primary btn--lg">
              Book a Slot
            </Link>
            <a href="#services" className="btn btn--outline btn--lg">
              Explore Services
            </a>
          </div>
          <div className="hero__stats">
            <div>
              <strong>12,000+</strong>
              <span>Sessions Delivered</span>
            </div>
            <div>
              <strong>4.9/5</strong>
              <span>Average Rating</span>
            </div>
            <div>
              <strong>50+</strong>
              <span>Certified Therapists</span>
            </div>
          </div>
        </div>
        <div className="hero__visual" aria-hidden="true">
          <div className="hero__circle hero__circle--1" />
          <div className="hero__circle hero__circle--2" />
          <div className="hero__card">
            <p className="hero__card-title">Next Available</p>
            <p className="hero__card-service">Senior Yoga</p>
            <p className="hero__card-time">Today · 10:00 AM</p>
          </div>
        </div>
      </div>
    </section>
  );
}
