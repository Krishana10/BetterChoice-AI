import { useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_URL } from '@/src/api/client';
import { useAuth } from '@/src/auth/AuthContext';
import { Button, Screen } from '@/src/components/ui';
import { theme } from '@/src/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();

  return (
    <Screen>
      <View style={{ padding: 20, paddingTop: insets.top + 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink }}>Profile</Text>
        <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 18, marginTop: 18, borderWidth: 1, borderColor: theme.line }}>
          <Text style={{ color: theme.ink, fontSize: 20, fontWeight: '800' }}>{user?.fullName}</Text>
          <Text style={{ color: theme.muted, marginTop: 4 }}>{user?.email}</Text>
        </View>
        <View style={{ backgroundColor: theme.mint, borderRadius: 18, padding: 16, marginTop: 16 }}>
          <Text style={{ color: theme.primaryDark, fontWeight: '700' }}>Connected API</Text>
          <Text style={{ color: theme.ink, marginTop: 6 }}>{API_URL}</Text>
          <Text style={{ color: theme.muted, marginTop: 8, lineHeight: 20 }}>
            Emulator uses 10.0.2.2. A physical phone needs your computer’s LAN address in mobile/.env.
          </Text>
        </View>
        <Button
          label="Sign out"
          variant="danger"
          onPress={async () => {
            queryClient.clear();
            await logout();
          }}
        />
      </View>
    </Screen>
  );
}
