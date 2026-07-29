export default function About() {
  return (
    <section className="about" id="about">
      <div className="container about__inner">
        <div className="about__image">
          <img
            src="/images/about-physiotherapy.png"
            alt="A physiotherapist gently guiding a senior client through a leg mobility stretch during a session"
            className="about__image-block"
          />
        </div>
        <div className="about__content">
          <span className="eyebrow">About KineticAge</span>
          <h2>Wellness care built around senior independence</h2>
          <p>
            KineticAge was founded on a simple belief: aging well means staying active, mobile, and
            connected. Our certified therapists and instructors specialize exclusively in senior care,
            combining evidence-based therapy with a warm, patient approach.
          </p>
          <ul className="about__list">
            <li>✔ Certified physiotherapists & wellness instructors</li>
            <li>✔ Small group sizes for personalized attention</li>
            <li>✔ Flexible scheduling across the next 3 days</li>
            <li>✔ In-clinic and home-visit options available</li>
          </ul>
        </div>
      </div>
    </section>
  );
}