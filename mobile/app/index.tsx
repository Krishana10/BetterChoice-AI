import { Redirect } from 'expo-router';
import { Loading } from '@/src/components/ui';
import { useAuth } from '@/src/auth/AuthContext';

export default function Index() {
  const { ready, user } = useAuth();
  if (!ready) return <Loading />;
  return <Redirect href={user ? '/(tabs)' : '/(auth)/login'} />;
}
