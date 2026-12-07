import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthProvider } from '../components/auth-context';
import { initDatabase } from '../components/database';

function AppNavigation() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Trang chủ' }} />
      <Stack.Screen name="product-detail" options={{ title: 'Chi tiết sản phẩm' }} />
      <Stack.Screen name="cart" options={{ title: 'Giỏ hàng' }} />
      <Stack.Screen name="checkout" options={{ title: 'Thanh toán' }} />
      <Stack.Screen name="orders" options={{ title: 'Lịch sử đơn hàng' }} />
      <Stack.Screen name="order-details" options={{ title: 'Chi tiết đơn hàng' }} />
      <Stack.Screen name="profile" options={{ title: 'Hồ sơ người dùng' }} />
      <Stack.Screen name="login" options={{ title: 'Đăng nhập' }} />
      <Stack.Screen name="register" options={{ title: 'Đăng ký tài khoản' }} />
      <Stack.Screen name="indexAdmin" options={{ title: 'Quản trị hệ thống' }} />
      <Stack.Screen name="admin-orders" options={{ title: 'Quản lý đơn hàng' }} />
      <Stack.Screen name="users" options={{ title: 'Quản lý người dùng' }} />
      <Stack.Screen name="products" options={{ title: 'Quản lý sản phẩm' }} />
      <Stack.Screen name="categories" options={{ title: 'Quản lý danh mục' }} />
      <Stack.Screen name="Homepage" options={{ title: 'Trang chủ' }} />
      <Stack.Screen name="explore" options={{ title: 'Khám phá' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setReady(true))
      .catch((cause: unknown) => {
        console.error('Unable to initialize the database:', cause);
        setError('Không thể khởi tạo cơ sở dữ liệu. Vui lòng khởi động lại ứng dụng.');
      });
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <ActivityIndicator size="large" color="#6658D3" />
        )}
      </View>
    );
  }

  return (
    <AuthProvider>
      <AppNavigation />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { textAlign: 'center', color: '#B42318' },
});
