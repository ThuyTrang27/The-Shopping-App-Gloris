import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import { fetchOrders, type Order } from '../components/database';
import { showAlert } from '../utils/alert';

export default function OrderHistoryScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(() => Boolean(user));

  useEffect(() => {
    if (!user) return;

    let active = true;
    fetchOrders(user.id)
      .then((loadedOrders) => {
        if (active) setOrders(loadedOrders);
      })
      .catch((error: unknown) => {
        console.error('Unable to load order history:', error);
        showAlert('Lỗi', 'Không thể tải lịch sử đơn hàng.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Bạn chưa đăng nhập</Text>
          <Text style={styles.emptySubtitle}>
            Vui lòng đăng nhập để xem lịch sử đơn hàng của bạn.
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
        <TouchableOpacity style={styles.backNav} onPress={() => router.push('/')}>
          <Text style={styles.backNavText}>‹ Tiếp tục mua sắm</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Lịch sử đơn hàng ({orders.length})</Text>

        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={
            orders.length === 0 ? styles.emptyContainer : styles.list
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="receipt-outline" size={44} color="#A09CB3" style={{ marginBottom: 12 }} />
              <Text style={styles.emptyTitle}>Bạn chưa có đơn hàng nào</Text>
              <Text style={styles.emptySubtitle}>
                Khi bạn đặt hàng, danh sách và chi tiết đơn hàng sẽ xuất hiện ở đây.
              </Text>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push('/')}
              >
                <Text style={styles.actionBtnText}>Khám phá bánh ngon</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/order-details',
                  params: { id: String(item.id) },
                })
              }
            >
              <View style={styles.orderInfo}>
                <View style={styles.idRow}>
                  <Text style={styles.orderNumber}>Đơn hàng #{item.id}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      item.status === 'Đã hoàn thành' && styles.statusBadgeCompleted,
                      item.status === 'Đang giao hàng' && styles.statusBadgeShipping,
                      item.status === 'Đã hủy' && styles.statusBadgeCancelled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        item.status === 'Đã hoàn thành' && styles.statusTextCompleted,
                        item.status === 'Đang giao hàng' && styles.statusTextShipping,
                        item.status === 'Đã hủy' && styles.statusTextCancelled,
                      ]}
                    >
                      {item.status || 'Chờ xác nhận'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleString('vi-VN')}
                </Text>

                {item.recipient ? (
                  <Text style={styles.recipient}>
                    Người nhận: {item.recipient}
                  </Text>
                ) : null}

                {item.paymentMethod ? (
                  <Text style={styles.paymentMethod}>
                    Thanh toán: {item.paymentMethod}
                  </Text>
                ) : null}
              </View>

              <View style={styles.trailing}>
                <Text style={styles.totalLabel}>Tổng tiền</Text>
                <Text style={styles.total}>
                  {item.total.toLocaleString('vi-VN')} đ
                </Text>
                <Text style={styles.viewDetail}>Chi tiết ›</Text>
              </View>
            </TouchableOpacity>
          )}
        />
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
  backNav: { marginBottom: 12 },
  backNavText: { color: '#6658D3', fontWeight: '700', fontSize: 13 },
  title: {
    color: '#292545',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 16,
  },
  list: { paddingBottom: 24 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  orderEmptyIcon: { fontSize: 50, marginBottom: 14 },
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
  actionBtnText: { color: '#FFF', fontWeight: '700' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFF',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  orderInfo: { flex: 1 },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  orderNumber: { color: '#292545', fontSize: 16, fontWeight: '800' },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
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
  statusText: { color: '#B45309', fontSize: 11, fontWeight: '700' },
  statusTextCompleted: { color: '#065F46' },
  statusTextShipping: { color: '#3730A3' },
  statusTextCancelled: { color: '#991B1B' },
  date: { color: '#888', fontSize: 12, marginBottom: 4 },
  recipient: { color: '#555', fontSize: 13, marginBottom: 2 },
  paymentMethod: { color: '#6658D3', fontSize: 12, fontWeight: '600' },
  trailing: { alignItems: 'flex-end', marginLeft: 12 },
  totalLabel: { fontSize: 11, color: '#888' },
  total: { color: '#C03B4A', fontWeight: '800', fontSize: 15, marginTop: 2 },
  viewDetail: { color: '#6658D3', fontWeight: '700', fontSize: 12, marginTop: 6 },
});
