import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/src/api/client';
import { getAlerts, removeAlert } from '@/src/api/shopping';
import { Empty, Loading, Notice, Screen } from '@/src/components/ui';
import { money, theme } from '@/src/theme';

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const alerts = useQuery({ queryKey: ['alerts'], queryFn: getAlerts });
  const remove = useMutation({
    mutationFn: removeAlert,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });

  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink }}>Price alerts</Text>
        <Text style={{ color: theme.muted, marginTop: 4, marginBottom: 8 }}>
          Your target is saved. Push delivery comes in a later phase.
        </Text>
      </View>
      {alerts.isLoading ? <Loading /> : null}
      {alerts.isError ? (
        <View style={{ padding: 20 }}>
          <Notice message={errorMessage(alerts.error)} />
        </View>
      ) : null}
      <FlatList
        data={alerts.data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        ListEmptyComponent={
          alerts.isLoading ? undefined : (
            <Empty title="No alerts" body="Set a target price on a product when you want to wait for a drop." />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.productId } })}
            style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.line }}>
            <Text style={{ color: theme.ink, fontWeight: '800' }}>{item.name}</Text>
            <Text style={{ color: theme.muted, marginTop: 8 }}>Target {money(item.targetPrice, item.currency)}</Text>
            <Text style={{ color: theme.ink, marginTop: 4 }}>Now {money(item.currentPrice, item.currency)}</Text>
            <Text style={{ color: item.reached ? theme.primary : theme.gold, fontWeight: '700', marginTop: 8 }}>
              {item.reached ? 'Target reached' : 'Waiting for a drop'}
            </Text>
            <Pressable onPress={() => remove.mutate(item.id)}>
              <Text style={{ color: theme.danger, fontWeight: '700', marginTop: 10 }}>Delete alert</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </Screen>
  );
}
