'use client';

import { useState, useEffect, useCallback } from 'react';
import { Lock } from 'lucide-react';
import styles from './page.module.css';

const STATUS_OPTIONS = ['Alle', 'Neu', 'Bestätigt', 'Abgeschlossen', 'Storniert'];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Neu':
      return styles.badgeNeu;
    case 'Bestätigt':
      return styles.badgeBestaetigt;
    case 'Abgeschlossen':
      return styles.badgeAbgeschlossen;
    case 'Storniert':
      return styles.badgeStorniert;
    default:
      return '';
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Alle');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const auth = sessionStorage.getItem('adminAuth');
      if (auth === 'true') {
        setIsAuthenticated(true);
      }
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.username === 'ElektroStefan' && loginData.password === 'test123') {
      setIsAuthenticated(true);
      setLoginError('');
      sessionStorage.setItem('adminAuth', 'true');
    } else {
      setLoginError('Ungültiger Benutzername oder Passwort');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('adminAuth');
  };

  const fetchReservations = useCallback(async () => {
    try {
      const res = await fetch('/api/reservations');
      if (res.ok) {
        const data = await res.json();
        setReservations(data);
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchReservations();
      const interval = setInterval(fetchReservations, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchReservations, isAuthenticated]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations((prev) =>
          prev.map((r) => (r.id === id ? updated : r))
        );
      }
    } catch (error) {
      console.error('Fehler beim Aktualisieren:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Stats
  const totalCount = reservations.length;
  const neuCount = reservations.filter((r) => r.status === 'Neu').length;
  const bestaetigtCount = reservations.filter((r) => r.status === 'Bestätigt').length;
  const abgeschlossenCount = reservations.filter((r) => r.status === 'Abgeschlossen').length;

  // Filtered list
  const filteredReservations = reservations.filter((r) => {
    const matchesStatus =
      statusFilter === 'Alle' || r.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      r.name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.service?.toLowerCase().includes(q) ||
      r.address?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (!isAuthenticated) {
    return (
      <div className={styles.loginWrapper}>
        <div className={`glass-card ${styles.loginCard}`}>
          <div className={styles.loginIcon}>
            <Lock size={32} />
          </div>
          <h1 className={styles.loginTitle}>Admin Login</h1>
          <p className={styles.loginSubtitle}>Bitte melden Sie sich an, um auf das Dashboard zuzugreifen.</p>
          
          <form onSubmit={handleLogin} className={styles.loginForm}>
            {loginError && <div className={styles.loginError}>{loginError}</div>}
            
            <div className="form-group">
              <label className="form-label">Benutzername</label>
              <input
                type="text"
                className="form-input"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Passwort</label>
              <input
                type="password"
                className="form-input"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 'var(--space-md)' }}>
              Anmelden
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Header */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Admin Dashboard</h1>
          <p className={styles.subtitle}>Elektro Stefan — Terminverwaltung</p>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary btn-sm">
          Abmelden
        </button>
      </header>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.statCardGesamt}`}>
          <div className={styles.statCount}>{totalCount}</div>
          <div className={styles.statLabel}>Gesamt</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardNeu}`}>
          <div className={styles.statCount}>{neuCount}</div>
          <div className={styles.statLabel}>Neu</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardBestaetigt}`}>
          <div className={styles.statCount}>{bestaetigtCount}</div>
          <div className={styles.statLabel}>Bestätigt</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardAbgeschlossen}`}>
          <div className={styles.statCount}>{abgeschlossenCount}</div>
          <div className={styles.statLabel}>Abgeschlossen</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <select
          className={styles.filterSelect}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Status filtern"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'Alle' ? 'Alle Status' : opt}
            </option>
          ))}
        </select>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Kunde suchen…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Kunde suchen"
        />
      </div>

      {/* Table / Content */}
      {loading ? (
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner} />
          <span>Termine werden geladen…</span>
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📭</span>
          Keine Termine vorhanden
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.tableHead}>
              <tr>
                <th>Datum</th>
                <th>Uhrzeit</th>
                <th>Kunde</th>
                <th>Telefon</th>
                <th>Service</th>
                <th>Adresse</th>
                <th>Status</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody className={styles.tableBody}>
              {filteredReservations.map((r) => (
                <tr key={r.id}>
                  <td data-label="Datum">{formatDate(r.date)}</td>
                  <td data-label="Uhrzeit">{r.timePreference || '—'}</td>
                  <td data-label="Kunde">
                    <div>
                      <strong>{r.name}</strong>
                      <br />
                      <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>
                        {r.email}
                      </span>
                    </div>
                  </td>
                  <td data-label="Telefon">{r.phone}</td>
                  <td data-label="Service">{r.service}</td>
                  <td data-label="Adresse">{r.address}</td>
                  <td data-label="Status">
                    <span className={getStatusBadgeClass(r.status)}>
                      {r.status}
                    </span>
                  </td>
                  <td data-label="Aktionen">
                    <div className={styles.actionButtons}>
                      {r.status === 'Neu' && (
                        <>
                          <button
                            className={styles.btnConfirm}
                            onClick={() => handleStatusChange(r.id, 'Bestätigt')}
                            disabled={updatingId === r.id}
                          >
                            Bestätigen
                          </button>
                          <button
                            className={styles.btnCancel}
                            onClick={() => handleStatusChange(r.id, 'Storniert')}
                            disabled={updatingId === r.id}
                          >
                            Stornieren
                          </button>
                        </>
                      )}
                      {r.status === 'Bestätigt' && (
                        <>
                          <button
                            className={styles.btnComplete}
                            onClick={() =>
                              handleStatusChange(r.id, 'Abgeschlossen')
                            }
                            disabled={updatingId === r.id}
                          >
                            Abschließen
                          </button>
                          <button
                            className={styles.btnCancel}
                            onClick={() => handleStatusChange(r.id, 'Storniert')}
                            disabled={updatingId === r.id}
                          >
                            Stornieren
                          </button>
                        </>
                      )}
                      {(r.status === 'Abgeschlossen' ||
                        r.status === 'Storniert') && (
                        <span
                          style={{
                            color: 'var(--text-muted)',
                            fontSize: 'var(--font-size-xs)',
                          }}
                        >
                          —
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
