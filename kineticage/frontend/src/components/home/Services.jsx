import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { serviceApi } from '../../api/services';

const ICONS = {
  yoga: '🧘',
  physio: '🦵',
  mobility: '🚶',
  balance: '⚖️',
  home: '🏠',
  strength: '💪',
  wellness: '✨',
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    serviceApi
      .getAll()
      .then((res) => {
        if (mounted) setServices(res.data.services);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="services" id="services">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Our Services</span>
          <h2>Wellness programs designed for you</h2>
          <p>Choose from a range of senior-focused programs, each led by certified specialists.</p>
        </div>

        {loading && <p className="text-muted center-text">Loading services…</p>}
        {error && <p className="alert alert--error">{error}</p>}

        <div className="services__grid">
          {services.map((service) => (
            <div className="service-card" key={service._id}>
              <div className="service-card__icon">{ICONS[service.icon] || ICONS.wellness}</div>
              <h3>{service.name}</h3>
              <p>{service.shortDescription || service.description}</p>
              <div className="service-card__meta">
                <span>{service.duration} mins</span>
                <span>${service.price}</span>
              </div>
              <Link to={`/book?service=${service.slug}`} className="btn btn--outline btn--block">
                Book This Service
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
