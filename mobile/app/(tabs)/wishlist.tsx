import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { FlatList, Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getWishlist, removeWishlist } from '@/src/api/shopping';
import { errorMessage } from '@/src/api/client';
import { Empty, Loading, Notice, Screen } from '@/src/components/ui';
import { money, theme } from '@/src/theme';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const wishlist = useQuery({ queryKey: ['wishlist'], queryFn: getWishlist });
  const remove = useMutation({
    mutationFn: removeWishlist,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink }}>Saved</Text>
        <Text style={{ color: theme.muted, marginTop: 4, marginBottom: 8 }}>Products you want to watch.</Text>
      </View>
      {wishlist.isLoading ? <Loading /> : null}
      {wishlist.isError ? <View style={{ padding: 20 }}><Notice message={errorMessage(wishlist.error)} /></View> : null}
      <FlatList
        data={wishlist.data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        ListEmptyComponent={
          wishlist.isLoading ? undefined : <Empty title="Nothing saved yet" body="Open a product and tap Save to keep it here." />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.productId } })}
            style={{ backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: theme.line, overflow: 'hidden', flexDirection: 'row' }}>
            {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={{ width: 88, height: 88 }} /> : <View style={{ width: 88, height: 88, backgroundColor: theme.mint }} />}
            <View style={{ flex: 1, padding: 12 }}>
              <Text numberOfLines={2} style={{ color: theme.ink, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: theme.gold, fontWeight: '800', marginTop: 6 }}>{money(item.price, item.currency)}</Text>
              <Pressable onPress={() => remove.mutate(item.productId)}>
                <Text style={{ color: theme.danger, fontWeight: '700', marginTop: 6 }}>Remove</Text>
              </Pressable>
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}
