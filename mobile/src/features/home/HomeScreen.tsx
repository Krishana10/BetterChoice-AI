import { useMutation, useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/src/api/client';
import { analyzeUrl, getAlerts, getDeals } from '@/src/api/products.api';
import { useAuth } from '@/src/features/auth/AuthContext';
import { Button, Notice, ProductCard, Screen, SectionTitle } from '@/src/components/ui';
import { money, theme } from '@/src/theme';
import { loadRecent } from '@/src/utils/recent';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const deals = useQuery({ queryKey: ['deals'], queryFn: getDeals });
  const alerts = useQuery({ queryKey: ['alerts'], queryFn: getAlerts });
  const recent = useQuery({ queryKey: ['recent'], queryFn: loadRecent });
  const refreshRecent = recent.refetch;
  const analyze = useMutation({
    mutationFn: analyzeUrl,
    onSuccess: (result) => {
      setUrl('');
      setError('');
      router.push({ pathname: '/product/[id]', params: { id: result.productId } });
    },
    onError: (err) => setError(errorMessage(err)),
  });

  useFocusEffect(useCallback(() => { refreshRecent(); }, [refreshRecent]));

  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: theme.primary, fontWeight: '800' }}>BetterChoice</Text>
            <Text style={{ color: theme.ink, fontSize: 28, fontWeight: '800' }}>Hello, {firstName}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{firstName.slice(0, 1).toUpperCase()}</Text>
          </Pressable>
        </View>
        <Text style={{ color: theme.muted, marginTop: 8, marginBottom: 16 }}>Shop anywhere. Compare everywhere.</Text>

        <Pressable onPress={() => router.push('/(tabs)/search')} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.line }}>
          <Text style={{ color: '#93A79E' }}>Search products</Text>
        </Pressable>

        <View style={{ backgroundColor: theme.primaryDark, borderRadius: 22, padding: 18, marginTop: 16 }}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>Paste a product link</Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="https://www.amazon.in/dp/..."
            placeholderTextColor="#9FB8AE"
            style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, color: theme.ink, marginTop: 12 }}
          />
          {error ? <View style={{ marginTop: 12 }}><Notice message={error} /></View> : null}
          <Button
            label="Analyze link"
            loading={analyze.isPending}
            onPress={() => {
              if (!url.startsWith('http')) {
                setError('Paste a full http or https product link.');
                return;
              }
              analyze.mutate(url.trim());
            }}
          />
        </View>

        <SectionTitle title="Trending deals" />
        {deals.isLoading ? <Text style={{ color: theme.muted }}>Loading deals…</Text> : null}
        {deals.isError ? (
          <View>
            <Notice message={errorMessage(deals.error)} />
            <Button label="Retry" variant="ghost" onPress={() => deals.refetch()} />
          </View>
        ) : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(deals.data ?? []).map((deal) => (
            <ProductCard
              key={deal.productId}
              compact
              name={deal.name}
              brand={deal.brand}
              price={deal.price}
              currency={deal.currency}
              imageUrl={deal.imageUrl}
              meta={`${deal.marketplaceName} · ${deal.offerCount} stores`}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: deal.productId } })}
            />
          ))}
        </ScrollView>

        <SectionTitle title="Price alerts" action="See all" onAction={() => router.push('/alerts')} />
        {(alerts.data ?? []).slice(0, 3).map((alert) => (
          <Pressable
            key={alert.id}
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: alert.productId } })}
            style={{ backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: theme.line }}>
            <Text style={{ color: theme.ink, fontWeight: '700' }}>{alert.name}</Text>
            <Text style={{ color: theme.muted, marginTop: 4 }}>
              Target {money(alert.targetPrice, alert.currency)} · now {money(alert.currentPrice, alert.currency)}
            </Text>
          </Pressable>
        ))}
        {alerts.data?.length === 0 ? <Text style={{ color: theme.muted }}>No target prices yet.</Text> : null}

        <SectionTitle title="Recent products" />
        {(recent.data ?? []).map((item) => (
          <View key={item.id} style={{ marginBottom: 10 }}>
            <ProductCard
              name={item.name}
              brand={item.brand}
              price={item.price}
              currency={item.currency}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
            />
          </View>
        ))}
        {recent.data?.length === 0 ? <Text style={{ color: theme.muted }}>Products you open will show up here.</Text> : null}
      </ScrollView>
    </Screen>
  );
}
