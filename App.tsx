import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/components/AuthContext';
import { RootNavigator } from '@/screens/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}