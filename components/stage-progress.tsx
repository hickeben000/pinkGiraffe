import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { Link } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';
import {
  PinkGiraffeSpacing,
  PinkGiraffeBorderRadius,
} from '@/constants/pinkGiraffeTheme';
import { API_BASE_URL } from '@/constants/api';

type MilestoneType = 'language' | 'motor' | 'cognitive' | 'social_emotional';

type StageCounts = Record<MilestoneType, number>;

function StageGraphic() {
  return (
    <View style={styles.graphicContainer}>
      <View style={styles.iconWrapper}>
        <ExpoImage
          source={require('@/assets/images/baby-giraffe.png')}
          style={styles.babyGiraffeImage}
          contentFit="contain"
        />
      </View>
    </View>
  );
}

export function StageProgress() {
  const theme = usePinkGiraffeTheme();
  const [stageCounts, setStageCounts] = useState<StageCounts>({
    language: 0,
    motor: 0,
    cognitive: 0,
    social_emotional: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStages = useCallback(async () => {
    try {
      setLoading(true);
      const progressRes = await fetch(`${API_BASE_URL}/api/babies/progress/`);
      if (!progressRes.ok) return;

      const progressList = await progressRes.json();
      const counts: StageCounts = {
        language: 0,
        motor: 0,
        cognitive: 0,
        social_emotional: 0,
      };

      for (const entry of progressList || []) {
        const milestones = entry.milestones || [];
        for (const m of milestones) {
          const type = m.milestone_type as MilestoneType;
          if (type in counts) counts[type]++;
        }
      }
      setStageCounts(counts);
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStages();
    }, [fetchStages])
  );

  const totalMilestones =
    stageCounts.language +
    stageCounts.motor +
    stageCounts.cognitive +
    stageCounts.social_emotional;

  const stageLabel =
    totalMilestones === 0
      ? 'Getting started'
      : totalMilestones < 4
        ? 'Growing'
        : totalMilestones < 8
          ? 'Blossoming'
          : 'Thriving';

  if (loading) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.border,
          },
        ]}>
        <Text style={[styles.loadingText, { color: theme.text }]}>
          Loading stages...
        </Text>
      </View>
    );
  }

  return (
    <Link href="/(tabs)/baby-progress" asChild>
      <TouchableOpacity activeOpacity={0.8}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.row}>
            <View style={styles.textSection}>
              <Text style={[styles.stageLabel, { color: theme.textSecondary }]}>
                Development stage
              </Text>
              <Text style={[styles.stageValue, { color: theme.accent }]}>
                {stageLabel}
              </Text>
              <Text style={[styles.milestoneCount, { color: theme.text }]}>
                {totalMilestones} milestone{totalMilestones !== 1 ? 's' : ''}{' '}
                achieved
              </Text>
            </View>
            <StageGraphic />
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: PinkGiraffeSpacing.xl,
    marginVertical: PinkGiraffeSpacing.md,
    padding: PinkGiraffeSpacing.lg,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textSection: {
    flex: 1,
  },
  stageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  stageValue: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  milestoneCount: {
    fontSize: 14,
    opacity: 0.9,
  },
  graphicContainer: {
    alignItems: 'center',
    marginLeft: PinkGiraffeSpacing.md,
  },
  iconWrapper: {
    marginBottom: 0,
  },
  babyGiraffeImage: {
    width: 64,
    height: 64,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    padding: PinkGiraffeSpacing.md,
  },
});
