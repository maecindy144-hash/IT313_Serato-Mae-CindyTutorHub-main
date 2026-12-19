import { supabase } from '@/supabase';
import { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase.from('sessions').select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TutorSession[];
}
export type Booking = {
  id: string | number;
  session_id: number | string;
  student_id: string | null;
  topic: string | null;
  checked_in: boolean;
  created_at: string;
  session?: TutorSession;
};

export async function getMyBookings(): Promise<Booking[]> {
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  if (!bookings || bookings.length === 0) {
    return [];
  }

  const ids = bookings.map((b) => b.session_id);
  const { data: sessions, error: sessionsError } = await supabase
    .from('sessions')
    .select('*')
    .in('id', ids);

  if (sessionsError) {
    throw new Error(sessionsError.message);
  }

  return bookings.map((b) => ({
    ...b,
    session: (sessions ?? []).find(
      (s) => String(s.id) === String(b.session_id)
    ) as TutorSession | undefined,
  })) as Booking[];
}

export async function createBooking(input: {
  session_id: number;
  student_id: string;
  topic: string;
}): Promise<void> {
  const { error } = await supabase.from('bookings').insert(input);
  if (error) {
    throw new Error(error.message);
  }
}