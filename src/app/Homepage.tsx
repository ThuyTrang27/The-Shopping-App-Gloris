import { router } from 'expo-router';
import type { ElementRef } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import BottomTab from '../components/BottomTab';
import Header from '../components/Header';
import { useAuth } from '../components/auth-context';
import {
  addToCart,
  fetchCategories,
  fetchProducts,
  type Category,
  type Product,
} from '../components/database';
import { showAlert } from '../utils/alert';
import { getProductImageSource } from '../utils/image-helper';

type PricePreset = 'all' | 'under250' | '250to350' | 'above350' | 'custom';
type SortOption = 'default' | 'price_asc' | 'price_desc';

export default function Homepage() {
  const scrollViewRef = useRef<ElementRef<typeof ScrollView>>(null);
  const { user, refreshCartCount } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Price filter & sorting state
  const [pricePreset, setPricePreset] = useState<PricePreset>('all');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [showPriceFilter, setShowPriceFilter] = useState(true);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()])
      .then(([loadedProducts, loadedCategories]) => {
        setProducts(loadedProducts);
        setCategories(loadedCategories);
      })
      .catch((error: unknown) => {
        console.error('Unable to load shop catalog:', error);
        showAlert('Lỗi', 'Không thể tải danh sách sản phẩm.');
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products;

    // 1. Danh mục
    if (selectedCategory !== null) {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    // 2. Tìm kiếm theo tên
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }

    // 3. Lọc theo giá
    if (pricePreset === 'under250') {
      list = list.filter((p) => p.price < 250000);
    } else if (pricePreset === '250to350') {
      list = list.filter((p) => p.price >= 250000 && p.price <= 350000);
    } else if (pricePreset === 'above350') {
      list = list.filter((p) => p.price > 350000);
    } else if (pricePreset === 'custom') {
      const cleanMin = parseFloat(minPriceInput.replace(/\D/g, ''));
      const cleanMax = parseFloat(maxPriceInput.replace(/\D/g, ''));
      if (!isNaN(cleanMin)) {
        list = list.filter((p) => p.price >= cleanMin);
      }
      if (!isNaN(cleanMax)) {
        list = list.filter((p) => p.price <= cleanMax);
      }
    }

    // 4. Sắp xếp giá
    if (sortOption === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [
    products,
    selectedCategory,
    searchQuery,
    pricePreset,
    minPriceInput,
    maxPriceInput,
    sortOption,
  ]);

  const isFiltering =
    selectedCategory !== null ||
    searchQuery.trim() !== '' ||
    pricePreset !== 'all' ||
    minPriceInput.trim() !== '' ||
    maxPriceInput.trim() !== '' ||
    sortOption !== 'default';

  const resetAllFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setPricePreset('all');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSortOption('default');
  };

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      showAlert('Yêu cầu đăng nhập', 'Vui lòng đăng nhập để thêm vào giỏ hàng.', () => {
        router.push('/login');
      });
      return;
    }
    try {
      await addToCart(user.id, product.id);
      await refreshCartCount();
      setToastMessage(`Đã thêm "${product.name}" vào giỏ hàng!`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (error) {
      console.error('Unable to add product to cart:', error);
      showAlert('Lỗi', 'Không thể thêm sản phẩm vào giỏ hàng.');
    }
  };

  return (
    <View style={styles.container}>
      <Header />

      {toastMessage && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓ {toastMessage}</Text>
        </View>
      )}

      <ScrollView
        ref={scrollViewRef}
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <Image
          style={styles.banner}
          source={require('../assets/banner.jpg')}
          resizeMode="cover"
        />

        {/* Intro & Search */}
        <View style={styles.intro}>
          <Text style={styles.title}>Bánh ngon cho mọi dịp</Text>
          <Text style={styles.subtitle}>
            Chọn món yêu thích, xem chi tiết và đặt hàng nhận bánh tận nơi.
          </Text>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm loại bánh bạn thích..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => setSearchQuery('')}
              >
                <Text style={styles.clearBtnText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filter Chips */}
        <View style={styles.sectionHeader}>
          <Text style={styles.filterSectionTitle}>Danh mục</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          <TouchableOpacity
            style={[styles.chip, selectedCategory === null && styles.activeChip]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.chipText,
                selectedCategory === null && styles.activeChipText,
              ]}
            >
              Tất cả ({products.length})
            </Text>
          </TouchableOpacity>

          {categories.map((category) => {
            const count = products.filter((p) => p.categoryId === category.id).length;
            return (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.chip,
                  selectedCategory === category.id && styles.activeChip,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedCategory === category.id && styles.activeChipText,
                  ]}
                >
                  {category.name} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* PRICE FILTER SECTION */}
        <View style={styles.priceFilterContainer}>
          <View style={styles.priceFilterHeader}>
            <TouchableOpacity
              style={styles.priceFilterToggle}
              onPress={() => setShowPriceFilter((prev) => !prev)}
            >
              <Text style={styles.filterSectionTitle}>
                Lọc theo giá {showPriceFilter ? '▴' : '▾'}
              </Text>
              {pricePreset !== 'all' && (
                <View style={styles.activeFilterBadge}>
                  <Text style={styles.activeFilterBadgeText}>Đang lọc giá</Text>
                </View>
              )}
            </TouchableOpacity>

            {isFiltering && (
              <TouchableOpacity
                style={styles.resetFilterBtn}
                onPress={resetAllFilters}
              >
                <Text style={styles.resetFilterText}>Đặt lại</Text>
              </TouchableOpacity>
            )}
          </View>

          {showPriceFilter && (
            <View style={styles.priceFilterBody}>
              {/* Preset Price Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pricePresetRow}
              >
                <TouchableOpacity
                  style={[
                    styles.priceChip,
                    pricePreset === 'all' && styles.activePriceChip,
                  ]}
                  onPress={() => setPricePreset('all')}
                >
                  <Text
                    style={[
                      styles.priceChipText,
                      pricePreset === 'all' && styles.activePriceChipText,
                    ]}
                  >
                    Tất cả mức giá
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.priceChip,
                    pricePreset === 'under250' && styles.activePriceChip,
                  ]}
                  onPress={() => setPricePreset('under250')}
                >
                  <Text
                    style={[
                      styles.priceChipText,
                      pricePreset === 'under250' && styles.activePriceChipText,
                    ]}
                  >
                    Dưới 250.000 đ
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.priceChip,
                    pricePreset === '250to350' && styles.activePriceChip,
                  ]}
                  onPress={() => setPricePreset('250to350')}
                >
                  <Text
                    style={[
                      styles.priceChipText,
                      pricePreset === '250to350' && styles.activePriceChipText,
                    ]}
                  >
                    250k - 350k
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.priceChip,
                    pricePreset === 'above350' && styles.activePriceChip,
                  ]}
                  onPress={() => setPricePreset('above350')}
                >
                  <Text
                    style={[
                      styles.priceChipText,
                      pricePreset === 'above350' && styles.activePriceChipText,
                    ]}
                  >
                    Trên 350.000 đ
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.priceChip,
                    pricePreset === 'custom' && styles.activePriceChip,
                  ]}
                  onPress={() => setPricePreset('custom')}
                >
                  <Text
                    style={[
                      styles.priceChipText,
                      pricePreset === 'custom' && styles.activePriceChipText,
                    ]}
                  >
                    Tùy chỉnh ✏️
                  </Text>
                </TouchableOpacity>
              </ScrollView>

              {/* Custom Min / Max Price Inputs */}
              {pricePreset === 'custom' && (
                <View style={styles.customPriceBox}>
                  <Text style={styles.customPriceLabel}>Nhập khoảng giá mong muốn:</Text>
                  <View style={styles.customPriceInputs}>
                    <View style={styles.priceInputWrap}>
                      <Text style={styles.priceInputUnit}>Từ</Text>
                      <TextInput
                        style={styles.priceInput}
                        placeholder="0"
                        value={minPriceInput}
                        onChangeText={setMinPriceInput}
                        keyboardType="numeric"
                      />
                      <Text style={styles.priceInputCurrency}>đ</Text>
                    </View>

                    <Text style={styles.priceInputDash}>—</Text>

                    <View style={styles.priceInputWrap}>
                      <Text style={styles.priceInputUnit}>Đến</Text>
                      <TextInput
                        style={styles.priceInput}
                        placeholder="500000"
                        value={maxPriceInput}
                        onChangeText={setMaxPriceInput}
                        keyboardType="numeric"
                      />
                      <Text style={styles.priceInputCurrency}>đ</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Sort by Price Options */}
              <View style={styles.sortRow}>
                <Text style={styles.sortLabel}>Sắp xếp giá:</Text>
                <View style={styles.sortButtons}>
                  <TouchableOpacity
                    style={[
                      styles.sortBtn,
                      sortOption === 'default' && styles.activeSortBtn,
                    ]}
                    onPress={() => setSortOption('default')}
                  >
                    <Text
                      style={[
                        styles.sortBtnText,
                        sortOption === 'default' && styles.activeSortBtnText,
                      ]}
                    >
                      Mặc định
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.sortBtn,
                      sortOption === 'price_asc' && styles.activeSortBtn,
                    ]}
                    onPress={() => setSortOption('price_asc')}
                  >
                    <Text
                      style={[
                        styles.sortBtnText,
                        sortOption === 'price_asc' && styles.activeSortBtnText,
                      ]}
                    >
                      Giá: Thấp → Cao ⬆
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.sortBtn,
                      sortOption === 'price_desc' && styles.activeSortBtn,
                    ]}
                    onPress={() => setSortOption('price_desc')}
                  >
                    <Text
                      style={[
                        styles.sortBtnText,
                        sortOption === 'price_desc' && styles.activeSortBtnText,
                      ]}
                    >
                      Giá: Cao → Thấp ⬇
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Result Counter & Active Filter Summary */}
        <View style={styles.resultsSummary}>
          <Text style={styles.resultCountText}>
            Hiển thị <Text style={styles.resultCountBold}>{filteredProducts.length}</Text> sản phẩm
          </Text>

          {isFiltering && (
            <TouchableOpacity onPress={resetAllFilters}>
              <Text style={styles.clearAllLink}>Xóa tất cả bộ lọc</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Product Grid */}
        {loading ? (
          <ActivityIndicator style={styles.loading} size="large" color="#6658D3" />
        ) : (
          <FlatList
            data={filteredProducts}
            numColumns={2}
            scrollEnabled={false}
            keyExtractor={(item) => String(item.id)}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.productList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🔍</Text>
                <Text style={styles.empty}>Không tìm thấy sản phẩm nào trong mức giá này.</Text>
                <TouchableOpacity
                  style={styles.resetEmptyBtn}
                  onPress={resetAllFilters}
                >
                  <Text style={styles.resetEmptyBtnText}>Xem tất cả bánh</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.88}
                onPress={() =>
                  router.push({
                    pathname: '/product-detail',
                    params: { id: String(item.id) },
                  })
                }
              >
                {getProductImageSource(item.img) ? (
                  <Image
                    source={getProductImageSource(item.img)!}
                    style={styles.image}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.image, styles.placeholder]}>
                    <Text style={styles.placeholderText}>🎂 Bánh</Text>
                  </View>
                )}

                <Text style={styles.name} numberOfLines={2}>
                  {item.name}
                </Text>

                <Text style={styles.price}>
                  {item.price.toLocaleString('vi-VN')} đ
                </Text>

                <TouchableOpacity
                  style={styles.addButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleAddToCart(item);
                  }}
                >
                  <Text style={styles.addButtonText}>🛒 Thêm vào giỏ</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        )}
      </ScrollView>

      {/* Bottom Tab Bar (Home, Sign up, Login) */}
      <BottomTab
        activeTab="home"
        onHomePress={() => {
          scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  mainScrollView: { flex: 1 },
  scrollBody: { paddingBottom: 24 },
  toast: {
    backgroundColor: '#10B981',
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  toastText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  banner: { width: '100%', height: 180 },
  intro: { paddingHorizontal: 18, paddingTop: 18 },
  title: { color: '#292545', fontSize: 22, fontWeight: '800' },
  subtitle: { color: '#777', fontSize: 13, marginTop: 5 },
  searchContainer: {
    marginTop: 14,
    position: 'relative',
  },
  searchInput: {
    height: 44,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E6E6F0',
    fontSize: 13,
  },
  clearBtn: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  clearBtnText: {
    color: '#888',
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: 18,
    marginTop: 14,
    marginBottom: 4,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#292545',
  },
  categories: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EBE9F5',
  },
  activeChip: { backgroundColor: '#6658D3' },
  chipText: { color: '#555', fontSize: 12, fontWeight: '700' },
  activeChipText: { color: '#FFF' },

  /* PRICE FILTER STYLES */
  priceFilterContainer: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#ECECF4',
  },
  priceFilterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceFilterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeFilterBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activeFilterBadgeText: {
    color: '#B45309',
    fontSize: 10,
    fontWeight: '800',
  },
  resetFilterBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#F0EEFF',
  },
  resetFilterText: {
    color: '#6658D3',
    fontSize: 12,
    fontWeight: '700',
  },
  priceFilterBody: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F8',
  },
  pricePresetRow: {
    gap: 8,
    paddingBottom: 4,
  },
  priceChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#F4F4F8',
    borderWidth: 1,
    borderColor: '#E6E5EF',
  },
  activePriceChip: {
    backgroundColor: '#6658D3',
    borderColor: '#6658D3',
  },
  priceChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
  },
  activePriceChipText: {
    color: '#FFF',
    fontWeight: '700',
  },
  customPriceBox: {
    marginTop: 12,
    backgroundColor: '#FAFAFD',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8E7F2',
  },
  customPriceLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  customPriceInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 8,
    height: 38,
  },
  priceInputUnit: {
    fontSize: 12,
    color: '#888',
    marginRight: 4,
  },
  priceInput: {
    flex: 1,
    height: '100%',
    fontSize: 13,
    color: '#333',
    padding: 0,
  },
  priceInputCurrency: {
    fontSize: 12,
    color: '#888',
    marginLeft: 4,
  },
  priceInputDash: {
    color: '#888',
    fontWeight: '700',
  },
  sortRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
  },
  sortButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F4F4F8',
    borderWidth: 1,
    borderColor: '#E6E5EF',
  },
  activeSortBtn: {
    backgroundColor: '#F0EEFF',
    borderColor: '#6658D3',
  },
  sortBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  activeSortBtnText: {
    color: '#6658D3',
    fontWeight: '700',
  },

  /* RESULTS SUMMARY */
  resultsSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 14,
    marginBottom: 4,
  },
  resultCountText: {
    fontSize: 13,
    color: '#666',
  },
  resultCountBold: {
    fontWeight: '800',
    color: '#292545',
  },
  clearAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C03B4A',
  },

  loading: { marginTop: 40 },
  productList: { paddingHorizontal: 12, paddingBottom: 30 },
  row: { justifyContent: 'space-between', marginBottom: 14 },
  card: {
    width: '48.5%',
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  image: { width: '100%', height: 140, borderRadius: 10 },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0EEFF',
  },
  placeholderText: { color: '#6658D3', fontWeight: '700' },
  name: {
    minHeight: 38,
    marginTop: 8,
    color: '#292545',
    fontSize: 14,
    fontWeight: '700',
  },
  price: { color: '#C03B4A', fontSize: 14, fontWeight: '800', marginTop: 4 },
  addButton: {
    marginTop: 9,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#6658D3',
  },
  addButtonText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  emptyContainer: { padding: 30, alignItems: 'center' },
  emptyIcon: { fontSize: 36, marginBottom: 8 },
  empty: { textAlign: 'center', color: '#777', fontSize: 13, marginBottom: 14 },
  resetEmptyBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  resetEmptyBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
