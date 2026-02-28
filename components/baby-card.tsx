import { StyleSheet, Text, View } from 'react-native';

import { BabyInfoRow } from '@/components/baby-info-row';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';
import {
  PinkGiraffeSpacing,
  PinkGiraffeBorderRadius,
} from '@/constants/pinkGiraffeTheme';

export interface Baby {
  id: string;
  user: string;
  name: string;
  date_of_birth: string;
  gender: string;
}

interface BabyCardProps {
  baby: Baby;
}

export function BabyCard({ baby }: BabyCardProps) {
  const theme = usePinkGiraffeTheme();
  const formattedDate = new Date(baby.date_of_birth).toLocaleDateString();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBackground,
          borderColor: theme.border,
        },
      ]}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>
        {baby.name}
      </Text>
      <BabyInfoRow label="Born" value={formattedDate} textColor={theme.text} />
      <BabyInfoRow label="Gender" value={baby.gender} textColor={theme.text} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: PinkGiraffeSpacing.md,
    marginBottom: PinkGiraffeSpacing.sm,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.sm,
  },
});
