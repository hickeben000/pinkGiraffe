import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

interface BabyInfoRowProps {
  label: string;
  value: string;
  textColor?: string;
  backgroundColor?: string;
}

export function BabyInfoRow({ label, value, textColor, backgroundColor }: BabyInfoRowProps) {
  const colorProps = textColor
    ? { lightColor: textColor, darkColor: textColor }
    : {};
  return (
    <View style={[styles.row, backgroundColor ? { backgroundColor } : undefined]}>
      <ThemedText type="defaultSemiBold" {...colorProps}>
        {label}:{' '}
      </ThemedText>
      <ThemedText {...colorProps}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
});
