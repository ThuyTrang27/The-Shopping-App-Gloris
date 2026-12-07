
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
} from 'react-native';

type Student = {
  id: number;
  name: string;
  age: number;
  grade: number;
};

export default function App() {
  const [students, setStudents] = useState<Student[]>([
    { id: 1, name: 'An', age: 18, grade: 8.5 },
    { id: 2, name: 'Binh', age: 19, grade: 9.2 },
    { id: 3, name: 'Cuong', age: 17, grade: 7.5 },
    { id: 4, name: 'Dung', age: 20, grade: 8.8 },
    { id: 5, name: 'Em', age: 18, grade: 6.9 },
  ]);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [grade, setGrade] = useState('');
  const [editId, setEditId] = useState(0);
  const [keyword, setKeyword] = useState('');

  // Thêm học sinh
  const addStudent = () => {
    if (name.trim() === '' || age === '' || grade === '') {
      return;
    }

    const newStudent: Student = {
      id: students.length > 0
        ? Math.max(...students.map(s => s.id)) + 1
        : 1,
      name: name.trim(),
      age: Number(age),
      grade: Number(grade),
    };

    setStudents([...students, newStudent]);
    setName('');
    setAge('');
    setGrade('');
  };

  // Chọn học sinh để sửa
  const editStudent = (student: Student) => {
    setEditId(student.id);
    setName(student.name);
    setAge(String(student.age));
    setGrade(String(student.grade));
  };

  // Lưu thông tin đã sửa
  const updateStudent = () => {
    if (name.trim() === '' || age === '' || grade === '') {
      return;
    }

    const newStudents = students.map(student => {
      if (student.id === editId) {
        return {
          ...student,
          name: name.trim(),
          age: Number(age),
          grade: Number(grade),
        };
      }

      return student;
    });

    setStudents(newStudents);
    setEditId(0);
    setName('');
    setAge('');
    setGrade('');
  };

  // Xóa học sinh
  const deleteStudent = (id: number) => {
    setStudents(students.filter(student => student.id !== id));

    if (editId === id) {
      setEditId(0);
      setName('');
      setAge('');
      setGrade('');
    }
  };

  // Tìm kiếm theo tên
  const result = students.filter(student =>
    student.name.toLowerCase().includes(keyword.toLowerCase())
  );

  // Lọc học sinh trên 18 tuổi
  const over18 = students.filter(student => student.age > 18);

  // Đếm học sinh có điểm trên 8
  const over8 = students.filter(student => student.grade > 8);

  // Sắp xếp điểm từ cao xuống thấp
  const sortedStudents = [...result].sort(
    (a, b) => b.grade - a.grade
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Tiêu đề */}
      <View style={styles.header}>
        <Text style={styles.headerSmall}>STUDENT MANAGEMENT</Text>
        <Text style={styles.title}>Quản lý học sinh</Text>
        <Text style={styles.subtitle}>
          Quản lý thông tin và kết quả học tập
        </Text>
      </View>

      {/* Thống kê */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{students.length}</Text>
          <Text style={styles.statLabel}>Tổng học sinh</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#E58A28' }]}>
            {over18.length}
          </Text>
          <Text style={styles.statLabel}>Trên 18 tuổi</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#15966A' }]}>
            {over8.length}
          </Text>
          <Text style={styles.statLabel}>Điểm trên 8</Text>
        </View>
      </View>

      {/* Form nhập liệu */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          {editId === 0 ? 'Thêm học sinh mới' : 'Chỉnh sửa học sinh'}
        </Text>

        {editId !== 0 && (
          <Text style={styles.editNotice}>
            Đang chỉnh sửa học sinh ID: {editId}
          </Text>
        )}

        <Text style={styles.label}>Họ và tên</Text>
        <TextInput
          placeholder="Nhập tên học sinh"
          placeholderTextColor="#9CA3AF"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />

        <Text style={styles.label}>Tuổi</Text>
        <TextInput
          placeholder="Nhập tuổi"
          placeholderTextColor="#9CA3AF"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={styles.label}>Điểm số</Text>
        <TextInput
          placeholder="Nhập điểm từ 0 đến 10"
          placeholderTextColor="#9CA3AF"
          value={grade}
          onChangeText={setGrade}
          keyboardType="decimal-pad"
          style={styles.input}
        />

        <View style={styles.mainButton}>
          <Button
            title={editId === 0 ? '＋  Thêm học sinh' : 'Lưu cập nhật'}
            onPress={editId === 0 ? addStudent : updateStudent}
            color="#3867E8"
          />
        </View>

        {editId !== 0 && (
          <View style={styles.cancelButton}>
            <Button
              title="Hủy chỉnh sửa"
              color="#6B7280"
              onPress={() => {
                setEditId(0);
                setName('');
                setAge('');
                setGrade('');
              }}
            />
          </View>
        )}
      </View>

      {/* Tìm kiếm */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          placeholder="Tìm kiếm học sinh theo tên..."
          placeholderTextColor="#9CA3AF"
          value={keyword}
          onChangeText={setKeyword}
          style={styles.searchInput}
        />
      </View>

      {/* Danh sách */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Danh sách học sinh</Text>
        <Text style={styles.resultCount}>{sortedStudents.length} học sinh</Text>
      </View>

      {sortedStudents.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Không tìm thấy học sinh</Text>
        </View>
      ) : (
        sortedStudents.map(student => (
          <View key={student.id} style={styles.studentCard}>
            <View style={styles.studentTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {student.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{student.name}</Text>
                <Text style={styles.studentId}>Mã học sinh: {student.id}</Text>
              </View>

              <View style={[
                styles.gradeBadge,
                { backgroundColor: student.grade > 8 ? '#DCFCE7' : '#FEF3C7' }
              ]}>
                <Text style={[
                  styles.gradeText,
                  { color: student.grade > 8 ? '#15803D' : '#B45309' }
                ]}>
                  {student.grade.toFixed(1)}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.studentDetails}>
              <Text style={styles.detailText}>
                Tuổi: <Text style={styles.detailValue}>{student.age}</Text>
              </Text>
              <Text style={styles.detailText}>
                Điểm: <Text style={styles.detailValue}>{student.grade}</Text>
              </Text>
            </View>

            <View style={styles.actionRow}>
              <View style={styles.actionButton}>
                <Button
                  title="Sửa thông tin"
                  onPress={() => editStudent(student)}
                  color="#3867E8"
                />
              </View>

              <View style={styles.actionButton}>
                <Button
                  title="Xóa"
                  onPress={() => deleteStudent(student.id)}
                  color="#DC4545"
                />
              </View>
            </View>
          </View>
        ))
      )}

      <Text style={styles.footer}>Student Management App</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F6FC',
  },
  content: {
    padding: 18,
    paddingTop: 45,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  headerSmall: {
    color: '#3867E8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 7,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    fontSize: 13,
    color: '#718096',
    marginTop: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    marginHorizontal: 4,
    borderRadius: 14,
    alignItems: 'center',
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3867E8',
  },
  statLabel: {
    fontSize: 10,
    color: '#718096',
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  editNotice: {
    color: '#3867E8',
    fontSize: 13,
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginTop: 13,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1E293B',
  },
  mainButton: {
    marginTop: 18,
    borderRadius: 10,
    overflow: 'hidden',
  },
  cancelButton: {
    marginTop: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    fontSize: 25,
    color: '#64748B',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    color: '#1E293B',
    fontSize: 14,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultCount: {
    fontSize: 12,
    color: '#64748B',
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#E0E9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#3867E8',
    fontSize: 20,
    fontWeight: 'bold',
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  studentId: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  gradeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  gradeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#EDF0F5',
    marginVertical: 13,
  },
  studentDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailText: {
    fontSize: 13,
    color: '#64748B',
  },
  detailValue: {
    fontWeight: 'bold',
    color: '#334155',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 13,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
  },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 15,
  },
});
