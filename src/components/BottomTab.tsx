import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from './auth-context';

/**
 * Tất cả giá trị activeTab có thể dùng:
 *  - Guest    : 'home' | 'signup' | 'login'
 *  - User     : 'home' | 'cart'
 *  - Admin    : 'home' | 'admin-home' | 'signup' | 'login'
 */
export type ActiveTabType = 'home' | 'signup' | 'login' | 'cart' | 'admin-home';

interface BottomTabProps {
  /** Tab đang active (dùng chung cho cả 3 trạng thái) */
  activeTab?: ActiveTabType;
  /** Gọi khi người dùng nhấn Home trong khi đang ở trang Home (cuộn lên đầu) */
  onHomePress?: () => void;
}

export default function BottomTab({ activeTab = 'home', onHomePress }: BottomTabProps) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();

  const containerPadding = {
    paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 10),
  };

  /* ─────────────── Helpers ─────────────── */
  const isActive = (tab: string) => activeTab === tab;

  const tabStyle = (tab: string) => [styles.pill, isActive(tab) && styles.activePill];
  const iconColor = (tab: string) => (isActive(tab) ? '#6658D3' : '#8A8A9E');
  const labelStyle = (tab: string) => [styles.tabLabel, isActive(tab) && styles.activeTabLabel];

  const goHome = () => {
    if (isActive('home') && onHomePress) {
      onHomePress();
    } else {
      router.push('/');
    }
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất không?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          signOut();
          router.replace('/');
        },
      },
    ]);
  };

  /* ─────────────── Admin tabs (4 nút) ─────────────── */
  if (user?.role === 'admin') {
    return (
      <View style={[styles.container, containerPadding]}>
        {/* Home User */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={goHome}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Home"
          accessibilityState={{ selected: isActive('home') }}
        >
          <View style={tabStyle('home')}>
            <Ionicons
              name={isActive('home') ? 'home' : 'home-outline'}
              size={20}
              color={iconColor('home')}
            />
          </View>
          <Text style={[labelStyle('home'), styles.tabLabelSm]}>Home</Text>
        </TouchableOpacity>

        {/* Home Admin */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => router.push('/indexAdmin')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Home Admin"
          accessibilityState={{ selected: isActive('admin-home') }}
        >
          <View style={tabStyle('admin-home')}>
            <Ionicons
              name={isActive('admin-home') ? 'shield' : 'shield-outline'}
              size={20}
              color={isActive('admin-home') ? '#6658D3' : '#8A8A9E'}
            />
          </View>
          <Text style={[labelStyle('admin-home'), styles.tabLabelSm]}>Admin</Text>
        </TouchableOpacity>

        {/* Sign up */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => router.push('/register')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Sign up"
          accessibilityState={{ selected: isActive('signup') }}
        >
          <View style={tabStyle('signup')}>
            <Ionicons
              name={isActive('signup') ? 'person-add' : 'person-add-outline'}
              size={20}
              color={iconColor('signup')}
            />
          </View>
          <Text style={[labelStyle('signup'), styles.tabLabelSm]}>Sign up</Text>
        </TouchableOpacity>

        {/* Login */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => router.push('/login')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Login"
          accessibilityState={{ selected: isActive('login') }}
        >
          <View style={tabStyle('login')}>
            <Ionicons
              name={isActive('login') ? 'log-in' : 'log-in-outline'}
              size={20}
              color={iconColor('login')}
            />
          </View>
          <Text style={[labelStyle('login'), styles.tabLabelSm]}>Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ─────────────── Logged-in user tabs ─────────────── */
  if (user) {
    return (
      <View style={[styles.container, containerPadding]}>
        {/* Trang chủ */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={goHome}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Trang chủ"
          accessibilityState={{ selected: isActive('home') }}
        >
          <View style={tabStyle('home')}>
            <Ionicons
              name={isActive('home') ? 'home' : 'home-outline'}
              size={22}
              color={iconColor('home')}
            />
          </View>
          <Text style={labelStyle('home')}>Trang chủ</Text>
        </TouchableOpacity>

        {/* Giỏ hàng */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => router.push('/cart')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Giỏ hàng"
          accessibilityState={{ selected: isActive('cart') }}
        >
          <View style={tabStyle('cart')}>
            <Ionicons
              name={isActive('cart') ? 'cart' : 'cart-outline'}
              size={22}
              color={iconColor('cart')}
            />
          </View>
          <Text style={labelStyle('cart')}>Giỏ hàng</Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={styles.tabButton}
          onPress={handleLogout}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
        >
          <View style={styles.pill}>
            <Ionicons name="log-out-outline" size={22} color="#C03B4A" />
          </View>
          <Text style={[styles.tabLabel, styles.logoutLabel]}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ─────────────── Guest tabs ─────────────── */
  return (
    <View style={[styles.container, containerPadding]}>
      {/* Home */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={goHome}
        activeOpacity={0.7}
        accessibilityRole="tab"
        accessibilityLabel="Home"
        accessibilityState={{ selected: isActive('home') }}
      >
        <View style={tabStyle('home')}>
          <Ionicons
            name={isActive('home') ? 'home' : 'home-outline'}
            size={22}
            color={iconColor('home')}
          />
        </View>
        <Text style={labelStyle('home')}>Home</Text>
      </TouchableOpacity>

      {/* Sign up */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.push('/register')}
        activeOpacity={0.7}
        accessibilityRole="tab"
        accessibilityLabel="Sign up"
        accessibilityState={{ selected: isActive('signup') }}
      >
        <View style={tabStyle('signup')}>
          <Ionicons
            name={isActive('signup') ? 'person-add' : 'person-add-outline'}
            size={22}
            color={iconColor('signup')}
          />
        </View>
        <Text style={labelStyle('signup')}>Sign up</Text>
      </TouchableOpacity>

      {/* Login */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.push('/login')}
        activeOpacity={0.7}
        accessibilityRole="tab"
        accessibilityLabel="Login"
        accessibilityState={{ selected: isActive('login') }}
      >
        <View style={tabStyle('login')}>
          <Ionicons
            name={isActive('login') ? 'log-in' : 'log-in-outline'}
            size={22}
            color={iconColor('login')}
          />
        </View>
        <Text style={labelStyle('login')}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECECF2',
    paddingTop: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    backgroundColor: '#EDE9FE',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8A8A9E',
    marginTop: 3,
  },
  activeTabLabel: {
    color: '#6658D3',
    fontWeight: '800',
  },
  logoutLabel: {
    color: '#C03B4A',
    fontWeight: '700',
  },
  /** Label nhỏ hơn khi có 4 tab (Admin) */
  tabLabelSm: {
    fontSize: 10,
  },
});

