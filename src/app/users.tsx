import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Modal, ActivityIndicator
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';

import {
  initDatabase, fetchUsers, addUser,
  updateUser, deleteUser, type User, type UserRole
} from '../components/database';
import { useAuth } from '../components/auth-context';
import { showAlert, showConfirm } from '../utils/alert';

export default function UserDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');

  const loadUsers = async () => {
    try {
      await initDatabase();
      setUsers(await fetchUsers());
    } catch (error) {
      console.error('Unable to load users:', error);
      showAlert('Lỗi', 'Không tải được người dùng!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    fetchUsers()
      .then((loadedUsers) => {
        if (active) setUsers(loadedUsers);
      })
      .catch((error: unknown) => {
        console.error('Unable to load users:', error);
        showAlert('Lỗi', 'Không tải được người dùng!');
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
    setUsername('');
    setPassword('');
    setRole('user');
    setVisible(true);
  };

  const openEdit = (item: User) => {
    setEditing(item);
    setUsername(item.username);
    setPassword('');
    setRole(item.role);
    setVisible(true);
  };

  const saveUser = async () => {
    if (!username.trim() || (!editing && !password.trim())) {
      showAlert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    try {
      if (editing) {
        await updateUser({
          id: editing.id,
          username: username.trim(),
          password: password.trim(),
          role,
        });
      } else {
        const result = await addUser(
          username.trim(),
          password.trim(),
          role
        );

        if (!result) {
          showAlert('Thông báo', 'Username đã tồn tại!');
          return;
        }
      }

      setVisible(false);
      await loadUsers();
      showAlert('Thành công', 'Đã lưu tài khoản!');
    } catch (error) {
      console.error('Unable to save user:', error);
      showAlert('Lỗi', 'Không thể lưu người dùng!');
    }
  };

  const removeUser = (id: number) => {
    if (users.find(u => u.id === id)?.role === 'admin') {
      showAlert('Thông báo', 'Không thể xóa tài khoản Admin!');
      return;
    }

    showConfirm('Xác nhận xóa', 'Bạn muốn xóa tài khoản này?', async () => {
      try {
        await deleteUser(id);
        await loadUsers();
        showAlert('Thành công', 'Đã xóa tài khoản!');
      } catch (error) {
        console.error('Unable to delete user:', error);
        showAlert('Lỗi', 'Không thể xóa tài khoản!');
      }
    });
  };

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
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

        <Text style={styles.title}>Quản lý người dùng 👥</Text>
        <Text style={styles.subtitle}>
          Quản lý tài khoản và phân quyền người dùng
        </Text>
      </View>

      {/* SEARCH */}
      <View style={styles.topArea}>
        <TextInput
          style={styles.search}
          placeholder="🔍  Tìm kiếm username..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.countRow}>
        <Text style={styles.count}>
          Danh sách người dùng ({filtered.length})
        </Text>
      </View>

      {/* USER LIST */}
      <ScrollView contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>Không tìm thấy người dùng.</Text>
        ) : (
          filtered.map(item => (
            <View style={styles.card} key={item.id}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.username.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.username}>{item.username}</Text>

                <View style={[
                  styles.badge,
                  item.role === 'admin' && styles.adminBadge,
                ]}>
                  <Text style={[
                    styles.badgeText,
                    item.role === 'admin' && styles.adminText,
                  ]}>
                    {item.role.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => openEdit(item)}
                >
                  <Text>✏️</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => removeUser(item.id)}
                >
                  <Text>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* MODAL */}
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
                  {editing ? 'Cập nhật tài khoản' : 'Thêm người dùng'}
                </Text>
                <Text style={styles.modalSub}>
                  Nhập thông tin tài khoản
                </Text>
              </View>

              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Username *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <Text style={styles.label}>
                Mật khẩu {editing ? '(để trống nếu không đổi)' : '*'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder={editing ? 'Không thay đổi mật khẩu' : 'Nhập password'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <Text style={styles.label}>Vai trò</Text>
              <View style={styles.roles}>
                {(['user', 'admin'] as UserRole[]).map(item => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.roleBtn,
                      role === item && styles.roleActive,
                    ]}
                    onPress={() => {
                      if (editing?.id === user.id && item !== 'admin') {
                        showAlert('Không thể thay đổi', 'Không thể thu hồi quyền Admin của tài khoản đang đăng nhập.');
                        return;
                      }
                      setRole(item);
                    }}
                  >
                    <Text style={[
                      styles.roleText,
                      role === item && styles.roleActiveText,
                    ]}>
                      {item === 'admin' ? '👑 Admin' : '👤 User'}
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
                  onPress={saveUser}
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
    padding: 22,
    paddingTop: 55,
    paddingBottom: 28,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  back: { color: '#E4E0FF', fontSize: 14, fontWeight: '600' },
  title: { color: '#FFF', fontSize: 22, fontWeight: '800', marginTop: 18 },
  subtitle: { color: '#E4E0FF', fontSize: 12, marginTop: 7 },

  topArea: { marginHorizontal: 18, marginTop: 20, gap: 12 },

  search: {
    height: 48,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 13,
  },

  addBtn: {
    height: 46,
    backgroundColor: '#6658D3',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 11,
  },

  addText: { color: '#FFF', fontWeight: '800', fontSize: 13 },

  countRow: { marginHorizontal: 20, marginTop: 23, marginBottom: 13 },
  count: { fontSize: 16, fontWeight: '800', color: '#292545' },

  list: { paddingHorizontal: 18, paddingBottom: 30 },

  card: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#EAE7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: { color: '#6658D3', fontSize: 20, fontWeight: '800' },
  info: { flex: 1, marginLeft: 13 },
  username: { color: '#292545', fontSize: 15, fontWeight: '800' },

  badge: {
    backgroundColor: '#E9F8EF',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 7,
  },

  adminBadge: { backgroundColor: '#F0EEFF' },
  badgeText: { color: '#25A66A', fontSize: 10, fontWeight: '800' },
  adminText: { color: '#6658D3' },

  actions: { flexDirection: 'row', gap: 8 },
  editBtn: { backgroundColor: '#F0EEFF', padding: 10, borderRadius: 9 },
  deleteBtn: { backgroundColor: '#FFF0F0', padding: 10, borderRadius: 9 },

  empty: { textAlign: 'center', color: '#999', marginTop: 40 },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(25,22,48,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },

  modal: {
    backgroundColor: '#FFF',
    width: '100%',
    maxHeight: '85%',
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

  input: {
    height: 47,
    borderWidth: 1,
    borderColor: '#E8E7F0',
    backgroundColor: '#FAFAFD',
    borderRadius: 10,
    paddingHorizontal: 13,
    color: '#333',
  },

  roles: { flexDirection: 'row', gap: 10 },

  roleBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E3EF',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 13,
  },

  roleActive: { backgroundColor: '#F0EEFF', borderColor: '#6658D3' },
  roleText: { color: '#777', fontSize: 13, fontWeight: '600' },
  roleActiveText: { color: '#6658D3' },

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
