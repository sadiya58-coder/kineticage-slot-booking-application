import { useState } from 'react';

const faqs = [
  {
    q: 'Do I need to create an account to browse services and slots?',
    a: 'No — you can browse all services and available time slots freely. You will only need to log in or create a free account at the final step to confirm a booking.',
  },
  {
    q: 'How far in advance can I book a slot?',
    a: 'Slots are currently open for booking up to 3 days in advance, so you always see fresh, accurate availability.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'You can choose to pay online (Prepaid) at the time of booking, or select Cash on Delivery (COD) to pay the instructor/therapist directly at your session.',
  },
  {
    q: 'Can I cancel or reschedule a booking?',
    a: 'Yes. Go to your Dashboard, find the booking under "Upcoming Bookings," and select Cancel. If you paid online, a refund will be initiated automatically.',
  },
  {
    q: 'Are the instructors and therapists certified?',
    a: 'All KineticAge staff are certified professionals with specialized training in senior wellness, physiotherapy, and mobility care.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq" id="faq">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">FAQ</span>
          <h2>Frequently asked questions</h2>
        </div>
        <div className="faq__list">
          {faqs.map((item, idx) => (
            <div className={`faq__item ${openIndex === idx ? 'is-open' : ''}`} key={item.q}>
              <button
                className="faq__question"
                onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                aria-expanded={openIndex === idx}
              >
                {item.q}
                <span className="faq__icon">{openIndex === idx ? '−' : '+'}</span>
              </button>
              {openIndex === idx && <p className="faq__answer">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
