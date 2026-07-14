'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Lightbulb,
  Plug,
  CookingPot,
  Wrench,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Flame,
  Star,
  Phone,
  MapPin,
  Mail,
  Send,
  CheckCircle,
  ArrowRight,
  Clock,
  Cable,
} from 'lucide-react';
import styles from './page.module.css';

const services = [
  { Icon: Zap, title: 'Störungsdienst-Strom', desc: '24h Strom-Notfalldienst für Wien und Umgebung' },
  { Icon: Lightbulb, title: 'Lampenmontage', desc: 'Professionelle Installation und Montage' },
  { Icon: Plug, title: 'Steckdosen erweitern', desc: '1/3 Phase Steckdosen Installation' },
  { Icon: CookingPot, title: 'E-Herd / Backrohr-Anschluss', desc: 'Fachgerechter Anschluss ab 120€' },
  { Icon: Wrench, title: 'Sanierung & Reparatur', desc: 'Allgemeine elektrische Reparaturen' },
  { Icon: ShieldCheck, title: 'E-Befund / E-Check', desc: 'Überprüfung für Privatkunden und Unternehmen' },
  { Icon: Building2, title: 'Neuinstallation', desc: 'Aus- und Umbau von Elektroinstallationen' },
  { Icon: ClipboardCheck, title: 'Wartung', desc: 'Professionelle und regelmäßige elektrische Wartung' },
  { Icon: Flame, title: 'Brandschutz', desc: 'Kontrolle von Brandschutzanlagen' },
];

const pricing = [
  {
    title: 'Wochentag',
    time: '7:00–17:00',
    price: '€144',
    details: 'Wien und Umgebung: Anfahrt und eine halbe Stunde Arbeitszeit. Jede weitere halbe Stunde: €60',
    featured: false,
    Icon: Clock,
  },
  {
    title: 'Wochentag Abend',
    time: '17:00–22:00',
    price: '€180',
    details: 'Wien und Umgebung: Anfahrt und eine halbe Stunde Arbeitszeit. Jede weitere halbe Stunde: €90',
    featured: true,
    Icon: Zap,
  },
  {
    title: 'Wochenende',
    time: '7:00–22:00',
    price: '€216',
    details: 'Wien und Umgebung: Anfahrt und eine halbe Stunde Arbeitszeit. Jede weitere halbe Stunde: €108',
    featured: false,
    Icon: Cable,
  },
];

const reviews = [
  {
    name: 'Réka Hallósy',
    text: 'Super service! Ich bin sehr zufrieden und würde ich sofort weiterempfehlen!',
  },
  {
    name: 'Brigitta Bánfalvi',
    text: 'Ich bin sehr zufrieden mit der Leistung. Das Preis-Leistung-Verhältnis war sehr korrekt.',
  },
  {
    name: 'Orsi Cseresnyes',
    text: 'Stefan war profi, er war in eine Stunde da und hat mein Problem zu meiner vollsten Zufriedenheit gelöst.',
  },
  {
    name: 'Adam Vasaros',
    text: 'Bester Service! Schnell, zuverlässig und super Preis-Leistungs-Verhältnis. Elektro Stefan ist ein Geheimtipp!',
  },
  {
    name: 'Istvan Bognar',
    text: 'Danke für die rasche Erledigung! Der Techniker war sehr höflich und absolut kompetent!',
  },
  {
    name: 'Maria Schmidt',
    text: 'Toller Notdienst! Mitten in der Nacht angerufen und innerhalb von 45 Minuten war alles erledigt. Sehr empfehlenswert.',
  },
];

/* SVG lightning bolt for hero background decoration */
function LightningBolt({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M60 0 L20 85 L45 85 L35 200 L80 105 L55 105 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Animated circuit lines for the hero background */
function CircuitPattern({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Horizontal and vertical circuit lines with nodes */}
      <path d="M0 100 H120 V200 H250 V150 H400" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M0 250 H80 V300 H200 V200 H330 V350 H400" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M150 0 V80 H250 V160" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M300 0 V120 H350 V250 H400" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      {/* Circuit nodes */}
      <circle cx="120" cy="100" r="4" fill="currentColor" />
      <circle cx="250" cy="200" r="4" fill="currentColor" />
      <circle cx="80" cy="250" r="4" fill="currentColor" />
      <circle cx="200" cy="300" r="4" fill="currentColor" />
      <circle cx="330" cy="350" r="4" fill="currentColor" />
      <circle cx="150" cy="80" r="4" fill="currentColor" />
      <circle cx="300" cy="120" r="4" fill="currentColor" />
      <circle cx="250" cy="150" r="3" fill="currentColor" />
      <circle cx="350" cy="250" r="3" fill="currentColor" />
    </svg>
  );
}

/* Animated electric spark particle */
function SparkParticle({ style, delay }) {
  return (
    <div
      className={styles.sparkParticle}
      style={{
        ...style,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

export default function Home() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState(null);
  const [visibleSections, setVisibleSections] = useState(new Set());
  const sectionRefs = useRef({});

  // Intersection observer for scroll-triggered animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set([...prev, entry.target.id]));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll('[data-animate]');
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus('sending');
    setTimeout(() => {
      setFormStatus('sent');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setFormStatus(null), 4000);
    }, 1000);
  };

  return (
    <>
      {/* ===== HERO ===== */}
      <section className={styles.hero} id="hero">
        {/* Decorative orbs */}
        <div className={`${styles.heroOrb} ${styles.heroOrb1}`} aria-hidden="true" />
        <div className={`${styles.heroOrb} ${styles.heroOrb2}`} aria-hidden="true" />
        <div className={`${styles.heroOrb} ${styles.heroOrb3}`} aria-hidden="true" />

        {/* Circuit pattern background */}
        <CircuitPattern className={styles.circuitPattern} />
        <CircuitPattern className={`${styles.circuitPattern} ${styles.circuitPattern2}`} />

        {/* Lightning bolt decorations */}
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt1}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt2}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt3}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt4}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt5}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt6}`} />
        <LightningBolt className={`${styles.lightningBolt} ${styles.lightningBolt7}`} />

        {/* Electric spark particles */}
        <SparkParticle style={{ top: '20%', left: '10%' }} delay={0} />
        <SparkParticle style={{ top: '30%', right: '15%' }} delay={1.5} />
        <SparkParticle style={{ top: '60%', left: '20%' }} delay={3} />
        <SparkParticle style={{ top: '70%', right: '25%' }} delay={0.8} />
        <SparkParticle style={{ top: '40%', left: '80%' }} delay={2.2} />
        <SparkParticle style={{ top: '80%', left: '50%' }} delay={4} />

        <div className={`container ${styles.heroContainer}`}>
          <div className={styles.heroContent}>
            <div className={`${styles.trustBadge} animate-fade-in-up`}>
              <Star size={16} fill="currentColor" />
              <span>5.0 Sterne · 489 Google Bewertungen</span>
            </div>

            <h1 className={`${styles.heroHeading} animate-fade-in-up delay-1`}>
              Ihr Elektro-<span className={styles.heroHighlight}>
                <Zap className={styles.heroZapIcon} size={48} />
                Notdienst
              </span> für Wien und Umgebung
            </h1>

            <p className={`${styles.heroSubtext} animate-fade-in-up delay-2`}>
              Kein Auftrag ist mir zu klein, keine Herausforderung zu groß! Fachmann für Elektrotechnik seit 2003.
            </p>

            <div className={`${styles.heroCtas} animate-fade-in-up delay-3`}>
              <Link href="/termin" className="btn btn-primary btn-lg">
                <Zap size={20} />
                Jetzt Termin buchen
              </Link>
              <a href="tel:+436607074822" className="btn btn-secondary btn-lg">
                <Phone size={20} />
                Anrufen
              </a>
            </div>

            {/* Floating badges beneath CTAs */}
            <div className={`${styles.heroFeatures} animate-fade-in-up delay-4`}>
              <div className={styles.heroFeaturePill}>
                <Clock size={14} />
                <span>24h Notdienst</span>
              </div>
              <div className={styles.heroFeaturePill}>
                <ShieldCheck size={14} />
                <span>E-Befund</span>
              </div>
              <div className={styles.heroFeaturePill}>
                <Wrench size={14} />
                <span>Seit 2003</span>
              </div>
            </div>
          </div>

          <div className={`${styles.heroImageSide} animate-fade-in-up delay-2`}>
            <div className={styles.heroImageWrapper}>
              <Image 
                src="/hero-image.jpg" 
                alt="Elektriker Notdienst bei der Arbeit" 
                width={800} 
                height={450} 
                className={styles.heroImage}
                priority
              />
              <div className={styles.heroImageOverlay} />
            </div>
          </div>
        </div>
      </section>

      {/* ===== ÜBER MICH ===== */}
      <section className="section" id="ueber-mich" data-animate>
        <div className="container container-narrow">
          <h2 className={`section-title ${visibleSections.has('ueber-mich') ? 'animate-fade-in-up' : ''}`}>
            Über den Chef
          </h2>
          <p className={`section-subtitle ${visibleSections.has('ueber-mich') ? 'animate-fade-in-up delay-1' : ''}`}>
            Lernen Sie Ihren Elektrotechniker kennen
          </p>

          <div className={`glass-card ${styles.aboutCard} ${visibleSections.has('ueber-mich') ? 'animate-fade-in-up delay-2' : ''}`}>
            <div className={styles.aboutImageWrapper}>
              <Image 
                src="/pic_of_stefan.webp" 
                alt="Istvan Szabo (Stefan)" 
                width={200} 
                height={200} 
                className={styles.aboutImage}
              />
              <div className={styles.aboutImageGlow} />
            </div>
            <div className={styles.aboutContent}>
              <h3 className={styles.aboutTitle}>Istvan Szabo (Stefan)</h3>
              <p className={styles.aboutText}>
                Ich arbeite seit 2003 als Elektrotechniker. Ich biete jegliche Art von Elektroinstallationen und Reparaturen für Gewerbe und Privatkunden an. Kein Auftrag ist mir zu klein, keine Herausforderung zu groß!
              </p>
              <div className={styles.aboutFeatures}>
                <div className={styles.aboutFeature}>
                  <CheckCircle size={18} className={styles.aboutIcon} />
                  <span>Über 20 Jahre Erfahrung</span>
                </div>
                <div className={styles.aboutFeature}>
                  <CheckCircle size={18} className={styles.aboutIcon} />
                  <span>Schnell & Zuverlässig</span>
                </div>
                <div className={styles.aboutFeature}>
                  <CheckCircle size={18} className={styles.aboutIcon} />
                  <span>Faire Preise</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LEISTUNGEN ===== */}
      <section className="section" id="leistungen" data-animate>
        <div className="container">
          <h2 className={`section-title ${visibleSections.has('leistungen') ? 'animate-fade-in-up' : ''}`}>
            Unsere Leistungen
          </h2>
          <p className={`section-subtitle ${visibleSections.has('leistungen') ? 'animate-fade-in-up delay-1' : ''}`}>
            Professionelle Elektrotechnik für Gewerbe und Privatkunden
          </p>

          <div className={`${styles.servicesGrid} ${visibleSections.has('leistungen') ? styles.swipeHintTrigger : ''}`}>
            {services.map((service, i) => (
              <div
                key={service.title}
                className={`glass-card ${styles.serviceCard} ${
                  visibleSections.has('leistungen') ? `animate-fade-in-up delay-${Math.min((i % 3) + 1, 6)}` : ''
                }`}
              >
                <div className={styles.serviceIconWrapper}>
                  <service.Icon size={28} strokeWidth={1.8} />
                </div>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
                <p className={styles.serviceDescription}>{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PREISE ===== */}
      <section className="section" id="preise" data-animate>
        <div className="container">
          <h2 className={`section-title ${visibleSections.has('preise') ? 'animate-fade-in-up' : ''}`}>
            Transparente Preise
          </h2>
          <p className={`section-subtitle ${visibleSections.has('preise') ? 'animate-fade-in-up delay-1' : ''}`}>
            Pauschalpreise für unseren Elektriker Notdienst — keine versteckten Kosten
          </p>

          <p className={`${styles.priceYear} ${visibleSections.has('preise') ? 'animate-fade-in-up delay-2' : ''}`}>
            Preisliste 2026
          </p>

          <div className={styles.pricingListWrapper}>
            {pricing.map((plan, i) => (
              <div
                key={plan.title}
                className={`glass-card ${styles.pricingListItem} ${plan.featured ? styles.pricingListItemFeatured : ''} ${
                  visibleSections.has('preise') ? `animate-fade-in-up delay-${i + 1}` : ''
                }`}
              >
                <div className={styles.pricingListLeft}>
                  <div className={styles.pricingIconWrapper}>
                    <plan.Icon size={24} strokeWidth={1.8} />
                  </div>
                  <div>
                    <h3 className={styles.pricingListTitle}>{plan.title}</h3>
                    <span className={styles.pricingListTime}>{plan.time}</span>
                  </div>
                </div>

                <div className={styles.pricingListCenter}>
                  <p className={styles.pricingListDetails}>{plan.details}</p>
                </div>

                <div className={styles.pricingListRight}>
                  {plan.featured && <span className={styles.featuredBadgeList}>Beliebt</span>}
                  <div className={styles.pricingListPrice}>{plan.price}</div>
                  <div className={styles.pricingListBrutto}>Brutto</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BEWERTUNGEN ===== */}
      <section className="section" id="bewertungen" data-animate style={{ overflow: 'hidden' }}>
        <div className="container">
          <h2 className={`section-title ${visibleSections.has('bewertungen') ? 'animate-fade-in-up' : ''}`}>
            Was unsere Kunden sagen
          </h2>
          <p className={`section-subtitle ${visibleSections.has('bewertungen') ? 'animate-fade-in-up delay-1' : ''}`}>
            Über 489 zufriedene Kunden auf Google — 5 Sterne bewertet
          </p>
        </div>

        <div className={`${styles.reviewsMarqueeContainer} ${visibleSections.has('bewertungen') ? 'animate-fade-in-up delay-2' : ''}`}>
          <div className={styles.reviewsMarqueeTrack}>
            {reviews.map((review, i) => (
              <div key={`track1-${review.name}`} className={`glass-card ${styles.reviewCard}`}>
                <div className={styles.reviewStars}>
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={16} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <p className={styles.reviewText}>&ldquo;{review.text}&rdquo;</p>
                <div>
                  <div className={styles.reviewAuthor}>{review.name}</div>
                  <div className={styles.reviewSource}>Google Bewertung</div>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.reviewsMarqueeTrack} aria-hidden="true">
            {reviews.map((review, i) => (
              <div key={`track2-${review.name}`} className={`glass-card ${styles.reviewCard}`}>
                <div className={styles.reviewStars}>
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={16} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <p className={styles.reviewText}>&ldquo;{review.text}&rdquo;</p>
                <div>
                  <div className={styles.reviewAuthor}>{review.name}</div>
                  <div className={styles.reviewSource}>Google Bewertung</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== KONTAKT ===== */}
      <section className="section" id="kontakt" data-animate>
        <div className="container">
          <h2 className={`section-title ${visibleSections.has('kontakt') ? 'animate-fade-in-up' : ''}`}>
            Kontaktieren Sie uns
          </h2>
          <p className={`section-subtitle ${visibleSections.has('kontakt') ? 'animate-fade-in-up delay-1' : ''}`}>
            Wir stehen Ihnen jederzeit zur Verfügung
          </p>

          <div className={styles.contactGrid}>
            {/* Left: Contact Info */}
            <div className={`${styles.contactInfoList} ${visibleSections.has('kontakt') ? 'animate-fade-in-up delay-2' : ''}`}>
              <div className={`glass-card ${styles.contactItem}`}>
                <div className={styles.contactItemIcon}>
                  <MapPin size={22} />
                </div>
                <div className={styles.contactItemContent}>
                  <span className={styles.contactItemLabel}>Adresse</span>
                  <span className={styles.contactItemValue}>
                    Szabo-Bertok OG<br />
                    Kleine Stadtgutgasse 12, Tür 3<br />
                    1020 Wien
                  </span>
                </div>
              </div>

              <div className={`glass-card ${styles.contactItem}`}>
                <div className={styles.contactItemIcon}>
                  <Phone size={22} />
                </div>
                <div className={styles.contactItemContent}>
                  <span className={styles.contactItemLabel}>Telefon</span>
                  <span className={styles.contactItemValue}>
                    <a href="tel:+436607074822">+43 660-7074822</a>
                  </span>
                </div>
              </div>

              <div className={`glass-card ${styles.contactItem}`}>
                <div className={styles.contactItemIcon}>
                  <Mail size={22} />
                </div>
                <div className={styles.contactItemContent}>
                  <span className={styles.contactItemLabel}>E-Mail</span>
                  <span className={styles.contactItemValue}>
                    <a href="mailto:elektrostefan.wien@gmail.com">elektrostefan.wien@gmail.com</a>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Contact Form */}
            <form
              className={`glass-card ${styles.contactForm} ${visibleSections.has('kontakt') ? 'animate-fade-in-up delay-3' : ''}`}
              onSubmit={handleSubmit}
            >
              <div className={styles.formFields}>
                <div className={styles.formRow}>
                  <label htmlFor="contact-name" className={styles.formLabel}>Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    className={styles.formInput}
                    placeholder="Ihr Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formRow}>
                  <label htmlFor="contact-email" className={styles.formLabel}>E-Mail</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    className={styles.formInput}
                    placeholder="ihre@email.at"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formRow}>
                  <label htmlFor="contact-message" className={styles.formLabel}>Nachricht</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className={styles.formTextarea}
                    placeholder="Wie können wir Ihnen helfen?"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className={styles.formSubmitRow}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={formStatus === 'sending'}
                    style={{ width: '100%' }}
                  >
                    {formStatus === 'sending' ? (
                      <>Wird gesendet...</>
                    ) : formStatus === 'sent' ? (
                      <><CheckCircle size={20} /> Nachricht gesendet!</>
                    ) : (
                      <><Send size={20} /> Absenden</>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
