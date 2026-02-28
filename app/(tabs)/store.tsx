import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_ENDPOINTS } from '@/constants/api';
import {
  PinkGiraffeBorderRadius,
  PinkGiraffeSpacing,
} from '@/constants/pinkGiraffeTheme';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';

type Baby = {
  id: string;
  name: string;
};

type Assessment = {
  baby: string;
  stage_months: number;
  stage_label: string;
  computed_at: string;
};

type Product = {
  id: number;
  stage_months: number;
  title: string;
  image_url: string;
  amazon_url: string;
  order: number;
};

export default function StoreScreen() {
  const theme = usePinkGiraffeTheme();
  const insets = useSafeAreaInsets();
  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBabies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_ENDPOINTS.babies}/`);
      if (!res.ok) {
        throw new Error(`Failed to load babies (${res.status})`);
      }
      const data = (await res.json()) as Baby[];
      setBabies(data);
      setSelectedBabyId((current) => {
        if (data.length === 0) return null;
        const currentValid = current && data.some((b) => b.id === current);
        if (currentValid) return current;
        return data[0].id;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load babies.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAssessmentAndProducts = useCallback(async () => {
    if (!selectedBabyId) return;
    try {
      setLoading(true);
      setError(null);

      const assessmentRes = await fetch(
        API_ENDPOINTS.assessments.assessmentForBaby(selectedBabyId)
      );
      if (!assessmentRes.ok) {
        throw new Error(`Failed to load assessment (${assessmentRes.status})`);
      }
      const assessmentData = (await assessmentRes.json()) as Assessment;
      setAssessment(assessmentData);

      const stageMonths = assessmentData.stage_months ?? 0;
      const productsRes = await fetch(
        API_ENDPOINTS.store.products(stageMonths)
      );
      if (productsRes.ok) {
        const productsData = (await productsRes.json()) as Product[];
        setProducts(productsData);
      } else {
        setProducts([]);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load products right now.'
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [selectedBabyId]);

  useFocusEffect(
    useCallback(() => {
      fetchBabies();
    }, [fetchBabies])
  );

  useEffect(() => {
    fetchAssessmentAndProducts();
  }, [fetchAssessmentAndProducts]);

  const handleOpenAmazon = async (url: string) => {
    try {
      await openBrowserAsync(url, {
        presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
      });
    } catch {
      // User may have cancelled
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: topPadding }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.title, { color: theme.textSecondary }]}>
            Store
          </Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>
            Products recommended for your baby&apos;s development stage.
          </Text>
        </View>

        <Text style={[styles.disclosure, { color: theme.textSecondary }]}>
          We may earn from qualifying purchases.
        </Text>

        {babies.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Select baby
            </Text>
            <View style={styles.babyList}>
              {babies.map((baby) => {
                const isSelected = baby.id === selectedBabyId;
                return (
                  <TouchableOpacity
                    key={baby.id}
                    style={[
                      styles.babyChip,
                      {
                        backgroundColor: isSelected
                          ? theme.accent
                          : theme.cardBackground,
                        borderColor: theme.border,
                      },
                    ]}
                    onPress={() => setSelectedBabyId(baby.id)}>
                    <Text
                      style={[
                        styles.babyChipText,
                        { color: isSelected ? '#FFFFFF' : theme.text },
                      ]}>
                      {baby.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {!selectedBabyId && babies.length > 0 && (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: theme.text }]}>
              Select a baby to see recommended products.
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={theme.accent} />
            <Text style={[styles.loadingText, { color: theme.text }]}>
              Loading...
            </Text>
          </View>
        )}

        {error && (
          <View style={[styles.errorBox, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.errorText, { color: theme.accent }]}>
              {error}
            </Text>
          </View>
        )}

        {!loading && !error && selectedBabyId && products.length === 0 && (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: theme.text }]}>
              Check back soon — we&apos;re adding products for this stage.
            </Text>
          </View>
        )}

        {!loading && !error && selectedBabyId && products.length > 0 && (
          <View style={styles.section}>
            {assessment && (
              <Text style={[styles.stageLabel, { color: theme.textSecondary }]}>
                For {assessment.stage_label} stage
              </Text>
            )}
            <View style={styles.productGrid}>
              {products.map((product) => (
                <View
                  key={product.id}
                  style={[
                    styles.productCard,
                    {
                      backgroundColor: theme.cardBackground,
                      borderColor: theme.border,
                    },
                  ]}>
                  <ExpoImage
                    source={{ uri: product.image_url }}
                    style={styles.productImage}
                    contentFit="cover"
                  />
                  <Text
                    style={[styles.productTitle, { color: theme.text }]}
                    numberOfLines={2}>
                    {product.title}
                  </Text>
                  <Pressable
                    style={[styles.amazonButton, { backgroundColor: theme.accent }]}
                    onPress={() => handleOpenAmazon(product.amazon_url)}>
                    <Text style={styles.amazonButtonText}>
                      View on Amazon
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        )}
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
    paddingBottom: PinkGiraffeSpacing.xxl,
    paddingHorizontal: PinkGiraffeSpacing.md,
  },
  section: {
    marginBottom: PinkGiraffeSpacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: PinkGiraffeSpacing.xs,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.9,
  },
  disclosure: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: PinkGiraffeSpacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  babyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.sm,
  },
  babyChip: {
    paddingHorizontal: PinkGiraffeSpacing.md,
    paddingVertical: PinkGiraffeSpacing.sm,
    borderRadius: PinkGiraffeBorderRadius.full,
    borderWidth: 1,
  },
  babyChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PinkGiraffeSpacing.sm,
    paddingVertical: PinkGiraffeSpacing.lg,
  },
  loadingText: {
    fontSize: 14,
  },
  errorBox: {
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
    marginBottom: PinkGiraffeSpacing.md,
  },
  errorText: {
    fontSize: 14,
  },
  emptyBox: {
    padding: PinkGiraffeSpacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  stageLabel: {
    fontSize: 14,
    marginBottom: PinkGiraffeSpacing.md,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.md,
  },
  productCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: PinkGiraffeBorderRadius.md,
    overflow: 'hidden',
    padding: PinkGiraffeSpacing.sm,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: PinkGiraffeBorderRadius.sm,
    backgroundColor: '#eee',
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: PinkGiraffeSpacing.sm,
    marginBottom: PinkGiraffeSpacing.sm,
  },
  amazonButton: {
    paddingVertical: PinkGiraffeSpacing.sm,
    paddingHorizontal: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    alignItems: 'center',
  },
  amazonButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
