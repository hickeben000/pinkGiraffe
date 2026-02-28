import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface BabyInfoRowProps {
  label: string;
  value: string;
  textColor?: string;
}

export function BabyInfoRow({ label, value, textColor }: BabyInfoRowProps) {
  const colorProps = textColor
    ? { lightColor: textColor, darkColor: textColor }
    : {};
  return (
    <ThemedView style={styles.row}>
      <ThemedText type="defaultSemiBold" {...colorProps}>
        {label}:{' '}
      </ThemedText>
      <ThemedText {...colorProps}>{value}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
});
