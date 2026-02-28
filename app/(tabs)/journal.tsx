import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  PinkGiraffeSpacing,
  PinkGiraffeBorderRadius,
} from '@/constants/pinkGiraffeTheme';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';
import { API_ENDPOINTS } from '@/constants/api';

type Baby = {
  id: string;
  name: string;
};

type JournalEntry = {
  id: string;
  baby: string;
  date: string;
  content: string;
  created_at: string;
  updated_at: string;
};

function formatDateForInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateDisplay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function JournalScreen() {
  const theme = usePinkGiraffeTheme();
  const insets = useSafeAreaInsets();
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<string | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [journalText, setJournalText] = useState('');
  const [entryDate, setEntryDate] = useState(formatDateForInput(new Date()));
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

  const fetchBabies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_ENDPOINTS.babies}/`);
      if (!res.ok) throw new Error(`Failed to load babies (${res.status})`);
      const data = (await res.json()) as Baby[];
      setBabies(data);
      if (data.length > 0 && !selectedBabyId) {
        setSelectedBabyId(data[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load babies.');
    } finally {
      setLoading(false);
    }
  }, [selectedBabyId]);

  const fetchEntries = useCallback(async () => {
    if (!selectedBabyId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(API_ENDPOINTS.journal.list(selectedBabyId));
      if (!res.ok) throw new Error(`Failed to load entries (${res.status})`);
      const data = (await res.json()) as JournalEntry[];
      setEntries(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load entries.');
    } finally {
      setLoading(false);
    }
  }, [selectedBabyId]);

  useEffect(() => {
    fetchBabies();
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleSave = async () => {
    if (!selectedBabyId) {
      setError('Please select a baby.');
      return;
    }
    const trimmed = journalText.trim();
    if (!trimmed) {
      setError('Please write something before saving.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const res = await fetch(API_ENDPOINTS.journal.create, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baby: selectedBabyId,
          date: entryDate,
          content: trimmed,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.detail || `Save failed (${res.status})`
        );
      }

      setJournalText('');
      await fetchEntries();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Something went wrong while saving.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (entry: JournalEntry) => {
    Alert.alert(
      'Delete entry',
      `Delete this entry from ${formatDateDisplay(entry.date)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await fetch(API_ENDPOINTS.journal.detail(entry.id), {
                method: 'DELETE',
              });
              if (res.ok) await fetchEntries();
            } catch {
              setError('Could not delete entry.');
            }
          },
        },
      ]
    );
  };

  const pickImage = async () => {
    try {
      const ImagePicker = await import('expo-image-picker');
      const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!granted) {
        Alert.alert('Permission needed', 'Allow access to your photos to add an image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Could not open image picker. Please try again.');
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
            Journal
          </Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>
            Write your thoughts and add a picture.
          </Text>
        </View>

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

        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Date (entry is about)
          </Text>
          <TextInput
            style={[
              styles.dateInput,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.text}
            value={entryDate}
            onChangeText={setEntryDate}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Your entry
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            placeholder="Write here..."
            placeholderTextColor={theme.text}
            multiline
            numberOfLines={6}
            value={journalText}
            onChangeText={setJournalText}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Picture
          </Text>
          <TouchableOpacity
            style={[
              styles.imageButton,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
              },
            ]}
            onPress={pickImage}
            activeOpacity={0.8}>
            {imageUri ? (
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <Text style={[styles.imagePlaceholder, { color: theme.text }]}>
                Tap to add a picture
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={[styles.errorText, { color: theme.text }]}>
              {error}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            {
              backgroundColor: theme.accent,
              opacity: saving ? 0.7 : 1,
            },
          ]}
          disabled={saving}
          onPress={handleSave}
          activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save entry'}
          </Text>
        </TouchableOpacity>

        {loading && entries.length === 0 && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={theme.accent} />
            <Text style={[styles.loadingText, { color: theme.text }]}>
              Loading entries...
            </Text>
          </View>
        )}

        {entries.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>
              Past entries
            </Text>
            {entries.map((entry) => (
              <View
                key={entry.id}
                style={[
                  styles.entryCard,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.border,
                  },
                ]}>
                <Text style={[styles.entryDate, { color: theme.textSecondary }]}>
                  {formatDateDisplay(entry.date)}
                </Text>
                <Text style={[styles.entryContent, { color: theme.text }]}>
                  {entry.content}
                </Text>
                <TouchableOpacity
                  onPress={() => handleDelete(entry)}
                  style={styles.deleteButton}>
                  <Text style={[styles.deleteButtonText, { color: '#c62828' }]}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.sm,
  },
  babyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.sm,
  },
  babyChip: {
    paddingVertical: PinkGiraffeSpacing.xs,
    paddingHorizontal: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    borderWidth: 1,
  },
  babyChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateInput: {
    borderWidth: 1,
    borderRadius: PinkGiraffeBorderRadius.sm,
    padding: PinkGiraffeSpacing.md,
    fontSize: 16,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: PinkGiraffeBorderRadius.sm,
    padding: PinkGiraffeSpacing.md,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  imageButton: {
    borderWidth: 1,
    borderRadius: PinkGiraffeBorderRadius.sm,
    padding: PinkGiraffeSpacing.lg,
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholder: {
    fontSize: 16,
    opacity: 0.7,
  },
  imageWrapper: {
    width: '100%',
    height: 200,
    borderRadius: PinkGiraffeBorderRadius.sm,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  errorBox: {
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
    backgroundColor: '#FFE0E0',
    marginBottom: PinkGiraffeSpacing.md,
  },
  errorText: {
    fontSize: 14,
  },
  saveButton: {
    paddingVertical: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    alignItems: 'center',
    marginTop: PinkGiraffeSpacing.md,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PinkGiraffeSpacing.sm,
    marginTop: PinkGiraffeSpacing.lg,
  },
  loadingText: {
    fontSize: 14,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.md,
    marginTop: PinkGiraffeSpacing.lg,
  },
  entryCard: {
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    marginBottom: PinkGiraffeSpacing.md,
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.xs,
  },
  entryContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  deleteButton: {
    marginTop: PinkGiraffeSpacing.sm,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
