import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/supabase';

export function ProfileScreen() {
  const [email, setEmail] = useState<string>('Not signed in');
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email);
    });
  }, []);

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow camera access to take a photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  const choosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  return (
    <SafeAreaView style={styles.container}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={styles.initial}>{email.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <Text style={styles.email}>{email}</Text>

      <Pressable style={styles.button} onPress={takePhoto}>
        <Text style={styles.buttonText}>Take Photo</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary]} onPress={choosePhoto}>
        <Text style={[styles.buttonText, { color: '#1E1B4B' }]}>Choose from Gallery</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary]} onPress={() => supabase.auth.signOut()}>
        <Text style={[styles.buttonText, { color: '#1E1B4B' }]}>Log Out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24, backgroundColor: '#F1F1F1' },
  avatar: { width: 120, height: 120, borderRadius: 60, marginTop: 24 },
  placeholder: { backgroundColor: '#1E1B4B', alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontSize: 48, fontWeight: '700' },
  email: { fontSize: 18, fontWeight: '600', color: '#0F172A', marginVertical: 16 },
  button: {
    width: '100%',
    backgroundColor: '#1E1B4B',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondary: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#1E1B4B' },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});