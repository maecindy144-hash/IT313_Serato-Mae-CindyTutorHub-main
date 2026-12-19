import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { supabase } from '@/supabase';
import { createBooking } from '@/services/sessionsApi';

type Params = { BookSession: { sessionId: number } };

type SessionInfo = {
  subject: string;
  tutor: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
};

export function BookSessionScreen() {
  const route = useRoute<RouteProp<Params, 'BookSession'>>();
  const navigation = useNavigation<any>();
  const sessionId = route.params?.sessionId;

  const [session, setSession] = useState<SessionInfo | null>(null);
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<{ studentId?: string; topic?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sessionId === undefined) return;
    supabase
      .from('sessions')
      .select('subject, tutor, day, start_time, end_time, room')
      .eq('id', sessionId)
      .single()
      .then(({ data }) => setSession((data as SessionInfo) ?? null));
  }, [sessionId]);

  const validate = () => {
    const next: { studentId?: string; topic?: string } = {};
    const sid = studentId.trim();
    const tp = topic.trim();

    if (!sid) {
      next.studentId = 'Student ID is required.';
    } else if (!/^[A-Za-z0-9-]{5,20}$/.test(sid)) {
      next.studentId = 'Use 5 to 20 letters, numbers or dashes.';
    }

    if (!tp) {
      next.topic = 'Please tell the tutor what you need help with.';
    } else if (tp.length < 3) {
      next.topic = 'Topic must be at least 3 characters.';
    } else if (tp.length > 100) {
      next.topic = 'Topic must be 100 characters or less.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    setFormError(null);
    if (!validate()) return;
    if (sessionId === undefined) {
      setFormError('No session selected.');
      return;
    }

    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('bookings')
        .select('id')
        .eq('session_id', sessionId)
        .limit(1);

      if (existing && existing.length > 0) {
        setFormError('You already booked this session.');
        return;
      }

      await createBooking({
        session_id: sessionId,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });
      navigation.goBack();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {session ? (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>{session.subject}</Text>
            <Text style={styles.summaryMeta}>
              {session.tutor} · {session.day} {session.start_time.slice(0, 5)}–
              {session.end_time.slice(0, 5)} · {session.room}
            </Text>
          </View>
        ) : null}

        <Text style={styles.label}>Student ID</Text>
        <TextInput
          style={[styles.input, errors.studentId && styles.inputError]}
          placeholder="e.g. 2023-00123"
          autoCapitalize="characters"
          value={studentId}
          onChangeText={setStudentId}
        />
        {errors.studentId ? <Text style={styles.error}>{errors.studentId}</Text> : null}

        <Text style={styles.label}>What do you need help with?</Text>
        <TextInput
          style={[styles.input, styles.multiline, errors.topic && styles.inputError]}
          placeholder="e.g. Linked lists and stacks"
          multiline
          value={topic}
          onChangeText={setTopic}
        />
        {errors.topic ? <Text style={styles.error}>{errors.topic}</Text> : null}

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Pressable style={styles.button} onPress={submit} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Confirm booking</Text>
          )}
        </Pressable>

        <Pressable onPress={() => navigation.goBack()} disabled={saving}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F1F1F1' },
  container: { padding: 16, paddingBottom: 32 },
  summary: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  summaryTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  summaryMeta: { fontSize: 13, color: '#64748B', marginTop: 4 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  inputError: { borderColor: '#DC2626' },
  error: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  formError: {
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
    marginTop: 14,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: '#1E1B4B',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  cancel: { color: '#1E1B4B', textAlign: 'center', fontWeight: '600', marginTop: 14 },
});