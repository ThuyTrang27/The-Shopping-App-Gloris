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
import { fetchUserById, updateUserProfile } from '../components/database';
import { showAlert } from '../utils/alert';

export default function ProfileScreen() {
  const { user, updateCurrentUser } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(() => Boolean(user));
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    fetchUserById(user.id)
      .then((profile) => {
        if (!profile) {
          setDisplayName(user.displayName || '');
          setEmail(user.email || '');
          setPhone(user.phone || '');
          setAddress(user.address || '');
          return;
        }
        setDisplayName(profile.displayName ?? '');
        setEmail(profile.email ?? '');
        setPhone(profile.phone ?? '');
        setAddress(profile.address ?? '');
      })
      .catch((error: unknown) => {
        console.error('Unable to load profile:', error);
        showAlert('Lỗi', 'Không thể tải hồ sơ người dùng.');
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Bạn chưa đăng nhập</Text>
          <Text style={styles.emptySubtitle}>
            Vui lòng đăng nhập để xem và chỉnh sửa thông tin cá nhân.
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

  const saveProfile = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Địa chỉ email không đúng định dạng!');
      return;
    }

    setSaving(true);
    try {
      const profile = {
        displayName: displayName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };
      await updateUserProfile(user.id, profile);
      updateCurrentUser({ ...user, ...profile });
      setSuccessMessage('Đã cập nhật thông tin hồ sơ thành công!');
      showAlert('Thành công', 'Đã cập nhật hồ sơ cá nhân!');
    } catch (error) {
      console.error('Unable to save profile:', error);
      const msg =
        error instanceof Error ? error.message : 'Có lỗi xảy ra khi lưu hồ sơ!';
      setErrorMessage(msg);
      showAlert('Lỗi', msg);
    } finally {
      setSaving(false);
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
        <TouchableOpacity style={styles.backNav} onPress={() => router.push('/')}>
          <Text style={styles.backNavText}>‹ Quay lại trang chủ</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user.displayName || user.username).charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.cardHeaderInfo}>
              <Text style={styles.title}>Hồ sơ người dùng</Text>
              <Text style={styles.username}>Tài khoản: @{user.username}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {user.role === 'admin' ? '👑 Quản trị viên (Admin)' : '👤 Khách hàng'}
                </Text>
              </View>
            </View>
          </View>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
            </View>
          )}

          {successMessage && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>✓ {successMessage}</Text>
            </View>
          )}

          <Text style={styles.label}>Họ và tên</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập họ và tên đầy đủ"
            value={displayName}
            onChangeText={(t) => {
              setDisplayName(t);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <Text style={styles.label}>Địa chỉ Email</Text>
          <TextInput
            style={styles.input}
            placeholder="email@example.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errorMessage) setErrorMessage(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            placeholder="Số điện thoại liên hệ nhận hàng"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              if (errorMessage) setErrorMessage(null);
            }}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Địa chỉ giao hàng mặc định</Text>
          <TextInput
            style={[styles.input, styles.address]}
            placeholder="Nhập địa chỉ nhà, tên đường, phường/xã, quận/huyện..."
            value={address}
            onChangeText={(t) => {
              setAddress(t);
              if (errorMessage) setErrorMessage(null);
            }}
            multiline
          />

          <TouchableOpacity
            style={[styles.button, saving && styles.disabled]}
            onPress={saveProfile}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Lưu thay đổi</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  content: { padding: 20, alignItems: 'center' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  backNav: { alignSelf: 'flex-start', marginBottom: 16 },
  backNavText: { color: '#6658D3', fontWeight: '700', fontSize: 13 },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFF',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#6658D3',
  },
  cardHeaderInfo: {
    flex: 1,
  },
  title: { color: '#292545', fontSize: 20, fontWeight: '800' },
  username: { color: '#777', fontSize: 13, marginTop: 2 },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  roleBadgeText: {
    color: '#6658D3',
    fontSize: 11,
    fontWeight: '700',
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
  successBox: {
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#34D399',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  successText: { color: '#065F46', fontSize: 13, fontWeight: '700' },
  label: {
    color: '#44415A',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    paddingHorizontal: 13,
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#DCDAE6',
    borderRadius: 10,
    backgroundColor: '#FAFAFD',
    fontSize: 14,
    color: '#292545',
  },
  address: { minHeight: 80, textAlignVertical: 'top', paddingTop: 10 },
  button: {
    marginTop: 22,
    padding: 14,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#6658D3',
  },
  disabled: { opacity: 0.65 },
  buttonText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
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
});
