import { useRouter } from 'expo-router';
import { confirmAlert, showAlert } from '@/utils/alert';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { Image as ExpoImage } from 'expo-image';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BabyCard } from '@/components/baby-card';
import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';
import { PinkGiraffeBorderRadius, PinkGiraffeSpacing } from '@/constants/pinkGiraffeTheme';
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
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [babies, setBabies] = useState<Baby[]>([]);
  const [momName, setMomName] = useState<string | null>(null);
  const [defaultUserId, setDefaultUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState('');
  const [addDob, setAddDob] = useState('');
  const [addGender, setAddGender] = useState('');
  const [saving, setSaving] = useState(false);
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [createFirstName, setCreateFirstName] = useState('');
  const [createLastName, setCreateLastName] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [savingUser, setSavingUser] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const babiesRes = await fetch(`${API_BASE_URL}/api/babies/`);
      if (babiesRes.ok) {
        const data = await babiesRes.json();
        setBabies(data);
        if (data.length > 0 && data[0].user) {
          setDefaultUserId(data[0].user);
          const userRes = await fetch(
            `${API_BASE_URL}/api/users/${data[0].user}/`
          );
          if (userRes.ok) {
            const user = await userRes.json();
            setMomName(user.first_name || '');
          }
        } else {
          const usersRes = await fetch(`${API_ENDPOINTS.users}/`);
          if (usersRes.ok) {
            const users = await usersRes.json();
            if (users.length > 0) setDefaultUserId(users[0].id);
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleDeleteBaby = (baby: Baby) => {
    confirmAlert(
      'Delete baby',
      `Remove ${baby.name}? This will delete all journal entries and progress for this baby.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setError(null);
              const res = await fetch(API_ENDPOINTS.babyDetail(baby.id), {
                method: 'DELETE',
              });
              if (res.ok) {
                setBabies((prev) => prev.filter((b) => b.id !== baby.id));
              } else {
                const errData = await res.json().catch(() => ({}));
                const msg =
                  typeof errData.detail === 'string'
                    ? errData.detail
                    : `Delete failed (${res.status})`;
                setError(String(msg));
                showAlert('Delete failed', String(msg));
              }
            } catch (e) {
              const msg =
                e instanceof Error ? e.message : 'Could not delete baby.';
              setError(msg);
              showAlert('Delete failed', msg);
            }
          },
        },
      ]
    );
  };

  const handleAddBaby = async () => {
    const name = addName.trim();
    if (!name) {
      setError('Please enter a name.');
      return;
    }
    if (!addDob.trim()) {
      setError('Please enter date of birth (YYYY-MM-DD).');
      return;
    }
    if (!addGender.trim()) {
      setError('Please enter gender.');
      return;
    }
    if (!defaultUserId) {
      setError('No user found. Create a user in the backend first.');
      showAlert('Cannot add child', 'No user found. Create a user in the backend first.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const res = await fetch(`${API_ENDPOINTS.babies}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: defaultUserId,
          name: name,
          date_of_birth: addDob.trim(),
          gender: addGender.trim(),
        }),
      });
      if (res.ok) {
        setAddName('');
        setAddDob('');
        setAddGender('');
        setShowAddForm(false);
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg =
          typeof errData.detail === 'string'
            ? errData.detail
            : Array.isArray(errData.detail)
              ? errData.detail[0]?.toString?.() || `Add failed (${res.status})`
              : `Add failed (${res.status})`;
        setError(msg);
        showAlert('Add failed', msg);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not add child.';
      setError(msg);
      showAlert('Add failed', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateUser = async () => {
    const firstName = createFirstName.trim();
    const lastName = createLastName.trim();
    const email = createEmail.trim();
    if (!firstName || !lastName || !email) {
      setError('Please enter first name, last name, and email.');
      return;
    }
    try {
      setSavingUser(true);
      setError(null);
      const res = await fetch(`${API_ENDPOINTS.users}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
        }),
      });
      if (res.ok) {
        const user = await res.json();
        setDefaultUserId(user.id);
        setMomName(firstName);
        setCreateFirstName('');
        setCreateLastName('');
        setCreateEmail('');
        setShowCreateAccount(false);
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg =
          typeof errData.detail === 'string'
            ? errData.detail
            : Array.isArray(errData.detail)
              ? errData.detail[0]?.toString?.() || `Create account failed (${res.status})`
              : errData.email?.[0] || `Create account failed (${res.status})`;
        setError(String(msg));
        showAlert('Create account failed', String(msg));
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not create account.';
      setError(msg);
      showAlert('Create account failed', msg);
    } finally {
      setSavingUser(false);
    }
  };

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
    const isMobile = Platform.OS !== 'web';
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        {logoOnlyElement}
        <View style={styles.center}>
          <Text style={[styles.errorTitle, { color: theme.textSecondary }]}>
            Unable to load
          </Text>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
          <Text style={[styles.urlLabel, { color: theme.textSecondary }]}>
            App is trying to reach:
          </Text>
          <Text style={[styles.urlValue, { color: theme.accent }]} selectable>
            {API_BASE_URL}
          </Text>
          {API_BASE_URL.startsWith('http://localhost') && isMobile && (
            <Text style={[styles.hint, styles.mobileHint, { color: '#c62828' }]}>
              Still showing localhost? .env is not loaded. Restart with:{'\n'}
              npx expo start --clear
            </Text>
          )}
          {isMobile && (
            <Text style={[styles.hint, styles.mobileHint, { color: theme.text }]}>
              Same Wi‑Fi as computer? Backend: runserver 0.0.0.0:8000
            </Text>
          )}
          {!isMobile && (
            <Text style={[styles.hint, { color: theme.text }]}>
              Make sure the Django backend is running at {API_BASE_URL}
            </Text>
          )}
          <Pressable
            onPress={() => {
              setError(null);
              setLoading(true);
              fetchData();
            }}
            style={({ pressed }) => [
              styles.retryButton,
              { backgroundColor: theme.accent, opacity: pressed ? 0.8 : 1 },
            ]}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {bannerElement}

      <Pressable
        onPress={() => router.push('/create-account')}
        style={({ pressed }) => [
          styles.createAccountLink,
          { opacity: pressed ? 0.7 : 1 },
        ]}>
        <Text style={[styles.createAccountLinkText, { color: theme.accent }]}>
          Create account
        </Text>
      </Pressable>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {error && (
          <View style={[styles.errorBanner, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.errorBannerText, { color: '#c62828' }]}>{error}</Text>
          </View>
        )}

        <View style={styles.section}>
          {defaultUserId == null && (
            <>
              <Pressable
                onPress={() => setShowCreateAccount((v) => !v)}
                style={({ pressed }) => [
                  styles.addButton,
                  {
                    backgroundColor: theme.accent,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <MaterialIcons name="person-add" size={24} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Create account</Text>
              </Pressable>
              {showCreateAccount && (
                <View
                  style={[
                    styles.addForm,
                    {
                      backgroundColor: theme.cardBackground,
                      borderColor: theme.border,
                    },
                  ]}>
                  <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                    First name
                  </Text>
                  <TextInput
                    style={[
                      styles.addFormInput,
                      {
                        backgroundColor: theme.background,
                        borderColor: theme.border,
                        color: theme.text,
                      },
                    ]}
                    placeholder="First name"
                    placeholderTextColor={theme.textSecondary}
                    value={createFirstName}
                    onChangeText={setCreateFirstName}
                    autoCapitalize="words"
                  />
                  <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                    Last name
                  </Text>
                  <TextInput
                    style={[
                      styles.addFormInput,
                      {
                        backgroundColor: theme.background,
                        borderColor: theme.border,
                        color: theme.text,
                      },
                    ]}
                    placeholder="Last name"
                    placeholderTextColor={theme.textSecondary}
                    value={createLastName}
                    onChangeText={setCreateLastName}
                    autoCapitalize="words"
                  />
                  <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                    Email
                  </Text>
                  <TextInput
                    style={[
                      styles.addFormInput,
                      {
                        backgroundColor: theme.background,
                        borderColor: theme.border,
                        color: theme.text,
                      },
                    ]}
                    placeholder="email@example.com"
                    placeholderTextColor={theme.textSecondary}
                    value={createEmail}
                    onChangeText={setCreateEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <View style={styles.addFormActions}>
                    <Pressable
                      onPress={() => {
                        setShowCreateAccount(false);
                        setCreateFirstName('');
                        setCreateLastName('');
                        setCreateEmail('');
                        setError(null);
                      }}
                      style={({ pressed }) => [
                        styles.addFormCancel,
                        {
                          borderColor: theme.border,
                          backgroundColor: theme.background,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}>
                      <Text style={[styles.addFormCancelText, { color: theme.text }]}>
                        Cancel
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={handleCreateUser}
                      disabled={savingUser}
                      style={({ pressed }) => [
                        styles.addFormSave,
                        {
                          backgroundColor: theme.accent,
                          opacity: savingUser ? 0.7 : pressed ? 0.9 : 1,
                        },
                      ]}>
                      <Text style={styles.addFormSaveText}>
                        {savingUser ? 'Saving...' : 'Create'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </>
          )}

          <Pressable
            onPress={() => setShowAddForm((v) => !v)}
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: theme.accent,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <MaterialIcons name="add" size={24} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add child</Text>
          </Pressable>

          {showAddForm && (
            <View
              style={[
                styles.addForm,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.border,
                },
              ]}>
              <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                Name
              </Text>
              <TextInput
                style={[
                  styles.addFormInput,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
                placeholder="Child's name"
                placeholderTextColor={theme.textSecondary}
                value={addName}
                onChangeText={setAddName}
                autoCapitalize="words"
              />
              <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                Date of birth
              </Text>
              <TextInput
                style={[
                  styles.addFormInput,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                value={addDob}
                onChangeText={setAddDob}
              />
              <Text style={[styles.addFormLabel, { color: theme.textSecondary }]}>
                Gender
              </Text>
              <Pressable
                onPress={() => setShowGenderDropdown(true)}
                style={[
                  styles.dropdownTrigger,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.dropdownTriggerText,
                    {
                      color: addGender ? theme.text : theme.textSecondary,
                    },
                  ]}>
                  {addGender ? addGender.charAt(0).toUpperCase() + addGender.slice(1) : 'Select gender'}
                </Text>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={24}
                  color={theme.textSecondary}
                />
              </Pressable>
              <Modal
                visible={showGenderDropdown}
                transparent
                animationType="fade">
                <View style={styles.dropdownOverlay}>
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => setShowGenderDropdown(false)}
                  />
                  <View
                    style={[
                      styles.dropdownMenu,
                      {
                        backgroundColor: theme.background,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Pressable
                      onPress={() => {
                        setAddGender('male');
                        setShowGenderDropdown(false);
                      }}
                      style={[
                        styles.dropdownOption,
                        {
                          backgroundColor: addGender === 'male' ? theme.cardBackground : 'transparent',
                        },
                      ]}>
                      <Text style={[styles.dropdownOptionText, { color: theme.text }]}>
                        Male
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setAddGender('female');
                        setShowGenderDropdown(false);
                      }}
                      style={[
                        styles.dropdownOption,
                        {
                          backgroundColor: addGender === 'female' ? theme.cardBackground : 'transparent',
                        },
                      ]}>
                      <Text style={[styles.dropdownOptionText, { color: theme.text }]}>
                        Female
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </Modal>
              <View style={styles.addFormActions}>
                <Pressable
                  onPress={() => {
                    setShowAddForm(false);
                    setAddName('');
                    setAddDob('');
                    setAddGender('');
                    setShowGenderDropdown(false);
                    setError(null);
                  }}
                  style={({ pressed }) => [
                    styles.addFormCancel,
                    {
                      borderColor: theme.border,
                      backgroundColor: theme.background,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}>
                  <Text style={[styles.addFormCancelText, { color: theme.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleAddBaby}
                  disabled={saving}
                  style={({ pressed }) => [
                    styles.addFormSave,
                    {
                      backgroundColor: theme.accent,
                      opacity: saving ? 0.7 : pressed ? 0.9 : 1,
                    },
                  ]}>
                  <Text style={styles.addFormSaveText}>
                    {saving ? 'Saving...' : 'Save'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {babies.length === 0 && !showAddForm ? (
            <View
              style={[
                styles.emptyCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.border,
                },
              ]}>
              <Text style={[styles.emptyText, { color: theme.text }]}>
                No children yet. Tap "Add child" to add one.
              </Text>
            </View>
          ) : (
            babies.map((baby) => (
              <BabyCard
                key={baby.id}
                baby={baby}
                onDelete={handleDeleteBaby}
              />
            ))
          )}
        </View>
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
  urlLabel: {
    fontSize: 12,
    marginTop: PinkGiraffeSpacing.md,
  },
  urlValue: {
    fontSize: 14,
    fontWeight: '600',
    marginVertical: PinkGiraffeSpacing.xs,
  },
  retryButton: {
    marginTop: PinkGiraffeSpacing.xl,
    paddingVertical: PinkGiraffeSpacing.sm,
    paddingHorizontal: PinkGiraffeSpacing.xl,
    borderRadius: PinkGiraffeBorderRadius.md,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  hint: {
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'center',
  },
  mobileHint: {
    marginTop: PinkGiraffeSpacing.md,
    maxWidth: 320,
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
  createAccountLink: {
    paddingHorizontal: PinkGiraffeSpacing.xl,
    paddingVertical: PinkGiraffeSpacing.sm,
  },
  createAccountLinkText: {
    fontSize: 15,
    fontWeight: '500',
  },
  emptyCard: {
    padding: PinkGiraffeSpacing.xl,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
  errorBanner: {
    marginHorizontal: PinkGiraffeSpacing.xl,
    marginTop: PinkGiraffeSpacing.sm,
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
  },
  errorBannerText: {
    fontSize: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: PinkGiraffeSpacing.sm,
    paddingVertical: PinkGiraffeSpacing.md,
    paddingHorizontal: PinkGiraffeSpacing.lg,
    borderRadius: PinkGiraffeBorderRadius.md,
    marginBottom: PinkGiraffeSpacing.md,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  addForm: {
    padding: PinkGiraffeSpacing.lg,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    marginBottom: PinkGiraffeSpacing.md,
  },
  addFormLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: PinkGiraffeSpacing.xs,
  },
  addFormInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: PinkGiraffeSpacing.md,
    paddingVertical: PinkGiraffeSpacing.sm,
    fontSize: 16,
    marginBottom: PinkGiraffeSpacing.md,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: PinkGiraffeSpacing.md,
    paddingVertical: PinkGiraffeSpacing.sm,
    marginBottom: PinkGiraffeSpacing.md,
  },
  dropdownTriggerText: {
    fontSize: 16,
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: PinkGiraffeSpacing.lg,
  },
  dropdownMenu: {
    width: '100%',
    maxWidth: 300,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dropdownOption: {
    paddingVertical: PinkGiraffeSpacing.md,
    paddingHorizontal: PinkGiraffeSpacing.lg,
  },
  dropdownOptionText: {
    fontSize: 16,
  },
  addFormActions: {
    flexDirection: 'row',
    gap: PinkGiraffeSpacing.md,
    marginTop: PinkGiraffeSpacing.sm,
  },
  addFormCancel: {
    flex: 1,
    paddingVertical: PinkGiraffeSpacing.sm,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  addFormCancelText: {
    fontSize: 16,
    fontWeight: '500',
  },
  addFormSave: {
    flex: 1,
    paddingVertical: PinkGiraffeSpacing.sm,
    borderRadius: PinkGiraffeBorderRadius.md,
    alignItems: 'center',
  },
  addFormSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
