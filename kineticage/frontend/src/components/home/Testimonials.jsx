const testimonials = [
  {
    name: 'Robert H.',
    age: 72,
    quote:
      'The physiotherapy sessions helped me walk without a cane again after my hip surgery. The therapists are so patient and encouraging.',
  },
  {
    name: 'Eleanor J.',
    age: 68,
    quote:
      'Senior Yoga has become the highlight of my week. Booking a slot online was so easy, even for someone like me who isn\u2019t tech-savvy.',
  },
  {
    name: 'Frank M.',
    age: 75,
    quote:
      'The home consultation gave my family real peace of mind. They assessed fall risks around my house and gave practical advice.',
  },
];

export default function Testimonials() {
  return (
    <section className="testimonials" id="testimonials">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Testimonials</span>
          <h2>Loved by seniors and their families</h2>
        </div>
        <div className="testimonials__grid">
          {testimonials.map((t) => (
            <blockquote className="testimonial-card" key={t.name}>
              <p>&ldquo;{t.quote}&rdquo;</p>
              <footer>
                <strong>{t.name}</strong>
                <span>Age {t.age}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
