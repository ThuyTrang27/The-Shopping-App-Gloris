import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
  addCategory,
  deleteCategory,
  fetchCategories,
  fetchProducts,
  updateCategory,
  type Category,
  type Product,
} from '../components/database';
import { showAlert, showConfirm } from '../utils/alert';

export default function CategoryManagementScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');

  const loadData = async () => {
    try {
      const [loadedCategories, loadedProducts] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);
      setCategories(loadedCategories);
      setProducts(loadedProducts);
    } catch (error) {
      console.error('Unable to load categories:', error);
      showAlert('Lỗi', 'Không thể tải danh mục sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    Promise.all([fetchCategories(), fetchProducts()])
      .then(([loadedCategories, loadedProducts]) => {
        if (!active) return;
        setCategories(loadedCategories);
        setProducts(loadedProducts);
      })
      .catch((error: unknown) => {
        console.error('Unable to load categories:', error);
        showAlert('Lỗi', 'Không thể tải danh mục sản phẩm.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return <Redirect href="/login" />;
  }
  if (user.role !== 'admin') {
    return <Redirect href="/" />;
  }

  const openAdd = () => {
    setEditing(null);
    setName('');
    setVisible(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setVisible(true);
  };

  const saveCategory = async () => {
    if (!name.trim()) {
      showAlert('Thông báo', 'Vui lòng nhập tên danh mục.');
      return;
    }
    try {
      if (editing) {
        await updateCategory({ ...editing, name: name.trim() });
      } else {
        await addCategory(name.trim());
      }
      setVisible(false);
      await loadData();
      showAlert('Thành công', 'Đã lưu danh mục!');
    } catch (error) {
      console.error('Unable to save category:', error);
      showAlert('Lỗi', 'Không thể lưu danh mục. Tên có thể đã tồn tại.');
    }
  };

  const removeCategory = (category: Category) => {
    showConfirm('Xác nhận xóa', `Xóa danh mục "${category.name}"?`, async () => {
      try {
        await deleteCategory(category.id);
        await loadData();
        showAlert('Thành công', 'Đã xóa danh mục!');
      } catch (error) {
        console.error('Unable to delete category:', error);
        showAlert(
          'Không thể xóa',
          error instanceof Error ? error.message : 'Vui lòng thử lại.'
        );
      }
    });
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#6658D3" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/indexAdmin')}>
          <Text style={styles.back}>‹  Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Quản lý danh mục</Text>
        <Text style={styles.subtitle}>Thêm, sửa và phân loại sản phẩm</Text>
      </View>
      <TouchableOpacity style={styles.addButton} onPress={openAdd}>
        <Text style={styles.addButtonText}>＋ Thêm danh mục</Text>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={styles.list}>
        {categories.map((category) => {
          const count = products.filter((product) => product.categoryId === category.id).length;
          return (
            <View style={styles.card} key={category.id}>
              <View style={styles.info}>
                <Text style={styles.name}>{category.name}</Text>
                <Text style={styles.count}>{count} sản phẩm · ID {category.id}</Text>
              </View>
              <TouchableOpacity style={styles.editButton} onPress={() => openEdit(category)}>
                <Text style={styles.editText}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => removeCategory(category)}>
                <Text style={styles.deleteText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editing ? 'Sửa danh mục' : 'Thêm danh mục'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Tên danh mục"
              value={name}
              onChangeText={setName}
              maxLength={80}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setVisible(false)}>
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveCategory}>
                <Text style={styles.saveText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FC' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 22, backgroundColor: '#6658D3' },
  back: { color: '#E4E0FF', fontSize: 14, fontWeight: '600' },
  title: { color: '#FFF', fontSize: 22, fontWeight: '800', marginTop: 14 },
  subtitle: { color: '#E4E0FF', fontSize: 12, marginTop: 5 },
  addButton: { margin: 18, padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: '#6658D3' },
  addButtonText: { color: '#FFF', fontWeight: '700' },
  list: { paddingHorizontal: 18, paddingBottom: 30 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 10 },
  info: { flex: 1 },
  name: { color: '#292545', fontSize: 15, fontWeight: '700' },
  count: { color: '#888', fontSize: 12, marginTop: 5 },
  editButton: { backgroundColor: '#F0EEFF', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, marginLeft: 6 },
  editText: { color: '#6658D3', fontWeight: '700' },
  deleteButton: { backgroundColor: '#FFF0F0', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, marginLeft: 6 },
  deleteText: { color: '#C03B4A', fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)' },
  modal: { padding: 20, borderRadius: 16, backgroundColor: '#FFF' },
  modalTitle: { color: '#292545', fontSize: 19, fontWeight: '800', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 9, padding: 12 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  cancelButton: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, backgroundColor: '#EEE', borderRadius: 9 },
  saveButton: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, backgroundColor: '#6658D3', borderRadius: 9 },
  saveText: { color: '#FFF', fontWeight: '700' },
});
