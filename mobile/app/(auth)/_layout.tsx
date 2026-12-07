import { Redirect, Stack } from 'expo-router';
import { Loading } from '@/src/components/ui';
import { useAuth } from '@/src/auth/AuthContext';

export default function AuthLayout() {
  const { ready, user } = useAuth();
  if (!ready) return <Loading />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
