import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TextInput, View } from 'react-native';
import { errorMessage } from '@/src/api/client';
import { addWishlist, getOffers, getPriceHistory, getProduct, removeWishlist, saveAlert } from '@/src/api/shopping';
import { Button, Loading, Notice, Screen } from '@/src/components/ui';
import { money, theme } from '@/src/theme';
import { rememberProduct } from '@/src/utils/recent';

function PriceChart({ points }: { points: { price: number }[] }) {
  if (points.length < 2) return null;
  const prices = points.map((point) => point.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 96, gap: 8, marginTop: 12 }}>
      {points.map((point, index) => (
        <View key={`${point.price}-${index}`} style={{ flex: 1, alignItems: 'center' }}>
          <View
            style={{
              width: '100%',
              height: 18 + ((point.price - min) / span) * 70,
              borderRadius: 8,
              backgroundColor: index === points.length - 1 ? theme.primary : '#C9E6DC',
            }}
          />
        </View>
      ))}
    </View>
  );
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = String(id);
  const queryClient = useQueryClient();
  const [target, setTarget] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const product = useQuery({ queryKey: ['product', productId], queryFn: () => getProduct(productId) });
  const offers = useQuery({ queryKey: ['offers', productId], queryFn: () => getOffers(productId) });
  const history = useQuery({ queryKey: ['history', productId], queryFn: () => getPriceHistory(productId) });
  useEffect(() => {
    if (!product.data) return;
    rememberProduct({
      id: product.data.id,
      name: product.data.name,
      brand: product.data.brand,
      price: history.data?.current ?? product.data.basePrice,
      currency: history.data?.currency ?? product.data.currency,
    });
  }, [product.data, history.data?.current, history.data?.currency]);

  const saved = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { getWishlist } = await import('@/src/api/shopping');
      return getWishlist();
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const exists = (saved.data ?? []).some((item) => item.productId === productId);
      if (exists) await removeWishlist(productId);
      else await addWishlist(productId);
    },
    onSuccess: async () => {
      setError('');
      setMessage('Wishlist updated');
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const alert = useMutation({
    mutationFn: () => saveAlert(productId, Number(target)),
    onSuccess: async () => {
      setError('');
      setMessage('Target price saved');
      setTarget('');
      await queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
    onError: (err) => setError(errorMessage(err)),
  });

  if (product.isLoading || history.isLoading) return <Loading />;
  if (product.isError || !product.data) {
    return (
      <Screen>
        <View style={{ padding: 20 }}>
          <Notice message={errorMessage(product.error)} />
        </View>
      </Screen>
    );
  }

  const item = product.data;
  const isSaved = (saved.data ?? []).some((entry) => entry.productId === productId);
  const currency = history.data?.currency ?? item.currency;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={{ height: 220, backgroundColor: theme.mint }} />
        ) : (
          <View style={{ height: 180, backgroundColor: theme.mint }} />
        )}
        <View style={{ padding: 20 }}>
          <Text style={{ color: theme.muted, fontWeight: '700' }}>{item.brand}</Text>
          <Text style={{ color: theme.ink, fontSize: 26, fontWeight: '800', marginTop: 4 }}>{item.name}</Text>
          <Text style={{ color: theme.muted, marginTop: 6 }}>{Number(item.ratingAvg).toFixed(1)}★ · {item.reviewCount} reviews</Text>
          {item.description ? <Text style={{ color: theme.ink, marginTop: 12, lineHeight: 22 }}>{item.description}</Text> : null}

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Stat label="Now" value={money(history.data?.current, currency)} />
            <Stat label="Lowest" value={money(history.data?.lowest, currency)} />
            <Stat label="Highest" value={money(history.data?.highest, currency)} />
          </View>
          <PriceChart points={history.data?.points ?? []} />

          <Text style={{ color: theme.ink, fontSize: 18, fontWeight: '800', marginTop: 22, marginBottom: 10 }}>Stores</Text>
          {(offers.data ?? []).map((offer) => (
            <View key={offer.id} style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: theme.line, flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: theme.ink, fontWeight: '700' }}>{offer.marketplaceName}</Text>
                <Text style={{ color: theme.muted, marginTop: 2 }}>{offer.availability.replaceAll('_', ' ')}</Text>
              </View>
              <Text style={{ color: theme.gold, fontWeight: '800', fontSize: 16 }}>{money(offer.price, offer.currency)}</Text>
            </View>
          ))}
          {offers.data?.length === 0 ? <Text style={{ color: theme.muted }}>No store offers yet.</Text> : null}

          {(item.attributes ?? []).length > 0 ? (
            <View style={{ marginTop: 12 }}>
              {item.attributes.map((attribute) => (
                <Text key={attribute.key} style={{ color: theme.ink, marginTop: 4 }}>
                  {attribute.key}: {attribute.value}
                </Text>
              ))}
            </View>
          ) : null}

          {error ? <View style={{ marginTop: 14 }}><Notice message={error} /></View> : null}
          {message ? <Text style={{ color: theme.primary, fontWeight: '700', marginTop: 12 }}>{message}</Text> : null}

          <Button label={isSaved ? 'Remove from saved' : 'Save product'} variant="ghost" loading={save.isPending} onPress={() => save.mutate()} />

          <Text style={{ color: theme.ink, fontWeight: '800', marginTop: 18 }}>Notify me at</Text>
          <TextInput
            value={target}
            onChangeText={setTarget}
            keyboardType="numeric"
            placeholder="50000"
            placeholderTextColor="#93A79E"
            style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: theme.line, padding: 14, marginTop: 8, color: theme.ink }}
          />
          <Button
            label="Set target price"
            loading={alert.isPending}
            onPress={() => {
              const amount = Number(target);
              if (!Number.isFinite(amount) || amount < 1) {
                setError('Enter a target price of at least 1.');
                return;
              }
              alert.mutate();
            }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: theme.line }}>
      <Text style={{ color: theme.muted, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: theme.ink, fontWeight: '800', marginTop: 4 }}>{value}</Text>
    </View>
  );
}
