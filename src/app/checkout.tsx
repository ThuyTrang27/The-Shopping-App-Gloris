import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import {
  fetchCart,
  fetchUserById,
  placeOrder,
  type CartItem,
} from '../components/database';
import { showAlert } from '../utils/alert';

export default function CheckoutScreen() {
  const { user, refreshCartCount } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(() => Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const paymentOptions: {
    id: string;
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    {
      id: 'COD',
      title: 'Thanh toán khi nhận hàng (COD)',
      description: 'Thanh toán bằng tiền mặt khi nhận bánh tại nhà',
      icon: 'cash-outline',
    },
    {
      id: 'BANK',
      title: 'Chuyển khoản ngân hàng (QR Code)',
      description: 'Chuyển khoản qua số tài khoản hoặc quét mã QR',
      icon: 'business-outline',
    },
    {
      id: 'MOMO',
      title: 'Ví điện tử MoMo',
      description: 'Thanh toán trực tiếp qua ví điện tử MoMo',
      icon: 'phone-portrait-outline',
    },
    {
      id: 'CARD',
      title: 'Thẻ tín dụng / Ghi nợ (Visa, Mastercard)',
      description: 'Hỗ trợ thẻ quốc tế và thẻ ATM nội địa Napas',
      icon: 'card-outline',
    },
  ];

  useEffect(() => {
    if (!user) return;

    Promise.all([fetchCart(user.id), fetchUserById(user.id)])
      .then(([cart, savedProfile]) => {
        setItems(cart);
        setRecipient(
          savedProfile?.displayName || user.displayName || user.username || ''
        );
        setPhone(savedProfile?.phone || user.phone || '');
        setAddress(savedProfile?.address || user.address || '');
      })
      .catch((error: unknown) => {
        console.error('Unable to load checkout:', error);
        showAlert('Lỗi', 'Không thể tải thông tin thanh toán.');
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Yêu cầu đăng nhập</Text>
          <Text style={styles.emptySubtitle}>
            Vui lòng đăng nhập trước khi tiến hành thanh toán.
          </Text>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.actionBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const submitOrder = async () => {
    setErrorMessage(null);

    if (items.length === 0) {
      showAlert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi đặt.', () => {
        router.replace('/cart');
      });
      return;
    }

    const cleanRecipient = recipient.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (!cleanRecipient) {
      setErrorMessage('Vui lòng nhập tên người nhận hàng!');
      return;
    }

    if (!cleanPhone) {
      setErrorMessage('Vui lòng nhập số điện thoại người nhận!');
      return;
    }

    if (cleanPhone.length < 8) {
      setErrorMessage('Số điện thoại không hợp lệ (tối thiểu 8 chữ số)!');
      return;
    }

    if (!cleanAddress) {
      setErrorMessage('Vui lòng nhập địa chỉ giao hàng cụ thể!');
      return;
    }

    setSubmitting(true);
    try {
      const selectedOption = paymentOptions.find((o) => o.id === paymentMethod);
      const chosenMethod = selectedOption?.title || 'Thanh toán khi nhận hàng (COD)';

      const orderId = await placeOrder(user.id, {
        recipient: cleanRecipient,
        phone: cleanPhone,
        address: cleanAddress,
        paymentMethod: chosenMethod,
      });

      await refreshCartCount();

      showAlert(
        'Đặt hàng thành công!',
        `Đơn hàng #${orderId} của bạn đã được ghi nhận. Cảm ơn bạn đã mua sắm tại Gloris Shop!`,
        () => {
          router.replace({
            pathname: '/order-details',
            params: { id: String(orderId) },
          });
        }
      );
    } catch (error) {
      console.error('Unable to place order:', error);
      const msg =
        error instanceof Error ? error.message : 'Có lỗi xảy ra khi tạo đơn hàng!';
      setErrorMessage(msg);
      showAlert('Không thể đặt hàng', msg);
    } finally {
      setSubmitting(false);
    }
  };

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

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backNav} onPress={() => router.push('/cart')}>
          <Text style={styles.backNavText}>‹ Quay lại giỏ hàng</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Xác nhận đơn hàng</Text>

        {errorMessage && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* Shipping Form Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
          <Text style={styles.sectionSub}>
            Vui lòng điền thông tin để chúng tôi giao bánh chính xác nhất
          </Text>

          <Text style={styles.label}>Tên người nhận *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Nguyễn Văn A"
            value={recipient}
            onChangeText={(t) => {
              setRecipient(t);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <Text style={styles.label}>Số điện thoại nhận hàng *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: 0912345678"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              if (errorMessage) setErrorMessage(null);
            }}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Địa chỉ giao hàng cụ thể *</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
            value={address}
            onChangeText={(t) => {
              setAddress(t);
              if (errorMessage) setErrorMessage(null);
            }}
            multiline
          />
        </View>

        {/* Products Summary Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sản phẩm đặt mua ({items.length})</Text>

          {items.map((item) => (
            <View style={styles.item} key={item.id}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>
                  Số lượng: {item.quantity} × {item.price.toLocaleString('vi-VN')} đ
                </Text>
              </View>
              <Text style={styles.itemPrice}>
                {(item.price * item.quantity).toLocaleString('vi-VN')} đ
              </Text>
            </View>
          ))}

          {items.length === 0 && (
            <Text style={styles.emptyItems}>Giỏ hàng đang trống.</Text>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
            <Text style={styles.total}>{total.toLocaleString('vi-VN')} đ</Text>
          </View>
        </View>

        {/* Payment Method Selection Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          <Text style={styles.sectionSub}>
            Chọn hình thức thanh toán thuận tiện nhất cho bạn
          </Text>

          {paymentOptions.map((option) => {
            const isSelected = paymentMethod === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.paymentOptionCard,
                  isSelected && styles.paymentOptionSelected,
                ]}
                activeOpacity={0.75}
                onPress={() => setPaymentMethod(option.id)}
              >
                <View style={styles.paymentRadio}>
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleActive,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </View>

                <View style={styles.paymentInfo}>
                  <View style={styles.paymentTitleRow}>
                    <Ionicons
                      name={option.icon}
                      size={18}
                      color={isSelected ? '#6658D3' : '#6B6882'}
                    />
                    <Text
                      style={[
                        styles.paymentTitle,
                        isSelected && styles.paymentTitleSelected,
                      ]}
                    >
                      {option.title}
                    </Text>
                  </View>
                  <Text style={styles.paymentDesc}>{option.description}</Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Conditional Instructions for Bank / MoMo */}
          {paymentMethod === 'BANK' && (
            <View style={styles.paymentGuideBox}>
              <Text style={styles.guideTitle}>Thông tin chuyển khoản:</Text>
              <Text style={styles.guideText}>• Ngân hàng: <Text style={styles.guideBold}>MB Bank (Ngân Hàng Quân Đội)</Text></Text>
              <Text style={styles.guideText}>• Số tài khoản: <Text style={styles.guideBold}>0987654321</Text></Text>
              <Text style={styles.guideText}>• Chủ tài khoản: <Text style={styles.guideBold}>GLORIS SHOP</Text></Text>
              <Text style={styles.guideText}>• Nội dung: <Text style={styles.guideBold}>GLORIS {phone.trim() || user.username}</Text></Text>
              <Text style={styles.guideNote}>* Đơn hàng sẽ được nhân viên xác nhận ngay sau khi nhận được chuyển khoản.</Text>
            </View>
          )}

          {paymentMethod === 'MOMO' && (
            <View style={styles.paymentGuideBox}>
              <Text style={styles.guideTitle}>Thông tin ví MoMo:</Text>
              <Text style={styles.guideText}>• Số MoMo: <Text style={styles.guideBold}>0912345678</Text></Text>
              <Text style={styles.guideText}>• Tên người nhận: <Text style={styles.guideBold}>GLORIS SHOP</Text></Text>
              <Text style={styles.guideText}>• Lời nhắn: <Text style={styles.guideBold}>GLORIS {phone.trim() || user.username}</Text></Text>
              <Text style={styles.guideNote}>* Vui lòng nhập đúng lời nhắn chuyển tiền để đơn được xử lý tự động.</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.placeButton, submitting && styles.disabled]}
          disabled={submitting}
          onPress={submitOrder}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.placeText}>
              XÁC NHẬN ĐẶT HÀNG ({total.toLocaleString('vi-VN')} đ)
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: { padding: 18, paddingBottom: 40 },
  backNav: { marginBottom: 12 },
  backNavText: { color: '#6658D3', fontWeight: '700', fontSize: 13 },
  title: {
    color: '#292545',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#F87171',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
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
  },
  actionBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  actionBtnText: { color: '#FFF', fontWeight: '700' },
  section: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#FFF',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    color: '#292545',
    fontWeight: '800',
    fontSize: 16,
  },
  sectionSub: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#44415A',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCDAE6',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginBottom: 14,
    fontSize: 14,
    backgroundColor: '#FAFAFD',
  },
  addressInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#F0F0F4',
  },
  itemLeft: { flex: 1, marginRight: 10 },
  itemName: { color: '#292545', fontWeight: '700', fontSize: 14 },
  itemQuantity: { color: '#888', fontSize: 12, marginTop: 4 },
  itemPrice: { color: '#292545', fontWeight: '700', fontSize: 14 },
  emptyItems: { color: '#888', textAlign: 'center', paddingVertical: 16 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 6,
  },
  totalLabel: { color: '#292545', fontWeight: '700', fontSize: 15 },
  total: { color: '#C03B4A', fontWeight: '800', fontSize: 20 },
  paymentOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8E7F0',
    backgroundColor: '#FAFAFD',
    marginBottom: 10,
  },
  paymentOptionSelected: {
    borderColor: '#6658D3',
    backgroundColor: '#F7F6FF',
  },
  paymentRadio: {
    marginRight: 12,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C4C2D6',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  radioCircleActive: {
    borderColor: '#6658D3',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#6658D3',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentIcon: {
    fontSize: 18,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#33304A',
  },
  paymentTitleSelected: {
    color: '#6658D3',
  },
  paymentDesc: {
    fontSize: 12,
    color: '#777',
    marginTop: 3,
  },
  paymentGuideBox: {
    marginTop: 8,
    backgroundColor: '#F3F1FD',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DFDCFA',
  },
  guideTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4B3DB5',
    marginBottom: 6,
  },
  guideText: {
    fontSize: 12,
    color: '#444',
    marginBottom: 3,
  },
  guideBold: {
    fontWeight: '700',
    color: '#292545',
  },
  guideNote: {
    fontSize: 11,
    color: '#6658D3',
    fontStyle: 'italic',
    marginTop: 6,
  },
  placeButton: {
    marginTop: 8,
    padding: 16,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#6658D3',
    shadowColor: '#6658D3',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabled: { opacity: 0.65 },
  placeText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
});
