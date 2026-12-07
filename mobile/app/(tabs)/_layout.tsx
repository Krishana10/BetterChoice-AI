import { Redirect, Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Loading } from '@/src/components/ui';
import { useAuth } from '@/src/auth/AuthContext';
import { theme } from '@/src/theme';

function Icon({
  name,
  color,
}: {
  name: 'home' | 'search' | 'bookmark' | 'notifications' | 'person';
  color: string;
}) {
  return <SymbolView name={{ ios: 'circle.fill', android: name, web: name }} tintColor={color} size={24} />;
}

export default function TabLayout() {
  const { ready, user } = useAuth();
  if (!ready) return <Loading />;
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: '#7D948B',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: theme.line,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Icon name="home" color={String(color)} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <Icon name="search" color={String(color)} /> }} />
      <Tabs.Screen name="wishlist" options={{ title: 'Saved', tabBarIcon: ({ color }) => <Icon name="bookmark" color={String(color)} /> }} />
      <Tabs.Screen name="alerts" options={{ title: 'Alerts', tabBarIcon: ({ color }) => <Icon name="notifications" color={String(color)} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <Icon name="person" color={String(color)} /> }} />
    </Tabs>
  );
}
