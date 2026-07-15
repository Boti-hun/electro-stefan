import fs from 'fs';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'reservations.json');

/**
 * Helper to get KV configuration, supporting both Vercel KV and Upstash Redis environment variables.
 */
const getKVConfig = () => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return { url, token };
};

/**
 * Helper to check if Vercel KV / Upstash Redis environment variables are configured.
 */
const isKVEnabled = () => {
  const { url, token } = getKVConfig();
  return !!(url && token);
};

/**
 * Execute a command against Vercel KV / Upstash Redis REST API.
 * @param {Array} command - Upstash command array e.g. ['GET', 'reservations']
 */
async function executeKVCommand(command) {
  const { url, token } = getKVConfig();

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });

  if (!response.ok) {
    throw new Error(`KV command failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.result;
}

/**
 * Ensure the local data directory and reservations file exist (for local fallback).
 */
function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
  }
}

/**
 * Read all reservations, sorted by date descending.
 * @returns {Promise<Array>} Array of reservation objects
 */
export async function getReservations() {
  if (isKVEnabled()) {
    try {
      const result = await executeKVCommand(['GET', 'reservations']);
      if (!result) return [];
      const reservations = typeof result === 'string' ? JSON.parse(result) : result;
      return reservations.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error reading reservations from KV:', error);
      return [];
    }
  }

  try {
    ensureDataFile();
    const raw = await readFile(DATA_FILE, 'utf-8');
    const reservations = JSON.parse(raw);
    return reservations.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (error) {
    console.error('Error reading reservations:', error);
    return [];
  }
}

/**
 * Add a new reservation.
 * @param {Object} data - Reservation data
 * @returns {Promise<Object>} The created reservation
 */
export async function addReservation(data) {
  const newReservation = {
    id: Date.now().toString(),
    ...data,
    status: 'Neu',
    createdAt: new Date().toISOString(),
  };

  if (isKVEnabled()) {
    try {
      const result = await executeKVCommand(['GET', 'reservations']);
      const reservations = result ? (typeof result === 'string' ? JSON.parse(result) : result) : [];
      reservations.push(newReservation);
      await executeKVCommand(['SET', 'reservations', JSON.stringify(reservations)]);
      return newReservation;
    } catch (error) {
      console.error('Error adding reservation to KV:', error);
      throw error;
    }
  }

  try {
    ensureDataFile();
    const raw = await readFile(DATA_FILE, 'utf-8');
    const reservations = JSON.parse(raw);
    reservations.push(newReservation);
    await writeFile(DATA_FILE, JSON.stringify(reservations, null, 2), 'utf-8');
    return newReservation;
  } catch (error) {
    console.error('Error adding reservation:', error);
    throw error;
  }
}

/**
 * Update the status of a reservation by ID.
 * @param {string} id - Reservation ID
 * @param {string} status - New status
 * @returns {Promise<Object|null>} The updated reservation, or null if not found
 */
export async function updateReservationStatus(id, status) {
  if (isKVEnabled()) {
    try {
      const result = await executeKVCommand(['GET', 'reservations']);
      if (!result) return null;
      const reservations = typeof result === 'string' ? JSON.parse(result) : result;

      const index = reservations.findIndex((r) => r.id === id);
      if (index === -1) return null;

      reservations[index].status = status;
      await executeKVCommand(['SET', 'reservations', JSON.stringify(reservations)]);
      return reservations[index];
    } catch (error) {
      console.error('Error updating reservation status in KV:', error);
      throw error;
    }
  }

  try {
    ensureDataFile();
    const raw = await readFile(DATA_FILE, 'utf-8');
    const reservations = JSON.parse(raw);

    const index = reservations.findIndex((r) => r.id === id);
    if (index === -1) return null;

    reservations[index].status = status;
    await writeFile(DATA_FILE, JSON.stringify(reservations, null, 2), 'utf-8');
    return reservations[index];
  } catch (error) {
    console.error('Error updating reservation status:', error);
    throw error;
  }
}
