import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

type LightControlProps = {
  isOn: boolean;
  brightness: number;
  step: number;
  onToggleLight: () => void;
  onIncreaseBrightness: () => void;
  onDecreaseBrightness: () => void;
};

const LightControl = ({
  isOn,
  brightness,
  step,
  onToggleLight,
  onIncreaseBrightness,
  onDecreaseBrightness,
}: LightControlProps) => {
  return (
    <View style={styles.card}>
      {/* Tiêu đề component con */}
      <View style={styles.sectionHeader}>
        <View style={styles.childDot} />
        <Text style={styles.sectionTitle}>
          COMPONENT CON
        </Text>
      </View>

      <Text style={styles.description}>
        Điều khiển bóng đèn của bạn
      </Text>

      {/* Khu vực hình ảnh bóng đèn */}
      <View
        style={[
          styles.bulbContainer,
          {
            backgroundColor: isOn ? '#FEF3C7' : '#F1F5F9',
          },
        ]}
      >
        <View
          style={[
            styles.glow,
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
                styles.bulbImage,
                {
                opacity: isOn ? Math.max(0.2, brightness / 100) : 1,
                },
            ]}
            resizeMode="contain"
            />
        <Text
          style={[
            styles.bulbStatus,
            { color: isOn ? '#B45309' : '#64748B' },
          ]}
        >
          {isOn ? 'LIGHT ON' : 'LIGHT OFF'}
        </Text>
      </View>

      {/* Dữ liệu nhận từ component cha */}
      <View style={styles.dataBox}>
        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>
            Trạng thái nhận được
          </Text>

          <Text
            style={[
              styles.dataValue,
              { color: isOn ? '#16A34A' : '#DC2626' },
            ]}
          >
            {isOn ? 'Đang bật' : 'Đang tắt'}
          </Text>
        </View>

        <View style={styles.separator} />

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>
            Độ sáng nhận được
          </Text>

          <Text style={styles.brightnessValue}>
            {brightness}%
          </Text>
        </View>
      </View>

      {/* Nút bật và tắt đèn */}
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: isOn ? '#DC2626' : '#16A34A',
          },
        ]}
        onPress={onToggleLight}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonIcon}>
          {isOn ? '⏻' : '💡'}
        </Text>

        <Text style={styles.buttonText}>
          {isOn ? 'TẮT ĐÈN' : 'BẬT ĐÈN'}
        </Text>
      </TouchableOpacity>

      {/* Hai nút điều chỉnh độ sáng */}
      <View style={styles.adjustRow}>
        <TouchableOpacity
          style={[
            styles.adjustButton,
            styles.increaseButton,
            (!isOn || brightness >= 100) &&
              styles.disabledButton,
          ]}
          onPress={onIncreaseBrightness}
          disabled={!isOn || brightness >= 100}
          activeOpacity={0.8}
        >
          <Text style={styles.adjustSymbol}>＋</Text>
          <Text style={styles.adjustText}>
            Tăng sáng
          </Text>
          <Text style={styles.stepText}>
            +{step}%
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.adjustButton,
            styles.decreaseButton,
            (!isOn || brightness <= 0) &&
              styles.disabledButton,
          ]}
          onPress={onDecreaseBrightness}
          disabled={!isOn || brightness <= 0}
          activeOpacity={0.8}
        >
          <Text style={styles.adjustSymbol}>－</Text>
          <Text style={styles.adjustText}>
            Giảm sáng
          </Text>
          <Text style={styles.stepText}>
            -{step}%
          </Text>
        </TouchableOpacity>
      </View>

      {!isOn && (
        <Text style={styles.warning}>
          Hãy bật đèn để điều chỉnh độ sáng
        </Text>
      )}

      {isOn && brightness === 100 && (
        <Text style={styles.warning}>
          Đèn đã đạt độ sáng tối đa
        </Text>
      )}

      {isOn && brightness === 0 && (
        <Text style={styles.warning}>
          Đèn đang ở độ sáng tối thiểu
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    elevation: 3,
    shadowColor: '#065F46',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  childDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    marginRight: 9,
  },
  sectionTitle: {
    color: '#065F46',
    fontSize: 18,
    fontWeight: '800',
  },
  description: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 8,
  },
  bulbContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    marginTop: 20,
    paddingVertical: 20,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    // backgroundColor: 'white',
  },
  bulbImage: {
    width: 155,
    height: 155,
  },
  bulbStatus: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 8,
  },
  dataBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginTop: 18,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  dataLabel: {
    color: '#64748B',
    fontSize: 13,
    flex: 1,
  },
  dataValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  brightnessValue: {
    color: '#2563EB',
    fontSize: 18,
    fontWeight: '900',
  },
  separator: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 20,
  },
  buttonIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    marginRight: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },
  adjustRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  adjustButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 5,
  },
  increaseButton: {
    backgroundColor: '#2563EB',
  },
  decreaseButton: {
    backgroundColor: '#D97706',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
  },
  adjustSymbol: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  adjustText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 3,
  },
  stepText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
  },
  warning: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    marginTop: 15,
  },
});

export default LightControl;
