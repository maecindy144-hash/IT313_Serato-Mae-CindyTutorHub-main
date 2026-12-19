import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';
import { supabase } from '../supabase';

type Params = { SessionDetails: { sessionId: string | number } };

type SessionRow = {
  id: number;
  subject: string;
  tutor: string;
  category: string;
  description: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
};

type BookingRow = { id: number; checked_in: boolean };

const CHECK_IN_RADIUS_M = 100;

const DAYS: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

function fmtTime(t: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t ?? '');
  if (!m) return t;
  let h = parseInt(m[1], 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m[2]} ${suffix}`;
}

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function SessionDetailsScreen() {
  const route = useRoute<RouteProp<Params, 'SessionDetails'>>();
  const navigation = useNavigation<any>();
  const sessionId = route.params?.sessionId;

  const [session, setSession] = useState<SessionRow | null>(null);
  const [booking, setBooking] = useState<BookingRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [note, setNote] = useState<{ text: string; kind: 'ok' | 'warn' | 'err' } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        if (sessionId === undefined || sessionId === null) {
          setError('No session ID provided.');
          setLoading(false);
          return;
        }
        setError(null);

        const { data, error: dbError } = await supabase
          .from('sessions')
          .select('*')
          .eq('id', sessionId)
          .single();

        if (!active) return;
        if (dbError) {
          setError(dbError.message);
          setLoading(false);
          return;
        }
        setSession(data as SessionRow);

        const { data: rows } = await supabase
          .from('bookings')
          .select('id, checked_in')
          .eq('session_id', sessionId)
          .limit(1);

        if (!active) return;
        setBooking(rows && rows.length > 0 ? (rows[0] as BookingRow) : null);
        setLoading(false);
      }

      void load();
      return () => {
        active = false;
      };
    }, [sessionId])
  );

  const checkIn = async () => {
    if (!session || !booking) return;
    setNote(null);
    setBusy(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        setNote({ text: 'Location permission is needed to check in.', kind: 'err' });
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const d = distanceMeters(
        pos.coords.latitude,
        pos.coords.longitude,
        session.lat,
        session.lng
      );
      if (d > CHECK_IN_RADIUS_M) {
        setNote({
          text: `You are ${Math.round(d)} m away. Move closer to check in.`,
          kind: 'warn',
        });
        return;
      }
      const { error: upErr } = await supabase
        .from('bookings')
        .update({ checked_in: true })
        .eq('id', booking.id);
      if (upErr) {
        setNote({ text: upErr.message, kind: 'err' });
        return;
      }
      setBooking({ ...booking, checked_in: true });
      setNote({ text: 'Checked in. Enjoy your session!', kind: 'ok' });
    } catch (e) {
      setNote({ text: (e as Error).message, kind: 'err' });
    } finally {
      setBusy(false);
    }
  };

  const cancelBooking = async () => {
    if (!booking) return;
    if (!confirmCancel) {
      setConfirmCancel(true);
      setNote({ text: 'Tap "Cancel booking" again to confirm.', kind: 'warn' });
      return;
    }
    setBusy(true);
    const { error: delErr } = await supabase.from('bookings').delete().eq('id', booking.id);
    setBusy(false);
    setConfirmCancel(false);
    if (delErr) {
      setNote({ text: delErr.message, kind: 'err' });
      return;
    }
    setBooking(null);
    setNote({ text: 'Booking cancelled.', kind: 'ok' });
  };

  const remindMe = () => {
    setNote({ text: 'Reminders are not set up yet.', kind: 'warn' });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </View>
    );
  }

  if (error || !session) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? 'Session not found.'}</Text>
      </View>
    );
  }

  const noteStyle =
    note?.kind === 'ok'
      ? styles.noteOk
      : note?.kind === 'err'
      ? styles.noteErr
      : styles.noteWarn;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={[styles.hero, { backgroundColor: session.color || '#2563EB' }]}>
        <Text style={styles.heroLetter}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.sub}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.desc}>{session.description}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor}</Text>

        <Text style={styles.label}>When</Text>
        <Text style={styles.value}>
          {DAYS[session.day] ?? session.day}, {fmtTime(session.start_time)} –{' '}
          {fmtTime(session.end_time)}
        </Text>

        <Text style={styles.label}>Where</Text>
        <Text style={styles.value}>{session.room}</Text>
      </View>

      {booking ? (
        <>
          <Text style={styles.booked}>
            {booking.checked_in
              ? 'You booked this session. Checked in ✓'
              : 'You booked this session.'}
          </Text>

          <View style={styles.row}>
            <Pressable
              style={[styles.btn, styles.navy, booking.checked_in && styles.disabled]}
              onPress={checkIn}
              disabled={busy || booking.checked_in}
            >
              <Text style={styles.btnTextLight}>
                {booking.checked_in ? 'Checked in' : 'Check in'}
              </Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.amber]} onPress={remindMe}>
              <Text style={styles.btnTextDark}>Remind me</Text>
            </Pressable>
          </View>

          {note ? <Text style={[styles.note, noteStyle]}>{note.text}</Text> : null}

          <Pressable style={styles.cancel} onPress={cancelBooking} disabled={busy}>
            <Text style={styles.cancelText}>
              {confirmCancel ? 'Tap again to confirm' : 'Cancel booking'}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          {note ? <Text style={[styles.note, noteStyle]}>{note.text}</Text> : null}
          <Pressable
            style={[styles.btn, styles.navy, { marginTop: 16 }]}
            onPress={() => navigation.navigate('BookSession', { sessionId })}
          >
            <Text style={styles.btnTextLight}>Book this session</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F1F1F1' },
  container: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  hero: {
    height: 110,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroLetter: { color: '#FFFFFF', fontSize: 44, fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 13, color: '#64748B', marginTop: 2, marginBottom: 10 },
  desc: { fontSize: 14, color: '#334155', marginBottom: 14, lineHeight: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  label: { fontSize: 11, color: '#94A3B8', marginTop: 8 },
  value: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  booked: {
    color: '#15803D',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  row: { flexDirection: 'row', gap: 10 },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  navy: { backgroundColor: '#1E1B4B' },
  amber: { backgroundColor: '#FBBF24' },
  disabled: { opacity: 0.5 },
  btnTextLight: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  btnTextDark: { color: '#1E1B4B', fontWeight: '700', fontSize: 15 },
  note: {
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 13,
    overflow: 'hidden',
  },
  noteOk: { backgroundColor: '#DCFCE7', color: '#166534' },
  noteWarn: { backgroundColor: '#FEF3C7', color: '#92400E' },
  noteErr: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
  cancel: {
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelText: { color: '#DC2626', fontWeight: '700', fontSize: 15 },
  errorText: { fontSize: 15, color: '#B00020', textAlign: 'center' },
});