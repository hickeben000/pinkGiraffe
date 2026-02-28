import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BabyCard } from '@/components/baby-card';
import { StageProgress } from '@/components/stage-progress';
import { API_BASE_URL } from '@/constants/api';
import { PinkGiraffeSpacing } from '@/constants/pinkGiraffeTheme';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';

type Baby = {
  id: string;
  user: string;
  name: string;
  date_of_birth: string;
  gender: string;
};

export default function HomeScreen() {
  const theme = usePinkGiraffeTheme();
  const insets = useSafeAreaInsets();
  const [babies, setBabies] = useState<Baby[]>([]);
  const [momName, setMomName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const babiesRes = await fetch(`${API_BASE_URL}/api/babies/`);
        if (babiesRes.ok) {
          const data = await babiesRes.json();
          setBabies(data);
          if (data.length > 0 && data[0].user) {
            const userRes = await fetch(
              `${API_BASE_URL}/api/users/${data[0].user}/`
            );
            if (userRes.ok) {
              const user = await userRes.json();
              setMomName(user.first_name || '');
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

  const bannerElement = (
    <View
      style={[
        styles.banner,
        {
          paddingTop: topPadding,
          backgroundColor: theme.welcomeBanner,
        },
      ]}>
      <View style={styles.bannerRow}>
        <ExpoImage
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
        />
        <Text
          style={[styles.welcomeText, { color: theme.textSecondary }]}
          numberOfLines={1}>
          {momName && babies[0]?.name
            ? `Welcome ${momName} and ${babies[0].name}`
            : momName
              ? `Welcome ${momName}`
              : babies[0]?.name
                ? `Welcome ${babies[0].name}`
                : 'Welcome'}
        </Text>
      </View>
    </View>
  );

  const logoOnlyElement = (
    <View
      style={[
        styles.logoCorner,
        { top: topPadding, left: PinkGiraffeSpacing.md },
      ]}>
      <ExpoImage
        source={require('@/assets/images/icon.png')}
        style={styles.logo}
      />
    </View>
  );

  if (loading && babies.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        {logoOnlyElement}
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Loading...
          </Text>
        </View>
      </View>
    );
  }

  if (error && babies.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        {logoOnlyElement}
        <View style={styles.center}>
          <Text style={[styles.errorTitle, { color: theme.textSecondary }]}>
            Unable to load
          </Text>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
          <Text style={[styles.hint, { color: theme.text }]}>
            Make sure the Django backend is running at {API_BASE_URL}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {bannerElement}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          {babies.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.border,
                },
              ]}>
              <Text style={[styles.emptyText, { color: theme.text }]}>
                No babies yet. Add one from your backend.
              </Text>
            </View>
          ) : (
            babies.map((baby) => <BabyCard key={baby.id} baby={baby} />)
          )}
        </View>

        <StageProgress />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  banner: {
    paddingHorizontal: PinkGiraffeSpacing.xl,
    paddingBottom: PinkGiraffeSpacing.md,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PinkGiraffeSpacing.md,
  },
  welcomeText: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
  },
  logoCorner: {
    position: 'absolute',
    zIndex: 10,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: PinkGiraffeSpacing.xl,
  },
  loadingText: {
    marginTop: PinkGiraffeSpacing.md,
    fontSize: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  hint: {
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingBottom: PinkGiraffeSpacing.xxl,
  },
  section: {
    paddingHorizontal: PinkGiraffeSpacing.xl,
    paddingTop: PinkGiraffeSpacing.lg,
  },
  emptyCard: {
    padding: PinkGiraffeSpacing.xl,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
});
