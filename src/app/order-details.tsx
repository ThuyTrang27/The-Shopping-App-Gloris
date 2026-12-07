import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import { fetchOrder, type Order, type OrderItem } from '../components/database';
import { showAlert } from '../utils/alert';

export default function OrderDetailsScreen() {
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const parsedOrderId = Number(id);
  const validOrderId = Boolean(
    id && Number.isInteger(parsedOrderId) && parsedOrderId > 0
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(() => Boolean(user && validOrderId));

  useEffect(() => {
    if (!user || !validOrderId) return;

    let active = true;
    fetchOrder(user.id, parsedOrderId)
      .then((result) => {
        if (!active) return;
        setOrder(result?.order ?? null);
        setItems(result?.items ?? []);
      })
      .catch((error: unknown) => {
        console.error('Unable to load order details:', error);
        showAlert('Lỗi', 'Không thể tải chi tiết đơn hàng.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [parsedOrderId, user, validOrderId]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.empty}>Vui lòng đăng nhập để xem đơn hàng.</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.buttonText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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

  if (!order) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.empty}>Không tìm thấy thông tin đơn hàng này.</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/orders')}
          >
            <Text style={styles.buttonText}>‹ Quay lại lịch sử đơn hàng</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => router.push('/orders')}>
            <Text style={styles.backLink}>‹ Lịch sử đơn hàng</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/')}>
            <Text style={styles.backLink}>Về trang chủ</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>Đơn hàng #{order.id}</Text>
            <View
              style={[
                styles.statusBadge,
                order.status === 'Đã hoàn thành' && styles.statusBadgeCompleted,
                order.status === 'Đang giao hàng' && styles.statusBadgeShipping,
                order.status === 'Đã hủy' && styles.statusBadgeCancelled,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  order.status === 'Đã hoàn thành' && styles.statusTextCompleted,
                  order.status === 'Đang giao hàng' && styles.statusTextShipping,
                  order.status === 'Đã hủy' && styles.statusTextCancelled,
                ]}
              >
                {order.status || 'Chờ xác nhận'}
              </Text>
            </View>
          </View>
          <Text style={styles.date}>
            Thời gian đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
          </Text>
        </View>

        {/* Shipping details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Địa chỉ nhận hàng</Text>
          <View style={styles.shippingInfo}>
            <Text style={styles.recipientName}>
              {order.recipient || user.displayName || user.username}
            </Text>
            <Text style={styles.shippingText}>Điện thoại: {order.phone}</Text>
            <Text style={styles.shippingText}>Địa chỉ: {order.address}</Text>
            {order.paymentMethod && (
              <Text style={styles.shippingText}>Phương thức: <Text style={styles.paymentBold}>{order.paymentMethod}</Text></Text>
            )}
          </View>
        </View>

        {/* Items details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Danh sách món ({items.length})</Text>
          {items.map((item) => (
            <View style={styles.item} key={item.id}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>
                  {item.quantity} × {item.price.toLocaleString('vi-VN')} đ
                </Text>
              </View>
              <Text style={styles.itemPrice}>
                {(item.price * item.quantity).toLocaleString('vi-VN')} đ
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng đơn hàng:</Text>
            <Text style={styles.total}>{order.total.toLocaleString('vi-VN')} đ</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => router.push('/')}
        >
          <Text style={styles.homeBtnText}>Tiếp tục mua sắm</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  content: { padding: 18, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backLink: {
    color: '#6658D3',
    fontWeight: '700',
    fontSize: 13,
  },
  headerCard: {
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: '#292545', fontSize: 20, fontWeight: '800' },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeCompleted: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeShipping: {
    backgroundColor: '#E0E7FF',
  },
  statusBadgeCancelled: {
    backgroundColor: '#FEE2E2',
  },
  statusText: { color: '#B45309', fontSize: 12, fontWeight: '700' },
  statusTextCompleted: { color: '#065F46' },
  statusTextShipping: { color: '#3730A3' },
  statusTextCancelled: { color: '#991B1B' },
  paymentBold: { color: '#6658D3', fontWeight: '700' },
  date: { color: '#888', fontSize: 12, marginTop: 8 },
  card: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#FFF',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    color: '#292545',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },
  shippingInfo: { gap: 6 },
  recipientName: { color: '#292545', fontSize: 14, fontWeight: '700' },
  shippingText: { color: '#666', fontSize: 13 },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#F0F0F4',
  },
  itemInfo: { flex: 1, marginRight: 10 },
  itemName: { color: '#292545', fontWeight: '700', fontSize: 14 },
  itemQuantity: { color: '#888', fontSize: 12, marginTop: 4 },
  itemPrice: { color: '#292545', fontWeight: '700', fontSize: 14 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 6,
  },
  totalLabel: { color: '#292545', fontWeight: '700', fontSize: 15 },
  total: { color: '#C03B4A', fontSize: 19, fontWeight: '800' },
  homeBtn: {
    marginTop: 10,
    padding: 15,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#6658D3',
  },
  homeBtnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  button: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
    backgroundColor: '#6658D3',
  },
  buttonText: { color: '#FFF', fontWeight: '700' },
  empty: { color: '#777', fontSize: 15, textAlign: 'center' },
});
