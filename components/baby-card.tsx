import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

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
  onDelete?: (baby: Baby) => void;
}

export function BabyCard({ baby, onDelete }: BabyCardProps) {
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
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.textSecondary }]}>
          {baby.name}
        </Text>
        {onDelete && (
          <Pressable
            onPress={() => onDelete(baby)}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.deleteButtonPressed,
            ]}
            hitSlop={16}>
            <MaterialIcons name="delete" size={24} color="#c62828" />
          </Pressable>
        )}
      </View>
      <BabyInfoRow
        label="Born"
        value={formattedDate}
        textColor={theme.text}
        backgroundColor={theme.cardBackground}
      />
      <BabyInfoRow
        label="Gender"
        value={baby.gender}
        textColor={theme.text}
        backgroundColor={theme.cardBackground}
      />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  deleteButton: {
    padding: 12,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonPressed: {
    opacity: 0.6,
  },
});
