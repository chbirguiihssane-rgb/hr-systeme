import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const topics = [
    'Gestion des employés', 'Facturation', 'Problèmes de connexion',
    'Gestion des départements', 'Gestion des congés', 'Notifications',
    'Connexion', 'Support technique'
  ];

  const testimonials = [
    { quote: "Depuis que nous utilisons HR System, nos processus RH sont devenus plus efficaces et organisés. C'est un vrai changement !", author: "Jean Dupont", company: "Apex Solutions" },
    { quote: "Une plateforme incroyable qui nous a permis de centraliser toute la gestion RH en un seul endroit.", author: "Marie Martin", company: "Nebula Dynamics" },
    { quote: "La gestion des congés et des certificats n'a jamais été aussi simple. Je recommande vivement.", author: "Ahmed Benali", company: "Virtuoso Corp" },
  ];

  const handleTopicClick = (topic) => {
    setSelectedTopic(topic);
    setCustomTopic(topic);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalTopic = selectedTopic || customTopic;
    try {
      const response = await fetch('http://localhost:8000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic: finalTopic, message })
      });
      if (response.ok) {
        setShowSuccessModal(true);
        setSelectedTopic(''); setCustomTopic(''); setMessage(''); setName(''); setEmail('');
        setTimeout(() => setShowSuccessModal(false), 3000);
      }
    } catch (error) {
      alert('Erreur lors de l\'envoi du message');
    }
  };

  const scrollTo = (id) => {
    if (id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="home-page">
      {showSuccessModal && (
        <div className="success-modal-overlay">
          <div className="success-modal">
            <div className="success-icon">✓</div>
            <h3>Message envoyé!</h3>
            <p>Votre message a été envoyé avec succès.</p>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="home-navbar">
        <div className="navbar-inner">
          <div className="nav-logo">
            <span className="logo-icon">⬡</span>
            <span className="logo-text">HR System</span>
          </div>
          <div className="nav-links">
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo('top'); }}>Accueil</a>
            <a href="#features" onClick={(e) => { e.preventDefault(); scrollTo('features'); }}>Fonctionnalités</a>
            <a href="#about" onClick={(e) => { e.preventDefault(); scrollTo('about'); }}>À propos</a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact'); }}>Contact</a>
          </div>
          <div className="nav-actions">
            <button className="btn-signin" onClick={() => navigate('/login')}>Se connecter</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-left">
          <h1 className="hero-title">
            Gérez vos<br />
            <span>Ressources Humaines</span><br />
            Facilement
          </h1>
          <p className="hero-desc">
            Quand vous maîtrisez la gestion de vos employés, tout devient simple.
            Nous vous aidons à gérer efficacement vos RH en un seul endroit.
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={() => navigate('/register')}>Commencer gratuitement</button>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-shapes">
            <div className="shape-teal"></div>
            <div className="shape-coral"></div>
            <div className="shape-navy"></div>
          </div>
          <div className="hero-card card-manager">
            <div className="card-avatar">👨‍💼</div>
            <div>
              <div className="card-name">Anthony</div>
              <div className="card-role">Manager</div>
            </div>
            <span className="card-badge">✓</span>
          </div>
          <div className="hero-card card-employee">
            <div className="card-avatar">👩‍💼</div>
            <div>
              <div className="card-name">Annie Cas</div>
              <div className="card-role">Team Leader</div>
            </div>
            <span className="card-star">⭐</span>
          </div>
          <div className="hero-dashboard">
            <div className="dash-bar"></div>
            <div className="dash-bar short"></div>
            <div className="dash-bar medium"></div>
            <div className="dash-circle"></div>
          </div>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="trust-section">
        <h2 className="trust-title">Confiance de plus de 1600+ entreprises.</h2>
        <div className="trust-logos">
          {['Apex Fusion', 'Nebula Dynamics', 'Virtuoso', 'Quantum', 'Pinnacle Nexus', 'Elysium Global'].map(name => (
            <div key={name} className="trust-logo-item">
              <span className="trust-logo-icon">◈</span> {name}
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <h2 className="section-title-center">Fonctionnalités Clés</h2>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-icon-wrap coral-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <h4 className="feature-title coral-text">Gestion des employés</h4>
            <p>Créez facilement des profils d'employés et gérez toutes les informations en un seul endroit.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrap navy-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            </div>
            <h4 className="feature-title navy-text">Tableau de bord analytique</h4>
            <p>Prenez des décisions basées sur les données avec notre tableau de bord de performance.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrap green-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
            <h4 className="feature-title green-text">Congés simplifiés</h4>
            <p>Suivez et gérez les congés facilement. Recevez des alertes et planifiez les absences.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrap purple-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <h4 className="feature-title purple-text">Documents & Certificats</h4>
            <p>Gérez tous vos documents RH et certificats depuis une interface centralisée.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrap teal-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </div>
            <h4 className="feature-title teal-text">Notifications</h4>
            <p>Restez informé en temps réel avec un système de notifications intelligent.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrap orange-bg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </div>
            <h4 className="feature-title orange-text">Contrats</h4>
            <p>Gérez les contrats de vos employés et suivez leurs échéances facilement.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section" id="about">
        <h2 className="section-title-center">Ce que disent nos clients</h2>
        <div className="testimonial-card">
          <div className="testimonial-visual">
            <div className="testi-shapes">
              <div className="testi-teal"></div>
              <div className="testi-coral"></div>
              <div className="testi-navy"></div>
            </div>
            <div className="testi-person">👨‍💼</div>
          </div>
          <div className="testimonial-content">
            <p className="testimonial-quote">"{testimonials[testimonialIndex].quote}"</p>
            <p className="testimonial-author">{testimonials[testimonialIndex].author} | {testimonials[testimonialIndex].company}</p>
            <div className="testimonial-nav">
              <button onClick={() => setTestimonialIndex((testimonialIndex - 1 + testimonials.length) % testimonials.length)}>‹</button>
              <button onClick={() => setTestimonialIndex((testimonialIndex + 1) % testimonials.length)}>›</button>
            </div>
          </div>
        </div>
      </section>

      {/* Grow Together Section */}
      <section className="grow-section">
        <div className="grow-left">
          <h2 className="grow-title">Grandissons ensemble</h2>
          <p className="grow-desc">
            Il existe cette notion selon laquelle pour développer une entreprise, il faut être impitoyable.
            Mais nous croyons qu'il existe une meilleure façon de grandir — avec conscience et humanité.
            C'est pourquoi nous avons créé HR System.
          </p>
          <div className="grow-buttons">
            <button className="btn-primary" onClick={() => navigate('/register')}>Commencer gratuitement</button>
          </div>
        </div>
        <div className="grow-right">
          <div className="grow-shapes">
            <div className="grow-pink"></div>
            <div className="grow-teal"></div>
            <div className="grow-navy"></div>
          </div>
          <div className="grow-person">👩‍💼</div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section" id="contact">
        <div className="contact-inner">
          <div className="contact-left">
            <h2 className="contact-title">Contactez-nous</h2>
            <p className="contact-subtitle">Questions, rapports de bugs, feedback — nous sommes là pour tout cela.</p>
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>Votre nom</label>
              <input type="text" placeholder="Entrez votre nom" value={name} onChange={e => setName(e.target.value)} required />
              <label>Votre email</label>
              <input type="email" placeholder="exemple@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              <label>Sélectionnez un sujet</label>
              <div className="topic-buttons">
                {topics.map(topic => (
                  <button key={topic} type="button"
                    className={`topic-btn ${selectedTopic === topic ? 'active' : ''}`}
                    onClick={() => handleTopicClick(topic)}>{topic}</button>
                ))}
              </div>
              <label>Ou précisez votre sujet</label>
              <input type="text" placeholder="Ex: notifications, congés..." value={customTopic}
                onChange={e => { setCustomTopic(e.target.value); setSelectedTopic(''); }} />
              <label>Votre message</label>
              <textarea rows="4" placeholder="Décrivez votre problème..." value={message}
                onChange={e => setMessage(e.target.value)} required />
              <button type="submit" className="btn-submit">ENVOYER LE MESSAGE</button>
            </form>
          </div>
          <div className="contact-right">
            <div className="contact-info-cards">
              <div className="info-card">
                <span className="info-icon-wrap coral-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </span>
                <div><h5>Email</h5><p title="chbirguiihssane@gmail.com">chbirguiihssane@gmail.com</p></div>
              </div>
              <div className="info-card">
                <span className="info-icon-wrap navy-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </span>
                <div><h5>Téléphone</h5><p>0716204091</p></div>
              </div>
              <div className="info-card">
                <span className="info-icon-wrap green-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </span>
                <div><h5>Disponibilité</h5><p>Lun - Ven, 9h - 18h</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-inner">
          <div className="footer-logo">
            <span className="logo-icon">⬡</span>
            <span className="logo-text">HR System</span>
          </div>
          <p>&copy; 2026 HR System. Tous droits réservés.</p>
          <div className="footer-links">
            <a href="#features" onClick={e => { e.preventDefault(); scrollTo('features'); }}>Fonctionnalités</a>
            <a href="#about" onClick={e => { e.preventDefault(); scrollTo('about'); }}>À propos</a>
            <a href="#contact" onClick={e => { e.preventDefault(); scrollTo('contact'); }}>Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
