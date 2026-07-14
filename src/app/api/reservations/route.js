import { NextResponse } from 'next/server';
import { getReservations, addReservation } from '@/lib/db';

export async function GET() {
  try {
    const reservations = await getReservations();
    return NextResponse.json(reservations);
  } catch (error) {
    return NextResponse.json(
      { error: 'Fehler beim Laden der Reservierungen.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const data = await request.json();

    const requiredFields = ['service', 'date', 'timePreference', 'name', 'email', 'phone', 'address'];
    const missingFields = requiredFields.filter((field) => !data[field] || data[field].trim() === '');

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          error: 'Fehlende Pflichtfelder.',
          missingFields,
        },
        { status: 400 }
      );
    }

    const reservation = await addReservation({
      service: data.service.trim(),
      date: data.date.trim(),
      timePreference: data.timePreference.trim(),
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      message: data.message ? data.message.trim() : '',
    });

    return NextResponse.json(reservation, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Fehler beim Erstellen der Reservierung.' },
      { status: 500 }
    );
  }
}
