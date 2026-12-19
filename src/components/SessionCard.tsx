import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked?: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

export function SessionCard({
  session,
  booked = false,
  conflict = false,
  onPress,
}: SessionCardProps) {
  const initial = session.subject.charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {booked && (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>Booked</Text>
            </View>
          )}
          {!booked && conflict && (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictText}>Conflict</Text>
            </View>
          )}
        </View>

        <Text style={styles.meta}>
          {session.category} · {session.day} {session.start_time}
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  subject: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
  },
  bookedBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  bookedText: {
    color: '#1E1B4B',
    fontSize: 11,
    fontWeight: '700',
  },
  conflictBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  conflictText: {
    color: '#B91C1C',
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
});