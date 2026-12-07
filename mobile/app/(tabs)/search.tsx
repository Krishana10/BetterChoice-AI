import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { searchProducts } from '@/src/api/shopping';
import { errorMessage } from '@/src/api/client';
import { Empty, Loading, Notice, Screen } from '@/src/components/ui';
import { money, theme } from '@/src/theme';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const products = useQuery({
    queryKey: ['products', query],
    queryFn: () => searchProducts(query),
  });

  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink }}>Search</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Product or brand"
          placeholderTextColor="#93A79E"
          style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: theme.line, padding: 14, marginTop: 14, color: theme.ink }}
        />
      </View>
      {products.isLoading ? <Loading /> : null}
      {products.isError ? <View style={{ padding: 20 }}><Notice message={errorMessage(products.error)} /></View> : null}
      <FlatList
        data={products.data?.content ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        ListEmptyComponent={
          products.isLoading ? undefined : <Empty title="No products" body="Try another name, or add the catalog from the backend seed." />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
            style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: theme.line }}>
            {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={{ width: 92, height: 92 }} /> : <View style={{ width: 92, height: 92, backgroundColor: theme.mint }} />}
            <View style={{ flex: 1, padding: 12 }}>
              <Text numberOfLines={2} style={{ color: theme.ink, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: theme.muted, marginTop: 4 }}>{item.brand} · {item.ratingAvg.toFixed(1)}★</Text>
              <Text style={{ color: theme.gold, fontWeight: '800', marginTop: 6 }}>{money(item.basePrice, item.currency)}</Text>
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}
