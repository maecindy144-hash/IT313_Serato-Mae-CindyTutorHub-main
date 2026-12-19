import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { supabase } from '@/supabase';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const submit = async () => {
    setMessage(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setMessage({ text: 'Please enter a valid email address.', ok: false });
      return;
    }
    if (password.length < 6) {
      setMessage({ text: 'Password must be at least 6 characters.', ok: false });
      return;
    }

    setLoading(true);
    const creds = { email: email.trim(), password };

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp(creds);
      setLoading(false);
      if (error) {
        setMessage({ text: error.message, ok: false });
      } else if (!data.session) {
        setMessage({
          text: 'Account created! We sent a confirmation link to your email. Click it, then come back and log in.',
          ok: true,
        });
        setIsSignUp(false);
        setPassword('');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword(creds);
      setLoading(false);
      if (error) {
        setMessage({
          text: error.message.toLowerCase().includes('not confirmed')
            ? 'Please confirm your email first. Check your inbox (and Spam).'
            : error.message,
          ok: false,
        });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.subtitle}>
        {isSignUp ? 'Create your account' : 'Log in to continue'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {message ? (
        <Text style={[styles.message, { color: message.ok ? '#15803D' : '#B91C1C' }]}>
          {message.text}
        </Text>
      ) : null}

      <Pressable style={styles.button} onPress={submit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>{isSignUp ? 'Create Account' : 'Log In'}</Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => {
          setIsSignUp(!isSignUp);
          setMessage(null);
        }}
      >
        <Text style={styles.link}>
          {isSignUp ? 'Already have an account? Log in' : 'No account? Create one'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F1F1F1',
  },
  title: { fontSize: 32, fontWeight: '800', color: '#1E1B4B', textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', marginBottom: 24 },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
  },
  message: { fontSize: 14, textAlign: 'center', marginBottom: 12 },
  button: {
    backgroundColor: '#1E1B4B',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  link: { color: '#1E1B4B', textAlign: 'center', fontWeight: '600' },
});