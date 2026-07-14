import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* ---- Company ---- */}
          <div>
            <div className={styles.brand}>
              <span className={styles.brandIcon}>⚡</span>
              ELEKTRO STEFAN
            </div>
            <p className={styles.tagline}>
              Ihr Fachmann für Elektrotechnik seit 2003.
              <br />
              Zuverlässig, schnell und fair — rund um die Uhr.
            </p>
            <p className={styles.legal}>Szabo-Bertok OG</p>
          </div>

          {/* ---- Quick links ---- */}
          <div>
            <h4 className={styles.columnTitle}>Schnellzugriff</h4>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link href="/">Startseite</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/#leistungen">Leistungen</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/#preise">Preise</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/termin">Termin buchen</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/admin">Admin</Link>
              </li>
            </ul>
          </div>

          {/* ---- Contact ---- */}
          <div>
            <h4 className={styles.columnTitle}>Kontakt</h4>
            <div className={styles.contactList}>
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>📍</span>
                <span>
                  Kleine Stadtgutgasse 12, Tür 3
                  <br />
                  1020 Wien, Österreich
                </span>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>📞</span>
                <a href="tel:+436607074822">+43 660-7074822</a>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactIcon}>✉️</span>
                <a href="mailto:elektrostefan.wien@gmail.com">
                  elektrostefan.wien@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ---- Bottom bar ---- */}
        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © 2026 Elektro Stefan. Alle Rechte vorbehalten.
          </p>
        </div>
      </div>
    </footer>
  );
}
