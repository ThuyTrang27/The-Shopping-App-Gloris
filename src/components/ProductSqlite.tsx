
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  addProduct,
  updateProduct,
  deleteProduct,
  fetchProducts,
  initDatabase,
  type Product,
} from './database';

export default function ProductSqlite() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(true);

  // ID của sản phẩm đang được sửa
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadProducts = async () => {
    const data = await fetchProducts();
    setProducts(data);
  };

  useEffect(() => {
    const start = async () => {
      try {
        await initDatabase();
        await loadProducts();
      } catch (error) {
        console.error(error);
        Alert.alert('Lỗi', 'Không thể khởi tạo database.');
      } finally {
        setLoading(false);
      }
    };

    start();
  }, []);

  // Thêm sản phẩm hoặc lưu thay đổi
  const handleSaveProduct = async () => {
    const parsedPrice = Number(price);

    if (
      !name.trim() ||
      !price.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      Alert.alert('Thông báo', 'Vui lòng nhập tên và giá hợp lệ.');
      return;
    }

    try {
      if (editingId !== null) {
        const oldProduct = products.find(
          (item) => item.id === editingId
        );

        if (!oldProduct) {
          Alert.alert('Lỗi', 'Không tìm thấy sản phẩm cần sửa.');
          return;
        }

        await updateProduct({
          ...oldProduct,
          name: name.trim(),
          price: parsedPrice,
        });

        Alert.alert('Thành công', 'Đã cập nhật sản phẩm.');
      } else {
        await addProduct({
          name: name.trim(),
          price: parsedPrice,
          img: 'hinh1.jpg',
          categoryId: 1,
        });

        Alert.alert('Thành công', 'Đã thêm sản phẩm.');
      }

      setName('');
      setPrice('');
      setEditingId(null);
      await loadProducts();
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Không thể lưu sản phẩm.');
    }
  };

  // Chọn sản phẩm cần sửa và đưa dữ liệu lên form
  const handleEditProduct = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
  };

  // Hủy sửa
  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setPrice('');
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await deleteProduct(id);

      // Nếu xóa sản phẩm đang sửa thì xóa luôn dữ liệu trên form
      if (editingId === id) {
        handleCancelEdit();
      }

      await loadProducts();
      Alert.alert('Thành công', 'Đã xóa sản phẩm.');
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm.');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Đang khởi tạo database...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản lý sản phẩm</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên sản phẩm"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Giá sản phẩm"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <Button
        title={editingId !== null ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
        onPress={handleSaveProduct}
      />

      {editingId !== null && (
        <View style={styles.cancelButton}>
          <Button
            title="Hủy sửa"
            color="gray"
            onPress={handleCancelEdit}
          />
        </View>
      )}

      <FlatList
        style={styles.list}
        data={products}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Chưa có sản phẩm.</Text>}
        renderItem={({ item }) => (
          <View style={styles.product}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>
                Giá: {item.price.toLocaleString('vi-VN')} đ
              </Text>
              <Text>Danh mục ID: {item.categoryId}</Text>
            </View>

            <View style={styles.actions}>
              <Button
                title="Sửa"
                onPress={() => handleEditProduct(item)}
              />

              <Button
                title="Xóa"
                color="red"
                onPress={() => handleDeleteProduct(item.id)}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  cancelButton: {
    marginTop: 8,
  },
  list: {
    marginTop: 20,
  },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 12,
  },
  name: {
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    marginRight: 10,
  },
  actions: {
    gap: 8,
  },
});
