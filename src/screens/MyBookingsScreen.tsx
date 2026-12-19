import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Booking, getMyBookings } from '@/services/sessionsApi';

export function MyBookingsScreen() {
  const navigation = useNavigation<any>();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      getMyBookings()
        .then((data) => {
          if (active) {
            setBookings(data);
            setError(null);
          }
        })
        .catch((e: Error) => active && setError(e.message))
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#1E1B4B" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.empty}>No bookings yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              navigation.navigate('SessionDetails', {
                sessionId: Number(item.session_id),
              })
            }
          >
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>
                {item.session?.subject ?? `Session ${item.session_id}`}
              </Text>
              {item.checked_in ? <Text style={styles.badge}>Checked in</Text> : null}
            </View>
            {item.session ? (
              <Text style={styles.meta}>
                {item.session.tutor} · {item.session.day} {item.session.start_time.slice(0, 5)}–
                {item.session.end_time.slice(0, 5)} · {item.session.room}
              </Text>
            ) : null}
            {item.topic ? <Text style={styles.meta}>Topic: {item.topic}</Text> : null}
            {item.student_id ? (
              <Text style={styles.meta}>Student ID: {item.student_id}</Text>
            ) : null}
            <Text style={styles.date}>
              Booked {new Date(item.created_at).toLocaleString()}
            </Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F1F1' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  meta: { fontSize: 14, color: '#475569', marginBottom: 2 },
  date: { fontSize: 12, color: '#94A3B8', marginTop: 6 },
  empty: { fontSize: 16, color: '#64748B' },
  error: { fontSize: 14, color: '#B91C1C', textAlign: 'center' },
});