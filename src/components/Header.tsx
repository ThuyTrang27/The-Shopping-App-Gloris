import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAuth } from './auth-context';

export default function Header() {
  const { user, signOut, cartCount } = useAuth();
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);

  const handleSignOut = () => {
    setUserModalVisible(false);
    signOut();
    router.replace('/');
  };

  const handleNavigate = (path: '/' | '/orders' | '/cart' | '/profile' | '/login' | '/register' | '/indexAdmin') => {
    setSettingsModalVisible(false);
    setUserModalVisible(false);
    router.push(path);
  };

  return (
    <View style={styles.container}>
      {/* Brand Logo & Name */}
      <TouchableOpacity
        style={styles.brandContainer}
        onPress={() => router.push('/')}
        activeOpacity={0.8}
      >
        <Ionicons name="storefront-outline" size={20} color="#6658D3" />
        <Text style={styles.brand}>Gloris Shop</Text>
      </TouchableOpacity>

      {/* Nav Menu Items */}
      <View style={styles.navMenu}>
        {/* Trang chủ */}
        <TouchableOpacity
          style={styles.navLink}
          onPress={() => router.push('/')}
        >
          <Text style={styles.navText}>Trang chủ</Text>
        </TouchableOpacity>

        {/* Khi đã đăng nhập: hiển thị "Đơn hàng" */}
        {user && (
          <TouchableOpacity
            style={styles.navLink}
            onPress={() => router.push('/orders')}
          >
            <Text style={styles.navText}>Đơn hàng</Text>
          </TouchableOpacity>
        )}

        {/* Quản trị nếu là Admin */}
        {user?.role === 'admin' && (
          <TouchableOpacity
            style={[styles.navLink, styles.adminBadge]}
            onPress={() => router.push('/indexAdmin')}
          >
            <Text style={styles.adminNavText}>Quản trị</Text>
          </TouchableOpacity>
        )}

        {/* Giỏ hàng with live badge */}
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => router.push('/cart')}
          activeOpacity={0.8}
        >
          <Ionicons name="cart-outline" size={17} color="#6658D3" />
          <Text style={styles.cartText}>Giỏ hàng</Text>
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {cartCount > 99 ? '99+' : cartCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Icon button: Setting khi chưa đăng nhập / Person khi đã đăng nhập */}
        {user ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setUserModalVisible(true)}
            activeOpacity={0.7}
            accessibilityLabel="Tài khoản"
          >
            <Ionicons name="person-outline" size={19} color="#4B4869" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setSettingsModalVisible(true)}
            activeOpacity={0.7}
            accessibilityLabel="Cài đặt"
          >
            <Ionicons name="settings-outline" size={19} color="#4B4869" />
          </TouchableOpacity>
        )}
      </View>

      {/* ================= MODAL CÀI ĐẶT (CHƯA ĐĂNG NHẬP) ================= */}
      <Modal
        visible={settingsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSettingsModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.dialogCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Tài khoản</Text>
              <TouchableOpacity
                onPress={() => setSettingsModalVisible(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={18} color="#888" />
              </TouchableOpacity>
            </View>

            <Text style={styles.dialogSub}>
              Đăng nhập hoặc tạo tài khoản mới để mua sắm và quản lý đơn hàng.
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogPrimaryBtn}
                onPress={() => handleNavigate('/login')}
              >
                <Text style={styles.dialogPrimaryText}>Đăng nhập</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dialogSecondaryBtn}
                onPress={() => handleNavigate('/register')}
              >
                <Text style={styles.dialogSecondaryText}>Đăng ký tài khoản</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* ================= MODAL USER (ĐÃ ĐĂNG NHẬP) ================= */}
      <Modal
        visible={userModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUserModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setUserModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.dialogCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>
                  {user?.displayName || user?.username}
                </Text>
                <Text style={styles.userRoleTag}>
                  {user?.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setUserModalVisible(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={18} color="#888" />
              </TouchableOpacity>
            </View>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogActionRow}
                onPress={() => handleNavigate('/profile')}
              >
                <Text style={styles.dialogActionRowText}>Hồ sơ cá nhân</Text>
                <Ionicons name="chevron-forward" size={16} color="#AAA" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dialogActionRow}
                onPress={() => handleNavigate('/orders')}
              >
                <Text style={styles.dialogActionRowText}>Lịch sử đơn hàng</Text>
                <Ionicons name="chevron-forward" size={16} color="#AAA" />
              </TouchableOpacity>

              {user?.role === 'admin' && (
                <TouchableOpacity
                  style={[styles.dialogActionRow, styles.adminActionRow]}
                  onPress={() => handleNavigate('/indexAdmin')}
                >
                  <Text style={styles.adminActionRowText}>Bảng điều khiển quản trị</Text>
                  <Ionicons name="chevron-forward" size={16} color="#6658D3" />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.dialogSignOutBtn}
                onPress={handleSignOut}
              >
                <Text style={styles.dialogSignOutText}>Đăng xuất</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 60,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECECF2',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    zIndex: 100,
    flexWrap: 'wrap',
    gap: 8,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brand: {
    fontSize: 19,
    fontWeight: '800',
    color: '#6658D3',
    letterSpacing: 0.3,
  },
  navMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  navLink: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  navText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B4869',
  },
  adminBadge: {
    backgroundColor: '#F0EEFF',
  },
  adminNavText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6658D3',
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F1FD',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    gap: 6,
    position: 'relative',
  },
  cartText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6658D3',
  },
  badge: {
    backgroundColor: '#EF4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginLeft: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECECF2',
  },

  /* Modal Dialog Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(25, 22, 48, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  dialogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#292545',
  },
  userRoleTag: {
    fontSize: 11,
    color: '#6658D3',
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F5FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogSub: {
    fontSize: 13,
    color: '#666',
    marginBottom: 16,
    lineHeight: 18,
  },
  dialogActions: {
    gap: 8,
  },
  dialogPrimaryBtn: {
    backgroundColor: '#6658D3',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  dialogPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  dialogSecondaryBtn: {
    backgroundColor: '#F0EEFF',
    borderWidth: 1,
    borderColor: '#6658D3',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  dialogSecondaryText: {
    color: '#6658D3',
    fontSize: 14,
    fontWeight: '800',
  },
  dialogActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F8FC',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EEEEF6',
  },
  dialogActionRowText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#292545',
  },
  adminActionRow: {
    backgroundColor: '#F4F2FF',
    borderColor: '#E2DEFC',
  },
  adminActionRowText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6658D3',
  },
  dialogSignOutBtn: {
    marginTop: 4,
    backgroundColor: '#FFF0F0',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFDADA',
  },
  dialogSignOutText: {
    color: '#E45B65',
    fontSize: 13,
    fontWeight: '800',
  },
});
