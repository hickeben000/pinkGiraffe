import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { confirmAlert, showAlert } from '@/utils/alert';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  PinkGiraffeSpacing,
  PinkGiraffeBorderRadius,
} from '@/constants/pinkGiraffeTheme';
import { usePinkGiraffeTheme } from '@/hooks/use-pink-giraffe-theme';
import { readAsStringAsync } from 'expo-file-system/legacy';
import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';

type Baby = {
  id: string;
  name: string;
};

type JournalEntryImage = {
  id: string;
  image: string;
  image_url: string | null;
  order: number;
};

type JournalEntry = {
  id: string;
  baby: string;
  date: string;
  title: string;
  content: string;
  image?: string | null;
  image_url?: string | null;
  images?: JournalEntryImage[];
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

function getImageUri(path: string | null | undefined): string | null {
  if (!path || typeof path !== 'string') return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = API_BASE_URL.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

function getEntryImageUris(entry: JournalEntry): string[] {
  const uris: string[] = [];
  if (entry.images && entry.images.length > 0) {
    for (const img of entry.images) {
      const u = getImageUri(img.image_url || img.image);
      if (u) uris.push(u);
    }
  }
  if (uris.length === 0) {
    const u = getImageUri(entry.image_url || entry.image);
    if (u) uris.push(u);
  }
  return uris;
}

export default function JournalScreen() {
  const theme = usePinkGiraffeTheme();
  const insets = useSafeAreaInsets();
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<string | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [entryTitle, setEntryTitle] = useState('');
  const [journalText, setJournalText] = useState('');
  const [entryDate, setEntryDate] = useState(formatDateForInput(new Date()));
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [imageBase64s, setImageBase64s] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);

  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

  const fetchBabies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_ENDPOINTS.babies}/`);
      if (!res.ok) throw new Error(`Failed to load babies (${res.status})`);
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

  useFocusEffect(
    useCallback(() => {
      fetchBabies();
    }, [fetchBabies])
  );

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
      const url = editingEntry
        ? API_ENDPOINTS.journal.detail(editingEntry.id)
        : API_ENDPOINTS.journal.create;
      const method = editingEntry ? 'PATCH' : 'POST';

      const payload: Record<string, unknown> = {
        baby: selectedBabyId,
        date: entryDate,
        title: entryTitle.trim(),
        content: trimmed,
      };
      if (imageBase64s.length > 0) {
        payload.images_base64 = imageBase64s;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg =
          typeof errData.detail === 'string'
            ? errData.detail
            : Array.isArray(errData.detail)
              ? errData.detail[0]?.toString?.() || errData.detail[0]
              : errData.detail;
        throw new Error(String(msg || `Save failed (${res.status})`));
      }

      setEntryTitle('');
      setJournalText('');
      setImageUris([]);
      setImageBase64s([]);
      setEditingEntry(null);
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
    confirmAlert(
      'Delete entry',
      `Delete this entry from ${formatDateDisplay(entry.date)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setError(null);
              const url = API_ENDPOINTS.journal.detail(entry.id);
              const res = await fetch(url, { method: 'DELETE' });
              if (res.ok) {
                if (editingEntry?.id === entry.id) {
                  setEditingEntry(null);
                  setEntryTitle('');
                  setJournalText('');
                  setImageUris([]);
                  setImageBase64s([]);
                }
                if (expandedEntryId === entry.id) {
                  setExpandedEntryId(null);
                }
                await fetchEntries();
              } else {
                const errData = await res.json().catch(() => ({}));
                const msg =
                  typeof errData.detail === 'string'
                    ? errData.detail
                    : Array.isArray(errData.detail)
                      ? errData.detail[0]?.toString?.() || `Delete failed (${res.status})`
                      : `Delete failed (${res.status})`;
                setError(String(msg));
                showAlert('Delete failed', String(msg));
              }
            } catch (e) {
              const msg = e instanceof Error ? e.message : 'Could not delete entry.';
              setError(msg);
              showAlert('Delete failed', msg);
            }
          },
        },
      ]
    );
  };

  const pickImage = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.onchange = async (e: Event) => {
        const files = (e.target as HTMLInputElement).files;
        if (!files?.length) return;
        const newUris: string[] = [];
        const newBase64s: string[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (!file.type.startsWith('image/')) continue;
          try {
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            newUris.push(dataUrl);
            newBase64s.push(dataUrl);
          } catch {
            showAlert('Image error', 'Could not read one of the images.');
          }
        }
        if (newUris.length > 0) {
          setImageUris((prev) => [...prev, ...newUris]);
          setImageBase64s((prev) => [...prev, ...newBase64s]);
        }
      };
      input.click();
      return;
    }

    try {
      const ImagePicker = await import('expo-image-picker');
      const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!granted) {
        showAlert('Permission needed', 'Allow access to your photos to add an image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });
      if (!result.canceled && result.assets?.length) {
        const newUris: string[] = [];
        const newBase64s: string[] = [];
        for (const asset of result.assets) {
          const uri = asset.uri;
          if (!uri) continue;
          newUris.push(uri);
          if (asset.base64) {
            newBase64s.push(`data:image/jpeg;base64,${asset.base64}`);
          } else {
            try {
              const b64 = await readAsStringAsync(uri, { encoding: 'base64' });
              newBase64s.push(`data:image/jpeg;base64,${b64}`);
            } catch {
              showAlert('Image error', 'Could not read one of the images.');
            }
          }
        }
        setImageUris((prev) => [...prev, ...newUris]);
        setImageBase64s((prev) => [...prev, ...newBase64s]);
      }
    } catch {
      showAlert('Error', 'Could not open image picker. Please try again.');
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: topPadding }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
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
            Title
          </Text>
          <TextInput
            style={[
              styles.titleInput,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            placeholder="Entry title (optional)"
            placeholderTextColor={theme.text}
            value={entryTitle}
            onChangeText={setEntryTitle}
          />
        </View>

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
            {(imageUris.length > 0 || imageBase64s.length > 0 || (editingEntry ? getEntryImageUris(editingEntry).length > 0 : false)) ? (
              <View style={styles.imagePreviewList}>
                {(editingEntry ? getEntryImageUris(editingEntry) : []).map((uri, i) => (
                  <View key={`existing-${i}`} style={styles.imageWrapper}>
                    <ExpoImage
                      source={{ uri }}
                      style={styles.previewImage}
                      contentFit="contain"
                    />
                  </View>
                ))}
                {Array.from({ length: Math.max(imageUris.length, imageBase64s.length) }).map((_, i) => (
                  <View key={`new-${i}`} style={styles.imageWrapper}>
                    <ExpoImage
                      source={{ uri: imageUris[i] ?? imageBase64s[i] ?? '' }}
                      style={styles.previewImage}
                      contentFit="contain"
                    />
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.imagePlaceholder, { color: theme.text }]}>
                Tap to add picture(s)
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

        <View style={styles.saveRow}>
          {editingEntry && (
            <TouchableOpacity
              style={[
                styles.cancelButton,
                { borderColor: theme.border, backgroundColor: theme.cardBackground },
              ]}
              disabled={saving}
              onPress={() => {
                setEditingEntry(null);
                setEntryTitle('');
                setJournalText('');
                setEntryDate(formatDateForInput(new Date()));
                setImageUris([]);
                setImageBase64s([]);
              }}
              activeOpacity={0.8}>
              <Text style={[styles.cancelButtonText, { color: theme.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.saveButton,
              {
                backgroundColor: theme.accent,
                opacity: saving ? 0.7 : 1,
                flex: 1,
              },
            ]}
            disabled={saving}
            onPress={handleSave}
            activeOpacity={0.8}>
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : editingEntry ? 'Update entry' : 'Save entry'}
            </Text>
          </TouchableOpacity>
        </View>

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
            {entries.map((entry) => {
              const isExpanded = expandedEntryId === entry.id;
              return (
                <View
                  key={entry.id}
                  style={[
                    styles.entryCard,
                    {
                      backgroundColor: theme.cardBackground,
                      borderColor: theme.border,
                    },
                  ]}>
                  <TouchableOpacity
                    style={styles.entryHeader}
                    onPress={() =>
                      setExpandedEntryId(isExpanded ? null : entry.id)
                    }
                    activeOpacity={0.7}>
                    <View style={styles.entryHeaderLeft}>
                      <Text style={[styles.entryTitle, { color: theme.text }]}>
                        {entry.title || '(No title)'}
                      </Text>
                      <Text style={[styles.entryDate, { color: theme.textSecondary }]}>
                        {formatDateDisplay(entry.date)}
                      </Text>
                    </View>
                    <MaterialIcons
                      name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                      size={24}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                  {isExpanded && (
                    <View style={styles.entryExpanded}>
                      {getEntryImageUris(entry).length > 0 && (
                        <View style={styles.entryImagesList}>
                          {getEntryImageUris(entry).map((uri, i) => (
                            <View key={i} style={styles.entryImageWrapper}>
                              <Image
                                source={{ uri }}
                                style={styles.entryImage}
                                resizeMode="contain"
                              />
                            </View>
                          ))}
                        </View>
                      )}
                      <Text style={[styles.entryContent, { color: theme.text }]}>
                        {entry.content}
                      </Text>
                      <View style={styles.entryActions}>
                        <Pressable
                          onPress={() => {
                            setEditingEntry(entry);
                            setEntryTitle(entry.title || '');
                            setJournalText(entry.content || '');
                            setEntryDate(entry.date);
                          }}
                          style={({ pressed }) => [
                            styles.editButton,
                            pressed && { opacity: 0.6 },
                          ]}>
                          <Text style={[styles.editButtonText, { color: theme.accent }]}>
                            Edit
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleDelete(entry)}
                          style={({ pressed }) => [
                            styles.deleteButton,
                            pressed && { opacity: 0.6 },
                          ]}>
                          <Text style={[styles.deleteButtonText, { color: '#c62828' }]}>
                            Delete
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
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
  titleInput: {
    borderWidth: 1,
    borderRadius: PinkGiraffeBorderRadius.sm,
    padding: PinkGiraffeSpacing.md,
    fontSize: 16,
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
  imagePreviewList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.sm,
  },
  imageWrapper: {
    width: '48%',
    maxWidth: 180,
    maxHeight: 180,
    minHeight: 120,
    borderRadius: PinkGiraffeBorderRadius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  previewImage: {
    width: '100%',
    height: 180,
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
  saveRow: {
    flexDirection: 'row',
    gap: PinkGiraffeSpacing.sm,
    marginTop: PinkGiraffeSpacing.md,
    alignItems: 'center',
  },
  cancelButton: {
    paddingVertical: PinkGiraffeSpacing.md,
    paddingHorizontal: PinkGiraffeSpacing.lg,
    borderRadius: PinkGiraffeBorderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    paddingVertical: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    alignItems: 'center',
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
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryHeaderLeft: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  entryDate: {
    fontSize: 13,
    marginTop: PinkGiraffeSpacing.xs,
  },
  entryExpanded: {
    marginTop: PinkGiraffeSpacing.md,
    paddingTop: PinkGiraffeSpacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  entryContent: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: PinkGiraffeSpacing.sm,
  },
  entryImagesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.sm,
    marginBottom: PinkGiraffeSpacing.sm,
  },
  entryImageWrapper: {
    width: '48%',
    maxWidth: 180,
    maxHeight: 180,
    minHeight: 80,
    borderRadius: PinkGiraffeBorderRadius.sm,
    overflow: 'hidden',
    marginBottom: PinkGiraffeSpacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  entryImage: {
    width: '100%',
    height: 160,
  },
  entryActions: {
    flexDirection: 'row',
    gap: PinkGiraffeSpacing.md,
    marginTop: PinkGiraffeSpacing.sm,
  },
  editButton: {
    paddingVertical: PinkGiraffeSpacing.xs,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    paddingVertical: PinkGiraffeSpacing.xs,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
