import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import BottomTab from '../components/BottomTab';
import { useAuth } from '../components/auth-context';

export default function AdminDashboard() {
  const { user, signOut } = useAuth();

  if (!user) {
    return (
      <View style={styles.pageContainer}>
        <View style={styles.centerContainer}>
          <Text style={styles.deniedTitle}>Yêu cầu đăng nhập quản trị</Text>
          <Text style={styles.deniedSub}>
            Vui lòng đăng nhập bằng tài khoản Admin để truy cập trang này.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.primaryBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
        <BottomTab />
      </View>
    );
  }

  if (user.role !== 'admin') {
    return (
      <View style={styles.pageContainer}>
        <View style={styles.centerContainer}>
          <Text style={styles.deniedTitle}>Truy cập bị từ chối</Text>
          <Text style={styles.deniedSub}>
            Tài khoản &quot;{user.username}&quot; không có quyền quản trị hệ thống.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace('/')}
          >
            <Text style={styles.primaryBtnText}>Về trang bán hàng</Text>
          </TouchableOpacity>
        </View>
        <BottomTab />
      </View>
    );
  }

  const menuItems: {
    id: number;
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    color: string;
    route: '/users' | '/categories' | '/products' | '/admin-orders';
  }[] = [
    {
      id: 1,
      title: 'Quản lý Người Dùng',
      description: 'Quản lý tài khoản, thêm mới và phân quyền người dùng',
      icon: 'people-outline',
      iconColor: '#6658D3',
      color: '#F0EEFF',
      route: '/users',
    },
    {
      id: 2,
      title: 'Quản lý Loại Sản Phẩm',
      description: 'Thêm, sửa, xóa và quản lý danh mục bánh kem',
      icon: 'folder-outline',
      iconColor: '#0284C7',
      color: '#E8F4FF',
      route: '/categories',
    },
    {
      id: 3,
      title: 'Quản lý Sản Phẩm',
      description: 'Quản lý thông tin, giá bán và hình ảnh sản phẩm',
      icon: 'pricetags-outline',
      iconColor: '#D97706',
      color: '#FFF0E5',
      route: '/products',
    },
    {
      id: 4,
      title: 'Quản lý Đơn Hàng',
      description: 'Xem tất cả đơn hàng, duyệt và cập nhật trạng thái giao hàng',
      icon: 'receipt-outline',
      iconColor: '#059669',
      color: '#E6FAF5',
      route: '/admin-orders',
    },
  ];

  return (
    <View style={styles.pageContainer}>
      <ScrollView style={styles.container}>
      {/* Top Navbar */}
      <View style={styles.header}>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.navBackBtn}
            onPress={() => router.push('/')}
          >
            <Text style={styles.navBackText}>‹ Về cửa hàng Gloris Shop</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              signOut();
              router.replace('/');
            }}
          >
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.welcome}>ADMIN DASHBOARD</Text>

        <Text style={styles.title}>
          Xin chào, {user.displayName || user.username}
        </Text>

        <Text style={styles.subtitle}>
          Chào mừng bạn đến với bảng điều khiển quản trị hệ thống Gloris Shop.
        </Text>
      </View>

      {/* CONTENT */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Chức năng quản trị</Text>
        <Text style={styles.sectionSubtitle}>
          Chọn một danh mục để bắt đầu quản lý
        </Text>

        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => router.push(item.route)}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: item.color },
              ]}
            >
              <Ionicons name={item.icon} size={24} color={item.iconColor} />
            </View>

            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDescription}>{item.description}</Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Gloris Shop · Admin Management System
        </Text>
      </View>
      </ScrollView>
      <BottomTab activeTab="admin-home" />
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: '#F5F6FC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F6FC',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F6FC',
  },
  deniedTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#292545',
    marginBottom: 8,
  },
  deniedSub: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 320,
  },
  primaryBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  header: {
    backgroundColor: '#6658D3',
    paddingHorizontal: 22,
    paddingTop: 45,
    paddingBottom: 40,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navBackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
  },
  navBackText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  logoutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
  },
  logoutText: {
    color: '#FFE2E5',
    fontSize: 13,
    fontWeight: '700',
  },
  welcome: {
    color: '#DCD7FF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 12,
  },
  subtitle: {
    color: '#E4E0FF',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#292545',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#9995AC',
    marginTop: 4,
    marginBottom: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
  },
  cardInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#292545',
  },
  cardDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    lineHeight: 17,
  },
  arrow: {
    fontSize: 24,
    color: '#BBB',
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  footerText: {
    fontSize: 12,
    color: '#AAA6B9',
  },
});
