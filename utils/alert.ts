/**
 * Cross-platform alert. Alert.alert() doesn't work on web (Expo/React Native Web),
 * so we use window.confirm/alert there.
 */
import { Alert, Platform } from 'react-native';

type AlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

export function confirmAlert(
  title: string,
  message?: string,
  buttons?: AlertButton[]
): void {
  if (Platform.OS === 'web') {
    const fullMessage = [title, message].filter(Boolean).join('\n\n');
    const confirmed = typeof window !== 'undefined' && window.confirm(fullMessage);
    if (confirmed) {
      const confirmBtn = buttons?.find((b) => b.style !== 'cancel');
      confirmBtn?.onPress?.();
    } else {
      const cancelBtn = buttons?.find((b) => b.style === 'cancel');
      cancelBtn?.onPress?.();
    }
    return;
  }
  Alert.alert(title, message ?? '', buttons);
}

export function showAlert(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    const fullMessage = [title, message].filter(Boolean).join('\n\n');
    typeof window !== 'undefined' && window.alert(fullMessage);
    return;
  }
  Alert.alert(title, message ?? '', [{ text: 'OK' }]);
}
