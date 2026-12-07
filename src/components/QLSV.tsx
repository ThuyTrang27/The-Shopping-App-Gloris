import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, } from 'react-native'
import React, { useState } from 'react'

type Student = {
    id: number;
    name: string;
    age: number;
    grade: number;
};
const Qlsv1 = () => {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [grade, setGrade] = useState('');
    const [id, setId] = useState('');
    const [student, setStudents] = useState([
    { id: 1, name: 'John Doe', age: 20, grade: 8 },
    { id: 2, name: 'Jane Smith', age: 22, grade: 7 },
    { id: 3, name: 'Bob Johnson', age: 21, grade: 9 },
    { id: 4, name: 'Alice Brown', age: 23, grade: 6 },
    { id: 5, name: 'Charlie Davis', age: 19, grade: 10 },
    { id: 6, name: 'David Wilson', age: 20, grade: 8 },
    { id: 7, name: 'Emma Taylor', age: 21, grade: 9 },
    { id: 8, name: 'Frank Thomas', age: 22, grade: 7 },
    { id: 9, name: 'Grace Martinez', age: 19, grade: 10 },
    { id: 10, name: 'Hannah Anderson', age: 23, grade: 6 },
]);
  return (
    <View style={{flex: 1, justifyContent: 'center', backgroundColor: '#F3F6FC'}}>
    
    <View style ={{flex: 1, padding: 10, marginTop: 50}}>
            <Text>Qlsv1</Text>
            <TextInput
                style={styles.input}
                placeholder="Nhập vào id của sinh viên"
                value={id}
                onChangeText={setId}
            />
             <TextInput
                style={styles.input}
                placeholder="Nhập vào họ và tên của sinh viên"
                value={name}
                onChangeText={setName}
               />
            <TextInput
                style={styles.input}
                placeholder="Nhập vào tuổi của sinh viên"
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
            />
            <TextInput
                style={styles.input}
                placeholder="Nhập vào điểm của sinh viên"
                value={grade}
                onChangeText={setGrade}
                keyboardType="numeric"
            />
            <TouchableOpacity
                style={{
                    backgroundColor: '#2563EB',
                    padding: 10,
                    borderRadius: 5,
                    marginTop: 10,
                }}
                onPress={() => {
                    if (id && name && age && grade) {
                        const newStudent: Student = {
                            id: parseInt(id),
                            name,
                            age: parseInt(age),
                            grade: parseFloat(grade)
                        };
                        setStudents([...student, newStudent]);
                        setId('');
                        setName('');
                        setAge('');
                        setGrade('');
                    }
                }}
            >
                <Text style={{ color: '#FFFFFF', textAlign: 'center' }}>
                    Thêm sinh viên
                </Text>
              </TouchableOpacity>

        </View>
        <ScrollView style ={{flex: 1,flexDirection: 'column'}}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#ccc', }}>  
                <Text>STT</Text>
                <Text>Name</Text>
                <Text>Age</Text>
                <Text>Grade</Text>
            </View>
            {student.map((student, index) => (
            <View key={student.id} style={{flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f40000', padding: 2}}>
                <View style={{width: 120, paddingVertical: 10, paddingHorizontal: 5, justifyContent: 'center'}}>
                    <Text style={{ width: 30, textAlign: 'center', color: '#24292f' }}> {index + 1}</Text>
                </View>
                <View style={{width: 120, paddingVertical: 10, paddingHorizontal: 5, justifyContent: 'center'}}>
                    <Text style={{ width: '100%', textAlign: 'left', color: '#24292f' }}> {student.name}</Text>
                </View>
                <View style={{width: 120, paddingVertical: 10, paddingHorizontal: 5, justifyContent: 'center'}}>
                    <Text style={{ width: 30, textAlign: 'center', color: '#24292f' }}> {student.age}</Text>
                </View>
                <View style={{width: 120, paddingVertical: 10, paddingHorizontal: 5, justifyContent: 'center'}}>
                    <Text style={{ width: 30, textAlign: 'center', color: '#24292f' }}> {student.grade}</Text>
                </View>
            </View>
            ))}
        </ScrollView>
    </View>
  )
}
const styles = StyleSheet.create({
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1E293B',
  },
})
export default Qlsv1