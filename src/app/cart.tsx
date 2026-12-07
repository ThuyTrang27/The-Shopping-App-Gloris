import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import {
  fetchCart,
  removeFromCart,
  updateCartQuantity,
  type CartItem,
} from '../components/database';
import { showAlert, showConfirm } from '../utils/alert';
import { getProductImageSource } from '../utils/image-helper';

export default function CartScreen() {
  const { user, refreshCartCount } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(() => Boolean(user));

  const loadCart = useCallback(async () => {
    if (!user) return;
    try {
      const data = await fetchCart(user.id);
      setItems(data);
      await refreshCartCount();
    } catch (error) {
      console.error('Unable to load cart:', error);
      showAlert('Lỗi', 'Không thể tải giỏ hàng.');
    } finally {
      setLoading(false);
    }
  }, [user, refreshCartCount]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchCart(user.id)
      .then((data) => {
        if (!active) return;
        setItems(data);
        refreshCartCount();
      })
      .catch((error: unknown) => {
        console.error('Unable to load cart:', error);
        showAlert('Lỗi', 'Không thể tải giỏ hàng.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, refreshCartCount]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Bạn chưa đăng nhập</Text>
          <Text style={styles.emptySubtitle}>
            Vui lòng đăng nhập để xem và quản lý giỏ hàng của bạn.
          </Text>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.actionBtnText}>Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const changeQuantity = async (item: CartItem, delta: number) => {
    try {
      if (item.quantity + delta < 1) {
        showConfirm(
          'Xóa sản phẩm',
          `Bạn có chắc muốn xóa "${item.name}" khỏi giỏ hàng?`,
          async () => {
            await removeFromCart(user.id, item.id);
            await loadCart();
          }
        );
      } else {
        await updateCartQuantity(user.id, item.id, item.quantity + delta);
        await loadCart();
      }
    } catch (error) {
      console.error('Unable to update cart:', error);
      showAlert('Lỗi', 'Không thể cập nhật giỏ hàng.');
    }
  };

  const deleteItem = (productId: number, productName: string) => {
    showConfirm(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa "${productName}" khỏi giỏ hàng?`,
      async () => {
        try {
          await removeFromCart(user.id, productId);
          await loadCart();
        } catch (error) {
          console.error('Unable to remove cart item:', error);
          showAlert('Lỗi', 'Không thể xóa sản phẩm khỏi giỏ hàng.');
        }
      }
    );
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6658D3" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />

      <View style={styles.content}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.push('/')}>
            <Text style={styles.backLink}>‹ Tiếp tục mua sắm</Text>
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Giỏ hàng ({items.length})</Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.cartEmptyIcon}>🛒</Text>
            <Text style={styles.emptyTitle}>Giỏ hàng của bạn đang trống</Text>
            <Text style={styles.emptySubtitle}>
              Hãy khám phá các mẫu bánh kem ngon tuyệt của chúng tôi nhé!
            </Text>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/')}
            >
              <Text style={styles.actionBtnText}>Xem danh mục bánh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <View style={styles.imageBox}>
                    {getProductImageSource(item.img) ? (
                      <Image
                        source={getProductImageSource(item.img)!}
                        style={styles.image}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={{ fontSize: 30 }}>🎂</Text>
                    )}
                  </View>

                  <View style={styles.info}>
                    <TouchableOpacity
                      onPress={() =>
                        router.push({
                          pathname: '/product-detail',
                          params: { id: String(item.id) },
                        })
                      }
                    >
                      <Text style={styles.name}>{item.name}</Text>
                    </TouchableOpacity>

                    <Text style={styles.price}>
                      {item.price.toLocaleString('vi-VN')} đ
                    </Text>

                    <View style={styles.quantityRow}>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => changeQuantity(item, -1)}
                      >
                        <Text style={styles.quantityText}>−</Text>
                      </TouchableOpacity>

                      <Text style={styles.quantityValue}>{item.quantity}</Text>

                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => changeQuantity(item, 1)}
                      >
                        <Text style={styles.quantityText}>＋</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.trailing}>
                    <Text style={styles.lineTotal}>
                      {(item.price * item.quantity).toLocaleString('vi-VN')} đ
                    </Text>
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => deleteItem(item.id, item.name)}
                    >
                      <Text style={styles.remove}>Xóa</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />

            <View style={styles.footer}>
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Tổng tiền thanh toán:</Text>
                <Text style={styles.total}>
                  {total.toLocaleString('vi-VN')} đ
                </Text>
              </View>

              <TouchableOpacity
                style={styles.checkout}
                onPress={() => router.push('/checkout')}
              >
                <Text style={styles.checkoutText}>
                  Tiến hành đặt hàng ({items.length}) ➔
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  content: { flex: 1, padding: 18 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  topBar: {
    marginBottom: 16,
  },
  backLink: {
    color: '#6658D3',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 8,
  },
  pageTitle: {
    color: '#292545',
    fontSize: 22,
    fontWeight: '800',
  },
  cartEmptyIcon: {
    fontSize: 50,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#292545',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#777',
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 320,
  },
  actionBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  actionBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  list: { paddingBottom: 16 },
  card: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFF',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    alignItems: 'center',
  },
  imageBox: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: { flex: 1, marginLeft: 14 },
  name: { color: '#292545', fontSize: 15, fontWeight: '700' },
  price: { color: '#C03B4A', marginTop: 4, fontWeight: '700', fontSize: 13 },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  quantityButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#F0EEFF',
  },
  quantityText: { color: '#6658D3', fontSize: 16, fontWeight: '800' },
  quantityValue: { color: '#292545', fontWeight: '800', fontSize: 14 },
  trailing: { alignItems: 'flex-end', justifyContent: 'space-between', height: 70 },
  lineTotal: { color: '#292545', fontWeight: '800', fontSize: 14 },
  removeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#FFF0F0',
  },
  remove: { color: '#C03B4A', fontSize: 11, fontWeight: '700' },
  footer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: '#E6E6F0',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  totalLabel: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  total: { color: '#C03B4A', fontSize: 20, fontWeight: '800' },
  checkout: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#6658D3',
  },
  checkoutText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
});
