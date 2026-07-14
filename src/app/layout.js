import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';

export const metadata = {
  title: 'Elektro Stefan | Elektro-Notdienst Wien',
  description:
    'Elektro Stefan – Ihr zuverlässiger Elektro-Notdienst in Wien. Elektroinstallationen, Reparaturen, Smart Home, E-Ladestationen und 24/7 Notdienst. Faire Preise, schnelle Hilfe. Szabo-Bertok OG.',
  keywords: [
    'Elektriker Wien',
    'Elektro-Notdienst',
    'Elektroinstallation',
    'Smart Home Wien',
    'E-Ladestation',
    'Elektro Stefan',
  ],
  openGraph: {
    title: 'Elektro Stefan | Elektro-Notdienst Wien',
    description:
      'Ihr zuverlässiger Elektriker in Wien – Installationen, Reparaturen, Smart Home und 24/7 Notdienst.',
    locale: 'de_AT',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
