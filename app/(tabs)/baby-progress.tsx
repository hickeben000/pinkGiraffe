import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  PinkGiraffeSpacing,
  PinkGiraffeBorderRadius,
} from '@/constants/pinkGiraffeTheme';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';

export default function BabyProgressScreen() {
  const theme = usePinkGiraffeTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: topPadding }]}
        showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={[styles.title, { color: theme.textSecondary }]}>
          Baby progress
        </Text>
        <Text style={[styles.subtitle, { color: theme.text }]}>
          Track developmental data and answer survey questions here. (Survey
          questions coming soon.)
        </Text>
      </View>

      <View style={[styles.placeholder, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <Text style={[styles.placeholderText, { color: theme.text }]}>
          Data input fields will go here
        </Text>
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.entryButton, { backgroundColor: theme.accent }]}
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/journal')}>
          <Text style={styles.entryButtonText}>Enter original entry</Text>
        </TouchableOpacity>
        <Text style={[styles.hint, { color: theme.text }]}>
          Add a journal entry with text and a picture
        </Text>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: PinkGiraffeSpacing.xl,
    paddingBottom: PinkGiraffeSpacing.xxl,
  },
  section: {
    marginBottom: PinkGiraffeSpacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  placeholder: {
    padding: PinkGiraffeSpacing.xl,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    marginBottom: PinkGiraffeSpacing.lg,
    minHeight: 120,
  },
  placeholderText: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
  },
  entryButton: {
    paddingVertical: PinkGiraffeSpacing.md,
    paddingHorizontal: PinkGiraffeSpacing.lg,
    borderRadius: PinkGiraffeBorderRadius.sm,
    alignItems: 'center',
  },
  entryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  hint: {
    fontSize: 14,
    marginTop: PinkGiraffeSpacing.sm,
    opacity: 0.8,
  },
});
