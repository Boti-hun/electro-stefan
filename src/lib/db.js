import fs from 'fs';
import { readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'reservations.json');

/**
 * Ensure the data directory and reservations file exist.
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
  try {
    ensureDataFile();
    const raw = await readFile(DATA_FILE, 'utf-8');
    const reservations = JSON.parse(raw);

    const newReservation = {
      id: Date.now().toString(),
      ...data,
      status: 'Neu',
      createdAt: new Date().toISOString(),
    };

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
