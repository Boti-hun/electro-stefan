'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Zap,
  CookingPot,
  Lightbulb,
  Plug,
  ShieldCheck,
  Building2,
  Wrench,
  ClipboardCheck,
  Settings,
  Send,
} from 'lucide-react';
import styles from './page.module.css';

const SERVICES = [
  { Icon: Zap, name: 'Störungsdienst / Notdienst' },
  { Icon: CookingPot, name: 'E-Herd / Backrohr-Anschluss' },
  { Icon: Lightbulb, name: 'Lampenmontage' },
  { Icon: Plug, name: 'Steckdosen erweitern' },
  { Icon: ShieldCheck, name: 'E-Befund / E-Check' },
  { Icon: Building2, name: 'Neuinstallation' },
  { Icon: Wrench, name: 'Sanierung & Reparatur' },
  { Icon: ClipboardCheck, name: 'Wartung' },
  { Icon: Settings, name: 'Sonstiges' },
];

const TIME_OPTIONS = [
  'Vormittag (7:00–12:00)',
  'Nachmittag (12:00–17:00)',
  'Abend (17:00–22:00)',
];

const STEPS = ['Dienstleistung', 'Datum & Uhrzeit', 'Kontaktdaten'];

function getTodayString() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

export default function TerminPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    service: '',
    date: '',
    timePreference: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    message: '',
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const addressTimeout = useRef(null);

  const fetchAddressSuggestions = async (query) => {
    if (!query || query.length < 3) {
      setAddressSuggestions([]);
      return;
    }
    setIsSearchingAddress(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&countrycodes=at&limit=5`);
      const data = await res.json();
      setAddressSuggestions(data);
    } catch (e) {
      console.error('Fehler bei der Adresssuche:', e);
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleAddressChange = (e) => {
    const val = e.target.value;
    updateField('address', val);
    setShowSuggestions(true);
    
    if (addressTimeout.current) clearTimeout(addressTimeout.current);
    addressTimeout.current = setTimeout(() => {
      fetchAddressSuggestions(val);
    }, 800);
  };

  const selectAddress = (addr) => {
    let finalAddr = addr.display_name;
    if (addr.address) {
      const street = addr.address.road || '';
      const house = addr.address.house_number || '';
      const zip = addr.address.postcode || '';
      const city = addr.address.city || addr.address.town || addr.address.village || '';
      if (street && city) {
        finalAddr = `${street} ${house}, ${zip} ${city}`.trim().replace(/ ,/g, ',');
      }
    }
    updateField('address', finalAddr);
    setShowSuggestions(false);
    setAddressSuggestions([]);
  };

  const canAdvanceStep1 = formData.service !== '';
  const isDateValid = formData.date !== '' && formData.date >= getTodayString();
  const canAdvanceStep2 = isDateValid && formData.timePreference !== '';
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const canSubmit =
    formData.name.trim() !== '' &&
    isEmailValid &&
    formData.phone.trim() !== '' &&
    formData.address.trim() !== '';

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStep(4);
      } else {
        const err = await res.json();
        alert(err.error || 'Ein Fehler ist aufgetreten.');
      }
    } catch {
      alert('Verbindungsfehler. Bitte versuchen Sie es erneut.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        {/* Progress Bar */}
        {step < 4 && (
          <div className={styles.progressBar}>
            {STEPS.map((label, i) => {
              const stepNum = i + 1;
              const isActive = step === stepNum;
              const isCompleted = step > stepNum;
              return (
                <div key={label} style={{ display: 'contents' }}>
                  {i > 0 && (
                    <div
                      className={`${styles.progressLine} ${
                        isCompleted || isActive ? styles.progressLineActive : ''
                      }`}
                    />
                  )}
                  <div className={styles.progressStep}>
                    <div
                      className={`${styles.progressCircle} ${
                        isActive ? styles.progressCircleActive : ''
                      } ${isCompleted ? styles.progressCircleCompleted : ''}`}
                    >
                      {isCompleted ? '✓' : stepNum}
                    </div>
                    <span
                      className={`${styles.progressLabel} ${
                        isActive ? styles.progressLabelActive : ''
                      } ${isCompleted ? styles.progressLabelCompleted : ''}`}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Step 1: Service Selection */}
        {step === 1 && (
          <div className={styles.stepContent} key="step1">
            <h1 className={styles.stepTitle}>Termin buchen</h1>
            <p className={styles.stepSubtitle}>
              Wählen Sie Ihre gewünschte Dienstleistung
            </p>

            <div className={styles.serviceGrid}>
              {SERVICES.map((svc) => {
                const isSelected = formData.service === svc.name;
                return (
                  <div
                    key={svc.name}
                    className={`${styles.serviceCard} ${
                      isSelected ? styles.serviceCardSelected : ''
                    }`}
                    onClick={() => updateField('service', svc.name)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ')
                        updateField('service', svc.name);
                    }}
                  >
                    <span
                      className={`${styles.serviceCheckmark} ${
                        isSelected ? styles.serviceCheckmarkVisible : ''
                      }`}
                    >
                      ✓
                    </span>
                    <span className={styles.serviceIcon}>
                      <svc.Icon size={28} strokeWidth={1.8} />
                    </span>
                    <span className={styles.serviceName}>{svc.name}</span>
                  </div>
                );
              })}
            </div>

            <div className={`${styles.buttonRow} ${styles.buttonRowEnd}`}>
              <button
                className="btn btn-primary btn-lg"
                disabled={!canAdvanceStep1}
                onClick={() => setStep(2)}
                style={{ opacity: canAdvanceStep1 ? 1 : 0.5 }}
              >
                Weiter →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div className={styles.stepContent} key="step2">
            <h2 className={styles.stepTitle}>Datum und Uhrzeit wählen</h2>
            <p className={styles.stepSubtitle}>
              Wählen Sie Ihren Wunschtermin
            </p>

            <div className={styles.formSection}>
              <div className={styles.formGrid}>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-date">
                    Datum
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    className="form-input"
                    min={getTodayString()}
                    value={formData.date}
                    onChange={(e) => updateField('date', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="booking-time">
                    Bevorzugte Uhrzeit
                  </label>
                  <select
                    id="booking-time"
                    className="form-select"
                    value={formData.timePreference}
                    onChange={(e) =>
                      updateField('timePreference', e.target.value)
                    }
                  >
                    <option value="">Bitte wählen…</option>
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.buttonRow}>
              <button
                className="btn btn-secondary"
                onClick={() => setStep(1)}
              >
                ← Zurück
              </button>
              <button
                className="btn btn-primary btn-lg"
                disabled={!canAdvanceStep2}
                onClick={() => setStep(3)}
                style={{ opacity: canAdvanceStep2 ? 1 : 0.5 }}
              >
                Weiter →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Contact Details */}
        {step === 3 && (
          <div className={styles.stepContent} key="step3">
            <h2 className={styles.stepTitle}>Ihre Kontaktdaten</h2>
            <p className={styles.stepSubtitle}>
              Damit wir Sie erreichen können
            </p>

            <div className={styles.formSection}>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="booking-name">
                      Name *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      className="form-input"
                      placeholder="Vor- und Nachname"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="booking-email">
                      E-Mail *
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      className="form-input"
                      placeholder="ihre@email.at"
                      pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                      title="Bitte geben Sie eine gültige E-Mail-Adresse ein (z.B. name@beispiel.at)"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="booking-phone">
                      Telefonnummer *
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      className="form-input"
                      placeholder="+43 ..."
                      value={formData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ position: 'relative' }}>
                    <label className="form-label" htmlFor="booking-address">
                      Adresse (in Österreich) *
                    </label>
                    <input
                      id="booking-address"
                      type="text"
                      className="form-input"
                      placeholder="Straße Nr., PLZ Ort"
                      value={formData.address}
                      onChange={handleAddressChange}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      onFocus={() => {
                        if (formData.address.length >= 3) setShowSuggestions(true);
                      }}
                      required
                      autoComplete="off"
                    />
                    
                    {/* Address Autocomplete Dropdown */}
                    {showSuggestions && (addressSuggestions.length > 0 || isSearchingAddress) && (
                      <div className={styles.autocompleteDropdown}>
                        {isSearchingAddress ? (
                          <div className={styles.autocompleteItem}>Sucht...</div>
                        ) : (
                          addressSuggestions.map((addr) => (
                            <div 
                              key={addr.place_id} 
                              className={styles.autocompleteItem}
                              onClick={() => selectAddress(addr)}
                            >
                              {addr.display_name}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="booking-message">
                    Nachricht (optional)
                  </label>
                  <textarea
                    id="booking-message"
                    className="form-textarea"
                    placeholder="Beschreiben Sie kurz Ihr Anliegen…"
                    value={formData.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            </div>

            <div className={styles.buttonRow}>
              <button
                className="btn btn-secondary"
                onClick={() => setStep(2)}
              >
                ← Zurück
              </button>
              <button
                className="btn btn-primary btn-lg"
                disabled={!canSubmit || isSubmitting}
                onClick={handleSubmit}
                style={{ opacity: canSubmit && !isSubmitting ? 1 : 0.5 }}
              >
                {isSubmitting ? (
                  <>
                    <span className={styles.spinner} /> Wird gesendet…
                  </>
                ) : (
                  'Termin anfragen'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && (
          <div className={styles.stepContent} key="step4">
            <div className={styles.confirmationWrapper}>
              <div className={styles.checkmarkCircle}>
                <svg
                  className={styles.checkmarkSvg}
                  viewBox="0 0 24 24"
                >
                  <polyline points="4 12 10 18 20 6" />
                </svg>
              </div>

              <h2 className={styles.confirmTitle}>Vielen Dank!</h2>
              <p className={styles.confirmText}>
                Ihre Terminanfrage wurde erfolgreich gesendet. Wir melden uns in
                Kürze bei Ihnen.
              </p>

              <div className={styles.confirmSummary}>
                <div className={styles.confirmSummaryTitle}>
                  Zusammenfassung Ihrer Anfrage
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>
                    Dienstleistung
                  </span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.service}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>Datum</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.date}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>Uhrzeit</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.timePreference}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>Name</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.name}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>E-Mail</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.email}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>Telefon</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.phone}
                  </span>
                </div>
                <div className={styles.confirmSummaryItem}>
                  <span className={styles.confirmSummaryLabel}>Adresse</span>
                  <span className={styles.confirmSummaryValue}>
                    {formData.address}
                  </span>
                </div>
              </div>

              <Link href="/" className={styles.homeLink}>
                ← Zurück zur Startseite
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
