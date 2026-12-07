import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import BottomTab from '../components/BottomTab';
import { useAuth } from '../components/auth-context';
import { showAlert } from '../utils/alert';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMessage(null);
    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      setErrorMessage('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await signIn(cleanUsername, password);

      if (loggedUser) {
        if (loggedUser.role === 'admin') {
          router.replace('/indexAdmin');
        } else {
          router.replace('/');
        }
      } else {
        setErrorMessage('Tên đăng nhập hoặc mật khẩu không chính xác!');
        showAlert('Thất bại', 'Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } catch (error) {
      console.error('Login failed:', error);
      const msg =
        error instanceof Error ? error.message : 'Có lỗi xảy ra khi đăng nhập!';
      setErrorMessage(msg);
      showAlert('Lỗi', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillSample = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMessage(null);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backNav} onPress={() => router.push('/')}>
          <Text style={styles.backNavText}>‹ Quay lại trang chủ</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.title}>ĐĂNG NHẬP</Text>
          <Text style={styles.subtitle}>
            Chào mừng bạn quay trở lại với Gloris Shop
          </Text>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
            </View>
          )}

          <Text style={styles.label}>Tên đăng nhập</Text>
          <TextInput
            style={styles.input}
            placeholder="Tên đăng nhập (ví dụ: admin)"
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              if (errorMessage) setErrorMessage(null);
            }}
            autoCapitalize="none"
            editable={!submitting}
          />

          <Text style={styles.label}>Mật khẩu</Text>
          <TextInput
            style={styles.input}
            placeholder="Mật khẩu (ví dụ: admin123)"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
            secureTextEntry
            editable={!submitting}
          />

          <Pressable
            style={[styles.button, submitting && styles.disabledButton]}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Đăng nhập</Text>
            )}
          </Pressable>

          {/* Quick Demo Credentials */}
          <View style={styles.hintContainer}>
            <Text style={styles.hintTitle}>Tài khoản mẫu để thử nghiệm:</Text>
            <View style={styles.hintChips}>
              <TouchableOpacity
                style={styles.hintChip}
                onPress={() => fillSample('admin', 'admin123')}
              >
                <Text style={styles.hintChipText}>👑 Admin (admin / admin123)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.hintChip}
                onPress={() => fillSample('nguyenvana', '123456')}
              >
                <Text style={styles.hintChipText}>👤 User (nguyenvana / 123456)</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.link}>Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <BottomTab activeTab="login" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7FA',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backNav: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backNavText: {
    color: '#6658D3',
    fontWeight: '700',
    fontSize: 14,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFF',
    padding: 28,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: '#292545',
  },
  subtitle: {
    fontSize: 13,
    color: '#777',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#F87171',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#44415A',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCDAE6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: '#FAFAFD',
  },
  button: {
    backgroundColor: '#6658D3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.65,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  hintContainer: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#F7F7FD',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ECECF6',
  },
  hintTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    marginBottom: 8,
  },
  hintChips: {
    gap: 6,
  },
  hintChip: {
    backgroundColor: '#FFF',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E0F0',
  },
  hintChipText: {
    fontSize: 12,
    color: '#6658D3',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  footerText: {
    color: '#666',
    fontSize: 13,
  },
  link: {
    color: '#6658D3',
    fontWeight: '800',
    fontSize: 13,
  },
});
