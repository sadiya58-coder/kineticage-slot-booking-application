const steps = [
  { title: 'Choose a Service', desc: 'Browse yoga, physiotherapy, mobility training and more.', icon: '1' },
  { title: 'Pick a Slot', desc: 'Select an available date & time within the next 3 days.', icon: '2' },
  { title: 'Sign In & Review', desc: 'Log in or create an account, then review your booking.', icon: '3' },
  { title: 'Confirm & Pay', desc: 'Choose Prepaid or Cash on Delivery and confirm instantly.', icon: '4' },
];

export default function HowItWorks() {
  return (
    <section className="how-it-works" id="how-it-works">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Simple Process</span>
          <h2>Booking your slot takes less than 2 minutes</h2>
        </div>
        <div className="steps">
          {steps.map((step, idx) => (
            <div className="step" key={step.title}>
              <div className="step__icon">{step.icon}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {idx < steps.length - 1 && <div className="step__connector" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
