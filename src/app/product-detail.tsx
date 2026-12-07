import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import {
  addToCart,
  fetchCategories,
  fetchProductById,
  type Category,
  type Product,
} from '../components/database';
import { showAlert } from '../utils/alert';
import { getProductImageSource } from '../utils/image-helper';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, refreshCartCount } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const numId = Number(id);
    Promise.all([fetchProductById(numId), fetchCategories()])
      .then(([prod, cats]) => {
        setProduct(prod);
        setCategories(cats);
      })
      .catch((err) => {
        console.error('Error loading product detail:', err);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async (goToCheckout = false) => {
    if (!user) {
      showAlert('Yêu cầu đăng nhập', 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.', () => {
        router.push('/login');
      });
      return;
    }
    if (!product) return;

    setAdding(true);
    try {
      for (let i = 0; i < quantity; i++) {
        await addToCart(user.id, product.id);
      }
      await refreshCartCount();

      if (goToCheckout) {
        router.push('/checkout');
      } else {
        setToastMessage(`Đã thêm ${quantity} "${product.name}" vào giỏ hàng!`);
        setTimeout(() => setToastMessage(null), 3500);
      }
    } catch (err) {
      console.error('Add to cart failed:', err);
      showAlert('Lỗi', 'Không thể thêm sản phẩm vào giỏ hàng.');
    } finally {
      setAdding(false);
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

  if (!product) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.notFoundText}>Không tìm thấy sản phẩm!</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>‹ Quay lại trang chủ</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const categoryName =
    categories.find((c) => c.id === product.categoryId)?.name || 'Bánh sinh nhật';

  return (
    <View style={styles.container}>
      <Header />

      {toastMessage && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓ {toastMessage}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backNav} onPress={() => router.back()}>
          <Text style={styles.backNavText}>‹ Quay lại danh sách</Text>
        </TouchableOpacity>

        <View style={styles.mainCard}>
          <View style={styles.imageContainer}>
            {getProductImageSource(product.img) ? (
              <Image
                source={getProductImageSource(product.img)!}
                style={styles.image}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.image, styles.placeholder]}>
                <Text style={styles.placeholderEmoji}>🎂</Text>
              </View>
            )}
          </View>

          <View style={styles.details}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{categoryName}</Text>
            </View>

            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>
              {product.price.toLocaleString('vi-VN')} đ
            </Text>

            <View style={styles.divider} />

            <Text style={styles.sectionHeading}>Mô tả sản phẩm</Text>
            <Text style={styles.description}>
              Bánh kem tươi cao cấp được làm từ nguyên liệu tự nhiên, cốt bánh mềm mịn,
              kem tươi thanh mát ngọt dịu không ngấy. Thích hợp cho các bữa tiệc sinh
              nhật, kỷ niệm hoặc làm quà tặng ý nghĩa cho người thân và bạn bè.
            </Text>

            <View style={styles.specsBox}>
              <Text style={styles.specItem}>• Kích thước: 18cm - 20cm (4 - 6 người ăn)</Text>
              <Text style={styles.specItem}>• Bảo quản: Ngăn mát tủ lạnh 2 - 5°C</Text>
              <Text style={styles.specItem}>• Hạn sử dụng: 2 - 3 ngày</Text>
              <Text style={styles.specItem}>• Tặng kèm: Nến, dao cắt và dĩa ăn bánh</Text>
            </View>

            <View style={styles.divider} />

            {/* Quantity Picker */}
            <View style={styles.quantityRow}>
              <Text style={styles.quantityLabel}>Số lượng:</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                >
                  <Text style={[styles.qtyBtnText, quantity <= 1 && styles.qtyBtnDisabled]}>
                    −
                  </Text>
                </TouchableOpacity>
                <Text style={styles.quantityVal}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQuantity((prev) => prev + 1)}
                >
                  <Text style={styles.qtyBtnText}>＋</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.addToCartBtn, adding && styles.disabledBtn]}
                onPress={() => handleAddToCart(false)}
                disabled={adding}
              >
                <Text style={styles.addToCartText}>
                  {adding ? 'Đang thêm...' : '🛒 Thêm vào giỏ'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.buyNowBtn, adding && styles.disabledBtn]}
                onPress={() => handleAddToCart(true)}
                disabled={adding}
              >
                <Text style={styles.buyNowText}>Mua ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7FA',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  toast: {
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  toastText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  backNav: {
    marginBottom: 14,
  },
  backNavText: {
    color: '#6658D3',
    fontWeight: '700',
    fontSize: 14,
  },
  mainCard: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    height: 320,
    backgroundColor: '#F0EEFF',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: {
    fontSize: 70,
  },
  details: {
    padding: 22,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 10,
  },
  categoryBadgeText: {
    color: '#6658D3',
    fontWeight: '700',
    fontSize: 12,
  },
  productName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#292545',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: '#C03B4A',
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F4',
    marginVertical: 16,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#292545',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: '#666',
  },
  specsBox: {
    marginTop: 12,
    backgroundColor: '#FAFAFD',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ECECF4',
  },
  specItem: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#292545',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6658D3',
  },
  qtyBtnDisabled: {
    color: '#BBB',
  },
  quantityVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#292545',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  addToCartBtn: {
    flex: 1,
    backgroundColor: '#F0EEFF',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#6658D3',
  },
  addToCartText: {
    color: '#6658D3',
    fontWeight: '800',
    fontSize: 15,
  },
  buyNowBtn: {
    flex: 1,
    backgroundColor: '#6658D3',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buyNowText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 15,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#666',
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#6658D3',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontWeight: '700',
  },
});
