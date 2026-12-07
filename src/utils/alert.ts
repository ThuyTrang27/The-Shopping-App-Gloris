import { Alert, Platform } from 'react-native';

export function showAlert(
  title: string,
  message?: string,
  onOk?: () => void
): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      const fullText = [title, message].filter(Boolean).join('\n\n');
      window.alert(fullText);
      onOk?.();
    }
  } else {
    Alert.alert(
      title,
      message,
      onOk ? [{ text: 'OK', onPress: onOk }] : [{ text: 'OK' }]
    );
  }
}

export function showConfirm(
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      const fullText = [title, message].filter(Boolean).join('\n\n');
      const confirmed = window.confirm(fullText);
      if (confirmed) {
        onConfirm();
      } else {
        onCancel?.();
      }
    }
  } else {
    Alert.alert(title, message, [
      { text: 'Hủy', style: 'cancel', onPress: onCancel },
      { text: 'Đồng ý', style: 'destructive', onPress: onConfirm },
    ]);
  }
}
