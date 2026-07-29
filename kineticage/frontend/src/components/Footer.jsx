export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="navbar__logo">KA</span>
          <div>
            <p className="footer__title">KineticAge</p>
            <p className="footer__tagline">Wellness & Mobility for Every Season of Life</p>
          </div>
        </div>

        <div className="footer__col">
          <h4>Company</h4>
          <a href="/#about">About Us</a>
          <a href="/#services">Services</a>
          <a href="/#testimonials">Testimonials</a>
          <a href="/#faq">FAQ</a>
        </div>

        <div className="footer__col">
          <h4>Support</h4>
          <a href="/#contact">Contact Us</a>
          <a href="/#faq">Help Center</a>
          <a href="/dashboard">My Bookings</a>
        </div>

        <div className="footer__col">
          <h4>Get in Touch</h4>
          <p>📞 +1 (555) 010-1234</p>
          <p>✉️ care@kineticage.com</p>
          <p>📍 221 Maple Street, Springfield</p>
        </div>
      </div>
      <div className="footer__bottom">
        <p>&copy; {new Date().getFullYear()} KineticAge. All rights reserved.</p>
      </div>
    </footer>
  );
}
