import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
} from 'react-native';

import LightControl from './LightControl';

const STEP = 6;

const ParentControl = () => {
  const [isOn, setIsOn] = useState(false);
  const [brightness, setBrightness] = useState(50);

  // Bật / tắt đèn từ component cha
  const toggleLight = () => {
    setIsOn(previous => !previous);
  };

  // Tăng độ sáng từ component cha
  const increaseBrightness = () => {
    if (isOn) {
      setBrightness(previous =>
        Math.min(100, previous + STEP)
      );
    }
  };

  // Giảm độ sáng từ component cha
  const decreaseBrightness = () => {
    if (isOn) {
      setBrightness(previous =>
        Math.max(0, previous - STEP)
      );
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      {/* Tiêu đề ứng dụng */}
      <View style={styles.header}>
        <Text style={styles.appTitle}>
          SMART LIGHT
        </Text>

        <Text style={styles.subtitle}>
          HỆ THỐNG ĐIỀU KHIỂN ĐÈN THÔNG MINH
        </Text>

        <View style={styles.studentInfo}>
          <Text style={styles.studentText}>
            SVTH: Nguyễn Thùy Trang
          </Text>

          <Text style={styles.studentText}>
            Ngày sinh: 15/06/2006
          </Text>
        </View>
      </View>

      {/* COMPONENT CHA */}
      <View style={styles.parentCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.parentDot} />
          <Text style={styles.sectionTitle}>
            COMPONENT CHA
          </Text>
        </View>

        <Text style={styles.description}>
          Thông tin trạng thái hệ thống
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.label}>
            Trạng thái đèn
          </Text>
          
          <Text
            style={[
              styles.status,
              { color: isOn ? '#16A34A' : '#DC2626' },
            ]}
          >
            {isOn ? '● Đang bật' : '● Đang tắt'}
          </Text>
        </View>
            
        <View style={styles.infoBox}>
          <Text style={styles.label}>
            Độ sáng hiện tại
          </Text>

          <Text style={styles.brightness}>
            {brightness}%
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressBar,
                { width: `${brightness}%` },
              ]}
            />
          </View>
        </View>

        <Text style={styles.note}>
          Bước điều chỉnh: {STEP}%
        </Text>
{/* HÌNH ẢNH BÓNG ĐÈN CỦA COMPONENT CHA */}
<View
  style={[
    styles.parentBulbContainer,
    {
      backgroundColor: isOn ? '#FEF3C7' : '#F1F5F9',
    },
  ]}
>
  <View
    style={[
      styles.parentGlow,
      {
        opacity: isOn ? brightness / 100 : 0,
      },
    ]}
  />

  <Image
    source={
      isOn
        ? require('../assets/bulb_on.jpg')
        : require('../assets/bulb_off.jpg')
    }
    style={[
      styles.parentBulbImage,
      {
        opacity: isOn
          ? Math.max(0.2, brightness / 100)
          : 1,
      },
    ]}
    resizeMode="contain"
  />

  <Text
    style={[
      styles.parentBulbStatus,
      { color: isOn ? '#B45309' : '#64748B' },
    ]}
  >
    {isOn ? 'LIGHT ON' : 'LIGHT OFF'}
  </Text>
</View>
```
        {/* CÁC NÚT ĐIỀU KHIỂN TỪ COMPONENT CHA */}
        <TouchableOpacity
          style={[
            styles.parentButton,
            {
              backgroundColor: isOn
                ? '#DC2626'
                : '#16A34A',
            },
          ]}
          onPress={toggleLight}
          activeOpacity={0.8}
        >
          <Text style={styles.parentButtonText}>
            {isOn ? '⏻  TẮT ĐÈN' : '💡  BẬT ĐÈN'}
          </Text>
        </TouchableOpacity>

        <View style={styles.parentAdjustRow}>
          <TouchableOpacity
            style={[
              styles.parentAdjustButton,
              { backgroundColor: '#2563EB' },
              (!isOn || brightness >= 100) &&
                styles.parentDisabledButton,
            ]}
            onPress={increaseBrightness}
            disabled={!isOn || brightness >= 100}
            activeOpacity={0.8}
          >
            <Text style={styles.parentAdjustText}>
              ＋ Tăng sáng
            </Text>
            <Text style={styles.parentStepText}>
              +{STEP}%
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.parentAdjustButton,
              { backgroundColor: '#D97706' },
              (!isOn || brightness <= 0) &&
                styles.parentDisabledButton,
            ]}
            onPress={decreaseBrightness}
            disabled={!isOn || brightness <= 0}
            activeOpacity={0.8}
          >
            <Text style={styles.parentAdjustText}>
              － Giảm sáng
            </Text>
            <Text style={styles.parentStepText}>
              -{STEP}%
            </Text>
          </TouchableOpacity>
        </View>

        {!isOn && (
          <Text style={styles.note}>
            Hãy bật đèn để điều chỉnh độ sáng
          </Text>
        )}

        {isOn && brightness === 100 && (
          <Text style={styles.note}>
            Đèn đã đạt độ sáng tối đa
          </Text>
        )}

        {isOn && brightness === 0 && (
          <Text style={styles.note}>
            Đèn đang ở độ sáng tối thiểu
          </Text>
        )}
      </View>

      {/* COMPONENT CON */}
      <LightControl
        isOn={isOn}
        brightness={brightness}
        step={STEP}
        onToggleLight={toggleLight}
        onIncreaseBrightness={increaseBrightness}
        onDecreaseBrightness={decreaseBrightness}
      />

      <Text style={styles.footer}>
        SMART LIGHT • React Native
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  content: {
    padding: 20,
    paddingTop: 45,
    paddingBottom: 30,
  },
  header: {
    marginBottom: 25,
  },
  appTitle: {
    color: '#2563EB',
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  studentInfo: {
    marginTop: 18,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  studentText: {
    fontSize: 14,
    color: '#475569',
    marginVertical: 3,
  },
  parentCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#1E40AF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  parentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
    marginRight: 9,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  description: {
    color: '#64748B',
    fontSize: 13,
    marginBottom: 16,
  },
  infoBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  label: {
    color: '#64748B',
    fontSize: 14,
  },
  status: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 8,
  },
  brightness: {
    color: '#2563EB',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 6,
  },
  progressBackground: {
    height: 9,
    backgroundColor: '#DBEAFE',
    borderRadius: 10,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: 9,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
  },
  note: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 15,
  },
  parentButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 16,
  },
  parentButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },
  parentAdjustRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  parentAdjustButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 5,
  },
  parentDisabledButton: {
    backgroundColor: '#CBD5E1',
  },
  parentAdjustText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  parentStepText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
  },
  footer: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
parentBulbContainer: {
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 20,
  marginTop: 20,
  paddingVertical: 20,
  overflow: 'hidden',
},

parentGlow: {
  position: 'absolute',
  width: 150,
  height: 150,
  borderRadius: 75,
  backgroundColor: '#FDE68A',
},

parentBulbImage: {
  width: 155,
  height: 155,
},

parentBulbStatus: {
  fontSize: 13,
  fontWeight: '900',
  letterSpacing: 2,
  marginTop: 8,
},
});

export default ParentControl;