
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Modal,
    ScrollView, StyleSheet,
    Text, TextInput, TouchableOpacity,
    View
} from 'react-native';

import {
    addProduct,
    deleteProduct,
    fetchCategories,
    fetchProducts,
    initDatabase,
    updateProduct,
    type Category,
    type Product
} from '../components/database';
import { useAuth } from '../components/auth-context';
import { showAlert, showConfirm } from '../utils/alert';
import { getProductImageSource } from '../utils/image-helper';

export default function ProductDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [img, setImg] = useState('');
  const [categoryId, setCategoryId] = useState(1);

  const loadData = async () => {
    try {
      await initDatabase();
      const [p, c] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(p);
      setCategories(c);
    } catch (error) {
      console.error('Unable to load products and categories:', error);
      showAlert('Lỗi', 'Không tải được dữ liệu!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    Promise.all([fetchProducts(), fetchCategories()])
      .then(([loadedProducts, loadedCategories]) => {
        if (!active) return;
        setProducts(loadedProducts);
        setCategories(loadedCategories);
      })
      .catch((error: unknown) => {
        console.error('Unable to load products and categories:', error);
        showAlert('Lỗi', 'Không tải được dữ liệu!');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPrice('');
    setImg('');
    setCategoryId(categories[0]?.id ?? 1);
    setVisible(true);
  };

  const openEdit = (item: Product) => {
    setEditing(item);
    setName(item.name);
    setPrice(String(item.price));
    setImg(item.img || '');
    setCategoryId(item.categoryId);
    setVisible(true);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const imageUri = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        setImg(imageUri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showAlert('Lỗi', 'Không thể chọn ảnh từ thiết bị.');
    }
  };

  const saveProduct = async () => {
    if (!name.trim() || !price.trim()) {
      showAlert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showAlert('Thông báo', 'Giá sản phẩm không hợp lệ!');
      return;
    }

    try {
      const data = {
        name: name.trim(),
        price: numericPrice,
        img: img.trim(),
        categoryId,
      };

      if (editing) {
        await updateProduct({ ...data, id: editing.id });
      } else {
        await addProduct(data);
      }

      setVisible(false);
      await loadData();

      showAlert('Thành công', 'Đã lưu sản phẩm!');
    } catch (error) {
      console.error('Unable to save product:', error);
      showAlert('Lỗi', 'Không thể lưu sản phẩm!');
    }
  };

  const removeProduct = (id: number) => {
    showConfirm('Xác nhận xóa', 'Bạn muốn xóa sản phẩm này?', async () => {
      try {
        await deleteProduct(id);
        await loadData();
        showAlert('Thành công', 'Đã xóa sản phẩm!');
      } catch (error) {
        console.error('Unable to delete product:', error);
        showAlert('Lỗi', 'Không thể xóa sản phẩm!');
      }
    });
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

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
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/indexAdmin')}>
          <Text style={styles.back}>‹  Dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Quản lý sản phẩm</Text>
        <Text style={styles.headerSub}>
          Quản lý danh sách sản phẩm cửa hàng
        </Text>
      </View>

      {/* SEARCH + ADD */}
      <View style={styles.topArea}>
        <TextInput
          style={styles.search}
          placeholder="Tìm kiếm sản phẩm..."
          value={search}
          onChangeText={setSearch}
        />

        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addText}>Thêm sản phẩm</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.countRow}>
        <Text style={styles.countText}>
          Danh sách sản phẩm ({filtered.length})
        </Text>
      </View>

      {/* PRODUCT LIST */}
      <ScrollView contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>Không tìm thấy sản phẩm.</Text>
        ) : (
          filtered.map(item => (
            <View style={styles.card} key={item.id}>
              <View style={styles.imageBox}>
                {getProductImageSource(item.img) ? (
                  <Image source={getProductImageSource(item.img)!} style={styles.image} resizeMode="cover" />
                ) : (
                  <Ionicons name="image-outline" size={32} color="#AAA" />
                )}
              </View>

              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>

                <Text style={styles.category}>
                  {categories.find(c => c.id === item.categoryId)?.name || 'Khác'}
                </Text>

                <Text style={styles.price}>
                  {item.price.toLocaleString('vi-VN')} đ
                </Text>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => openEdit(item)}
                  >
                    <Text style={styles.editText}>Sửa</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => removeProduct(item.id)}
                  >
                    <Text style={styles.deleteText}>Xóa</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* ADD / EDIT MODAL */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editing ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}
                </Text>
                <Text style={styles.modalSub}>Thông tin sản phẩm</Text>
              </View>

              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Tên sản phẩm *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập tên sản phẩm"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Giá sản phẩm *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập giá"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
              />

              <Text style={styles.label}>Hình ảnh sản phẩm</Text>
              <View style={styles.imagePickerContainer}>
                <View style={styles.pickerPreviewBox}>
                  {getProductImageSource(img) ? (
                    <Image
                      source={getProductImageSource(img)!}
                      style={styles.pickerPreviewImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.emptyPreview}>
                      <Ionicons name="image-outline" size={26} color="#AAA" />
                      <Text style={styles.emptyPreviewText}>Chưa có ảnh</Text>
                    </View>
                  )}
                </View>

                <View style={styles.pickerActionCol}>
                  <TouchableOpacity
                    style={styles.pickImageBtn}
                    onPress={pickImage}
                  >
                    <Text style={styles.pickImageBtnText}>
                      {img ? 'Đổi ảnh từ máy' : 'Tải ảnh từ máy'}
                    </Text>
                  </TouchableOpacity>

                  {img ? (
                    <TouchableOpacity
                      style={styles.clearImgBtn}
                      onPress={() => setImg('')}
                    >
                      <Text style={styles.clearImgText}>Xóa ảnh</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>

              <Text style={styles.subLabel}>Hoặc nhập tên ảnh mẫu / Link ảnh trực tiếp:</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: banhkemdau hoặc https://..."
                value={img.startsWith('data:') ? '(Ảnh đã tải từ máy)' : img}
                onChangeText={(t) => {
                  if (!t.startsWith('(Ảnh')) {
                    setImg(t);
                  }
                }}
                editable={!img.startsWith('data:')}
              />

              <Text style={styles.label}>Danh mục</Text>
              <View style={styles.categories}>
                {categories.map(c => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setCategoryId(c.id)}
                    style={[
                      styles.categoryBtn,
                      categoryId === c.id && styles.categoryActive,
                    ]}
                  >
                    <Text style={[
                      styles.categoryBtnText,
                      categoryId === c.id && styles.categoryActiveText,
                    ]}>
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setVisible(false)}
                >
                  <Text style={styles.cancelText}>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={saveProduct}
                >
                  <Text style={styles.saveText}>
                    {editing ? 'Cập nhật' : 'Thêm mới'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
    paddingBottom: 27,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  back: { color: '#E4E0FF', fontSize: 14, fontWeight: '600' },
  headerTitle: { color: '#FFF', fontSize: 23, fontWeight: '800', marginTop: 18 },
  headerSub: { color: '#E4E0FF', fontSize: 12, marginTop: 7 },

  topArea: { paddingHorizontal: 18, marginTop: 20, gap: 12 },

  search: {
    height: 48,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 13,
  },

  addBtn: {
    backgroundColor: '#6658D3',
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 11,
  },

  addText: { color: '#FFF', fontWeight: '800', fontSize: 13 },

  countRow: { marginHorizontal: 20, marginTop: 23, marginBottom: 12 },
  countText: { fontSize: 16, fontWeight: '800', color: '#292545' },

  list: { paddingHorizontal: 18, paddingBottom: 30 },

  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 16,
    marginBottom: 13,
    elevation: 2,
  },

  imageBox: {
    width: 105,
    height: 125,
    backgroundColor: '#F0EEFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  image: { width: '100%', height: '100%' },

  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  name: { color: '#292545', fontWeight: '800', fontSize: 15 },
  category: { color: '#999', fontSize: 11, marginTop: 5 },
  price: { color: '#6658D3', fontWeight: '800', fontSize: 16, marginTop: 8 },

  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },

  editBtn: { backgroundColor: '#F0EEFF', padding: 8, borderRadius: 8 },
  editText: { color: '#6658D3', fontSize: 11, fontWeight: '700' },

  deleteBtn: { backgroundColor: '#FFF0F0', padding: 8, borderRadius: 8 },
  deleteText: { color: '#E45B65', fontSize: 11, fontWeight: '700' },

  empty: { textAlign: 'center', color: '#999', marginTop: 40 },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(25,22,48,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },

  modal: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#FFF',
    borderRadius: 22,
    padding: 22,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  modalTitle: { fontSize: 20, fontWeight: '800', color: '#292545' },
  modalSub: { fontSize: 12, color: '#999', marginTop: 5 },
  close: { fontSize: 21, color: '#999' },

  label: {
    color: '#44415A',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 13,
    marginBottom: 8,
  },

  subLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 10,
    marginBottom: 6,
  },

  imagePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FAFAFD',
    borderWidth: 1,
    borderColor: '#E8E7F0',
    borderRadius: 14,
    padding: 12,
  },

  pickerPreviewBox: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  pickerPreviewImage: {
    width: '100%',
    height: '100%',
  },

  emptyPreview: {
    alignItems: 'center',
  },

  emptyPreviewIcon: {
    fontSize: 28,
  },

  emptyPreviewText: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },

  pickerActionCol: {
    flex: 1,
    gap: 8,
  },

  pickImageBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
  },

  pickImageBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },

  clearImgBtn: {
    backgroundColor: '#FFF0F0',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  clearImgText: {
    color: '#E45B65',
    fontSize: 12,
    fontWeight: '600',
  },

  input: {
    height: 47,
    borderWidth: 1,
    borderColor: '#E8E7F0',
    backgroundColor: '#FAFAFD',
    borderRadius: 10,
    paddingHorizontal: 13,
    color: '#333',
  },

  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  categoryBtn: {
    borderWidth: 1,
    borderColor: '#E5E3EF',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
  },

  categoryActive: { backgroundColor: '#6658D3', borderColor: '#6658D3' },
  categoryBtnText: { color: '#777', fontSize: 12 },
  categoryActiveText: { color: '#FFF', fontWeight: '700' },

  modalActions: { flexDirection: 'row', gap: 10, marginTop: 25, marginBottom: 5 },

  cancelBtn: {
    flex: 1,
    height: 47,
    backgroundColor: '#F1F1F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },

  cancelText: { color: '#777', fontWeight: '700' },

  saveBtn: {
    flex: 1,
    height: 47,
    backgroundColor: '#6658D3',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },

  saveText: { color: '#FFF', fontWeight: '800' },
});
