import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAuth } from '../components/auth-context';
import {
  deleteOrder,
  fetchAllOrders,
  fetchOrderAdmin,
  initDatabase,
  updateOrderStatus,
  type AdminOrder,
  type OrderItem,
} from '../components/database';
import { showAlert, showConfirm } from '../utils/alert';

const STATUS_OPTIONS = [
  'Chờ xác nhận',
  'Đang xử lý',
  'Đang giao hàng',
  'Đã hoàn thành',
  'Đã hủy',
];

export default function AdminOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Status update modal
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<AdminOrder | null>(null);

  // Detail items modal
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [detailItems, setDetailItems] = useState<OrderItem[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadOrders = async () => {
    try {
      await initDatabase();
      const data = await fetchAllOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to load admin orders:', error);
      showAlert('Lỗi', 'Không thể tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    fetchAllOrders()
      .then((data) => {
        if (!active) return;
        setOrders(data);
      })
      .catch((error: unknown) => {
        console.error('Failed to load admin orders:', error);
        showAlert('Lỗi', 'Không thể tải danh sách đơn hàng.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleOpenStatusModal = (order: AdminOrder) => {
    setCurrentOrder(order);
    setStatusModalVisible(true);
  };

  const handleSelectStatus = async (newStatus: string) => {
    if (!currentOrder) return;
    try {
      await updateOrderStatus(currentOrder.id, newStatus);
      setStatusModalVisible(false);
      showAlert('Thành công', `Đã cập nhật trạng thái đơn #${currentOrder.id} thành "${newStatus}"!`);
      await loadOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      showAlert('Lỗi', 'Không thể cập nhật trạng thái đơn hàng.');
    }
  };

  const handleOpenDetailModal = async (order: AdminOrder) => {
    setDetailOrder(order);
    setDetailModalVisible(true);
    setLoadingDetail(true);
    try {
      const res = await fetchOrderAdmin(order.id);
      setDetailItems(res?.items ?? []);
    } catch (error) {
      console.error('Error loading order detail:', error);
      showAlert('Lỗi', 'Không thể tải chi tiết sản phẩm của đơn hàng.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDeleteOrder = (orderId: number) => {
    showConfirm('Xác nhận xóa đơn', `Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng #${orderId}?`, async () => {
      try {
        await deleteOrder(orderId);
        showAlert('Thành công', `Đã xóa đơn hàng #${orderId}!`);
        await loadOrders();
      } catch (error) {
        console.error('Error deleting order:', error);
        showAlert('Lỗi', 'Không thể xóa đơn hàng.');
      }
    });
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        String(o.id).includes(search.trim()) ||
        (o.recipient && o.recipient.toLowerCase().includes(search.toLowerCase())) ||
        (o.phone && o.phone.includes(search.trim())) ||
        (o.username && o.username.toLowerCase().includes(search.toLowerCase()));

      const matchStatus =
        selectedFilter === 'all' || (o.status || 'Chờ xác nhận') === selectedFilter;

      return matchSearch && matchStatus;
    });
  }, [orders, search, selectedFilter]);

  if (!user) {
    return <Redirect href="/login" />;
  }
  if (user.role !== 'admin') {
    return <Redirect href="/" />;
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6658D3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/indexAdmin')}>
          <Text style={styles.back}>‹ Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quản lý đơn hàng</Text>
        <Text style={styles.headerSub}>
          Theo dõi, xử lý và cập nhật trạng thái đơn hàng của khách
        </Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo mã đơn (#), tên người nhận, SĐT..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity style={styles.clearSearch} onPress={() => setSearch('')}>
            <Text style={styles.clearSearchText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabs}
        >
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === 'all' && styles.filterTabActive,
            ]}
            onPress={() => setSelectedFilter('all')}
          >
            <Text
              style={[
                styles.filterTabText,
                selectedFilter === 'all' && styles.filterTabTextActive,
              ]}
            >
              Tất cả ({orders.length})
            </Text>
          </TouchableOpacity>

          {STATUS_OPTIONS.map((status) => {
            const count = orders.filter(
              (o) => (o.status || 'Chờ xác nhận') === status
            ).length;
            const isActive = selectedFilter === status;
            return (
              <TouchableOpacity
                key={status}
                style={[styles.filterTab, isActive && styles.filterTabActive]}
                onPress={() => setSelectedFilter(status)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    isActive && styles.filterTabTextActive,
                  ]}
                >
                  {status} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Order List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={40} color="#AAA6C3" />
            <Text style={styles.emptyText}>Không tìm thấy đơn hàng nào.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const currentStatus = item.status || 'Chờ xác nhận';
          return (
            <View style={styles.card}>
              {/* Top Row: Order ID & Status */}
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
                  <Text style={styles.orderTime}>
                    {new Date(item.createdAt).toLocaleString('vi-VN')}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    currentStatus === 'Đã hoàn thành' && styles.statusBadgeCompleted,
                    currentStatus === 'Đang giao hàng' && styles.statusBadgeShipping,
                    currentStatus === 'Đang xử lý' && styles.statusBadgeProcessing,
                    currentStatus === 'Đã hủy' && styles.statusBadgeCancelled,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      currentStatus === 'Đã hoàn thành' && styles.statusTextCompleted,
                      currentStatus === 'Đang giao hàng' && styles.statusTextShipping,
                      currentStatus === 'Đang xử lý' && styles.statusTextProcessing,
                      currentStatus === 'Đã hủy' && styles.statusTextCancelled,
                    ]}
                  >
                    {currentStatus}
                  </Text>
                </View>
              </View>

              {/* Customer info */}
              <View style={styles.customerBox}>
                <Text style={styles.customerText}>
                  <Text style={styles.bold}>Người nhận:</Text> {item.recipient || item.userDisplayName || item.username || 'Khách hàng'}
                </Text>
                {item.phone ? (
                  <Text style={styles.customerText}>
                    <Text style={styles.bold}>Điện thoại:</Text> {item.phone}
                  </Text>
                ) : null}
                {item.address ? (
                  <Text style={styles.customerText}>
                    <Text style={styles.bold}>Địa chỉ:</Text> {item.address}
                  </Text>
                ) : null}
                {item.paymentMethod ? (
                  <Text style={styles.customerText}>
                    <Text style={styles.bold}>Thanh toán:</Text> {item.paymentMethod}
                  </Text>
                ) : null}
              </View>

              {/* Total Row */}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tổng đơn hàng:</Text>
                <Text style={styles.totalPrice}>
                  {item.total.toLocaleString('vi-VN')} đ
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.detailBtn}
                  onPress={() => handleOpenDetailModal(item)}
                >
                  <Text style={styles.detailBtnText}>Xem chi tiết</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.updateStatusBtn}
                  onPress={() => handleOpenStatusModal(item)}
                >
                  <Text style={styles.updateStatusBtnText}>Đổi trạng thái</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDeleteOrder(item.id)}
                >
                  <Text style={styles.deleteBtnText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* UPDATE STATUS MODAL */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Cập nhật đơn #{currentOrder?.id}
              </Text>
              <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Chọn trạng thái mới cho đơn hàng:
            </Text>

            <View style={styles.statusOptions}>
              {STATUS_OPTIONS.map((status) => {
                const isCurrent =
                  (currentOrder?.status || 'Chờ xác nhận') === status;
                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOptionBtn,
                      isCurrent && styles.statusOptionBtnActive,
                    ]}
                    onPress={() => handleSelectStatus(status)}
                  >
                    <Text
                      style={[
                        styles.statusOptionText,
                        isCurrent && styles.statusOptionTextActive,
                      ]}
                    >
                      {status} {isCurrent ? '(Đang chọn)' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setStatusModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ORDER ITEMS DETAIL MODAL */}
      <Modal
        visible={detailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Chi tiết món đơn #{detailOrder?.id}
              </Text>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {loadingDetail ? (
              <ActivityIndicator
                size="large"
                color="#6658D3"
                style={{ marginVertical: 30 }}
              />
            ) : (
              <ScrollView style={{ maxHeight: 350 }}>
                {detailItems.length === 0 ? (
                  <Text style={styles.emptyText}>Không có thông tin món.</Text>
                ) : (
                  detailItems.map((prod) => (
                    <View key={prod.id} style={styles.itemDetailRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemDetailName}>{prod.name}</Text>
                        <Text style={styles.itemDetailSub}>
                          {prod.quantity} × {prod.price.toLocaleString('vi-VN')} đ
                        </Text>
                      </View>
                      <Text style={styles.itemDetailTotal}>
                        {(prod.price * prod.quantity).toLocaleString('vi-VN')} đ
                      </Text>
                    </View>
                  ))
                )}

                <View style={styles.modalTotalRow}>
                  <Text style={styles.modalTotalLabel}>Tổng cộng:</Text>
                  <Text style={styles.modalTotalPrice}>
                    {detailOrder?.total.toLocaleString('vi-VN')} đ
                  </Text>
                </View>
              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setDetailModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: '#6658D3',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  back: { color: '#E4E0FF', fontSize: 14, fontWeight: '600' },
  headerTitle: { color: '#FFF', fontSize: 23, fontWeight: '800', marginTop: 14 },
  headerSub: { color: '#E4E0FF', fontSize: 12, marginTop: 6 },

  searchContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    position: 'relative',
  },
  searchInput: {
    height: 46,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#E2E0EC',
  },
  clearSearch: {
    position: 'absolute',
    right: 12,
    top: 13,
  },
  clearSearchText: { color: '#888', fontWeight: '700' },

  filterTabsWrapper: { marginTop: 12 },
  filterTabs: { paddingHorizontal: 14, gap: 8 },
  filterTab: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#EAE8F5',
  },
  filterTabActive: { backgroundColor: '#6658D3' },
  filterTabText: { fontSize: 12, fontWeight: '700', color: '#555' },
  filterTabTextActive: { color: '#FFF' },

  list: { padding: 16, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderId: { fontSize: 16, fontWeight: '800', color: '#292545' },
  orderTime: { fontSize: 11, color: '#888', marginTop: 3 },

  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeProcessing: { backgroundColor: '#DBEAFE' },
  statusBadgeShipping: { backgroundColor: '#E0E7FF' },
  statusBadgeCompleted: { backgroundColor: '#D1FAE5' },
  statusBadgeCancelled: { backgroundColor: '#FEE2E2' },

  statusText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  statusTextProcessing: { color: '#1E40AF' },
  statusTextShipping: { color: '#3730A3' },
  statusTextCompleted: { color: '#065F46' },
  statusTextCancelled: { color: '#991B1B' },

  customerBox: {
    backgroundColor: '#F8F8FC',
    padding: 10,
    borderRadius: 10,
    marginVertical: 8,
    gap: 4,
  },
  customerText: { fontSize: 12, color: '#444' },
  bold: { fontWeight: '700', color: '#292545' },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  totalLabel: { fontSize: 13, fontWeight: '700', color: '#555' },
  totalPrice: { fontSize: 17, fontWeight: '800', color: '#C03B4A' },

  cardActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F6',
    paddingTop: 10,
  },
  detailBtn: {
    flex: 1,
    backgroundColor: '#F0EEFF',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  detailBtnText: { color: '#6658D3', fontSize: 12, fontWeight: '700' },
  updateStatusBtn: {
    flex: 1.2,
    backgroundColor: '#6658D3',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateStatusBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  deleteBtn: {
    backgroundColor: '#FFF0F0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteBtnText: { color: '#E45B65', fontSize: 12, fontWeight: '700' },

  emptyContainer: { alignItems: 'center', paddingVertical: 50 },
  emptyIcon: { fontSize: 44, marginBottom: 10 },
  emptyText: { color: '#888', fontSize: 14 },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(25,22,48,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#292545' },
  modalSub: { fontSize: 13, color: '#666', marginBottom: 14 },
  closeBtn: { fontSize: 20, color: '#999', padding: 4 },

  statusOptions: { gap: 8, marginBottom: 16 },
  statusOptionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E4E2F0',
    backgroundColor: '#FAFAFD',
  },
  statusOptionBtnActive: {
    borderColor: '#6658D3',
    backgroundColor: '#F0EEFF',
  },
  statusOptionText: { fontSize: 13, fontWeight: '700', color: '#444' },
  statusOptionTextActive: { color: '#6658D3' },

  itemDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F6',
  },
  itemDetailName: { fontSize: 13, fontWeight: '700', color: '#292545' },
  itemDetailSub: { fontSize: 11, color: '#888', marginTop: 2 },
  itemDetailTotal: { fontSize: 13, fontWeight: '700', color: '#C03B4A' },
  modalTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    marginTop: 6,
  },
  modalTotalLabel: { fontSize: 14, fontWeight: '700', color: '#292545' },
  modalTotalPrice: { fontSize: 17, fontWeight: '800', color: '#C03B4A' },

  modalCloseBtn: {
    marginTop: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F1F5',
  },
  modalCloseText: { color: '#666', fontWeight: '700', fontSize: 13 },
});
