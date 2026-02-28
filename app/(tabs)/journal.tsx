import { useState } from 'react';
import {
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

export default function JournalScreen() {
  const theme = usePinkGiraffeTheme();
  const insets = useSafeAreaInsets();
  const [journalText, setJournalText] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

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
    } catch (err) {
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
              <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
            </View>
          ) : (
            <Text style={[styles.imagePlaceholder, { color: theme.text }]}>
              Tap to add a picture
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: theme.accent }]}
        activeOpacity={0.8}>
        <Text style={styles.saveButtonText}>Save entry</Text>
      </TouchableOpacity>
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
});
