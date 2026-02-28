import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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

type Question = {
  id: string;
  text: string;
  age_min_months: number | null;
  age_max_months: number | null;
  order: number;
  active: boolean;
};

type Assessment = {
  baby: string;
  stage_months: number;
  stage_label: string;
  computed_at: string;
};

type QuestionnaireResponse = {
  current_stage_months: number | null;
  current_stage_label: string | null;
  current_questions: Question[];
  previous_not_yet_by_stage: Array<{
    stage_months: number;
    stage_label: string;
    questions: Question[];
  }>;
};

export default function BabyProgressScreen() {
  const theme = usePinkGiraffeTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPadding = insets.top + PinkGiraffeSpacing.md * 2;

   const [babies, setBabies] = useState<Baby[]>([]);
   const [selectedBabyId, setSelectedBabyId] = useState<string | null>(null);
   const [questionnaire, setQuestionnaire] =
     useState<QuestionnaireResponse | null>(null);
   const [answers, setAnswers] = useState<
     Record<string, 'yes' | 'not_yet' | 'not_sure' | undefined>
   >({});
   const [assessment, setAssessment] = useState<Assessment | null>(null);
   const [loading, setLoading] = useState(false);
   const [submitting, setSubmitting] = useState(false);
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
       setError(
         e instanceof Error ? e.message : 'Unable to load babies right now.'
       );
     } finally {
       setLoading(false);
     }
   }, []);

   useFocusEffect(
     useCallback(() => {
       fetchBabies();
     }, [fetchBabies])
   );

   const fetchQuestionsAndAssessment = useCallback(async () => {
     if (!selectedBabyId) return;
     try {
       setLoading(true);
       setError(null);

       const [questionnaireRes, assessmentRes] = await Promise.all([
         fetch(
           `${API_ENDPOINTS.assessments.questionnaire}?baby=${encodeURIComponent(
             selectedBabyId
           )}`
         ),
         fetch(API_ENDPOINTS.assessments.assessmentForBaby(selectedBabyId)),
       ]);

       if (!questionnaireRes.ok) {
         throw new Error(
           `Failed to load questionnaire (${questionnaireRes.status})`
         );
       }
       const questionnaireData =
         (await questionnaireRes.json()) as QuestionnaireResponse;
       setQuestionnaire(questionnaireData);

       // Reset answers for this baby, then pre-fill previous "Not yet" questions
       const initialAnswers: Record<
         string,
         'yes' | 'not_yet' | 'not_sure' | undefined
       > = {};
       questionnaireData.previous_not_yet_by_stage.forEach((group) => {
         group.questions.forEach((q) => {
           initialAnswers[q.id] = 'not_yet';
         });
       });
       setAnswers(initialAnswers);

       if (assessmentRes.ok) {
         const assessmentData = (await assessmentRes.json()) as Assessment;
         setAssessment(assessmentData);
       } else {
         setAssessment(null);
       }
     } catch (e) {
       setError(
         e instanceof Error
           ? e.message
           : 'Unable to load questions right now.'
       );
     } finally {
       setLoading(false);
     }
   }, [selectedBabyId]);

   useEffect(() => {
     fetchQuestionsAndAssessment();
   }, [fetchQuestionsAndAssessment]);

   const handleAnswerChange = (
     questionId: string,
     value: 'yes' | 'not_yet' | 'not_sure'
   ) => {
     setAnswers((prev) => ({ ...prev, [questionId]: value }));
   };

   const handleSubmitAnswers = async () => {
     if (!selectedBabyId) return;

     const entries = Object.entries(answers).filter(
       ([, value]) => value !== undefined
     );

     if (entries.length === 0) {
       setError('Please answer at least one question before submitting.');
       return;
     }

     const payload = {
       baby: selectedBabyId,
       answers: entries.map(([questionId, value]) => ({
         question: questionId,
         // Treat "Yes" as true; everything else as false for now.
         value: value === 'yes',
       })),
     };

     try {
       setSubmitting(true);
       setError(null);

       const res = await fetch(API_ENDPOINTS.assessments.submit, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
         },
         body: JSON.stringify(payload),
       });

       if (!res.ok) {
         throw new Error(`Submit failed with status ${res.status}`);
       }

       const data = (await res.json()) as Assessment;
       setAssessment(data);
       // Refetch questions so the next stage's questions appear immediately.
       await fetchQuestionsAndAssessment();
     } catch (e) {
       setError(
         e instanceof Error
           ? e.message
           : 'Something went wrong while saving answers.'
       );
     } finally {
       setSubmitting(false);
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
            Baby progress
          </Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>
            Answer milestone questions to estimate your baby&apos;s current
            developmental stage.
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

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={theme.accent} />
            <Text style={[styles.loadingText, { color: theme.text }]}>
              Loading questions...
            </Text>
          </View>
        )}

        {error && (
          <View style={styles.errorBox}>
            <Text style={[styles.errorText, { color: theme.text }]}>
              {error}
            </Text>
          </View>
        )}

        {!loading && questionnaire && (questionnaire.current_questions.length > 0 || questionnaire.previous_not_yet_by_stage.length > 0) && (
          <View style={styles.section}>
            {assessment && (
              <View
                style={[
                  styles.assessmentBox,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.border,
                  },
                ]}>
                <Text style={[styles.assessmentLabel, { color: theme.text }]}>
                  Current estimated stage
                </Text>
                <Text
                  style={[
                    styles.assessmentValue,
                    { color: theme.accent },
                  ]}>{`${assessment.stage_label}`}</Text>
              </View>
            )}

            {questionnaire.current_questions.length > 0 && (
              <>
                {questionnaire.current_stage_label && (
                  <Text
                    style={[
                      styles.sectionHeader,
                      { color: theme.textSecondary },
                    ]}>
                    {questionnaire.current_stage_label}
                  </Text>
                )}
                {questionnaire.current_questions.map((q) => (
                  <View
                    key={q.id}
                    style={[
                      styles.questionCard,
                      {
                        backgroundColor: theme.cardBackground,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Text style={[styles.questionText, { color: theme.text }]}>
                      {q.text}
                    </Text>
                    <View style={styles.answerRow}>
                      {(['yes', 'not_yet', 'not_sure'] as const).map(
                        (value) => {
                          const isSelected = answers[q.id] === value;
                          const label =
                            value === 'yes'
                              ? 'Yes'
                              : value === 'not_yet'
                                ? 'Not yet'
                                : 'Not sure';
                          return (
                            <TouchableOpacity
                              key={value}
                              style={[
                                styles.answerChip,
                                {
                                  backgroundColor: isSelected
                                    ? theme.accent
                                    : 'transparent',
                                  borderColor: theme.border,
                                },
                              ]}
                              onPress={() => handleAnswerChange(q.id, value)}>
                              <Text
                                style={[
                                  styles.answerChipText,
                                  {
                                    color: isSelected
                                      ? '#FFFFFF'
                                      : theme.text,
                                  },
                                ]}>
                                {label}
                              </Text>
                            </TouchableOpacity>
                          );
                        }
                      )}
                    </View>
                  </View>
                ))}
              </>
            )}

            {questionnaire.previous_not_yet_by_stage.map((group) => (
              <View key={group.stage_months} style={styles.previousSection}>
                <Text
                  style={[
                    styles.sectionHeader,
                    { color: theme.textSecondary },
                  ]}>
                  From {group.stage_label}
                </Text>
                {group.questions.map((q) => (
                  <View
                    key={q.id}
                    style={[
                      styles.questionCard,
                      {
                        backgroundColor: theme.cardBackground,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Text style={[styles.questionText, { color: theme.text }]}>
                      {q.text}
                    </Text>
                    <View style={styles.answerRow}>
                      {(['yes', 'not_yet', 'not_sure'] as const).map(
                        (value) => {
                          const isSelected = answers[q.id] === value;
                          const label =
                            value === 'yes'
                              ? 'Yes'
                              : value === 'not_yet'
                                ? 'Not yet'
                                : 'Not sure';
                          return (
                            <TouchableOpacity
                              key={value}
                              style={[
                                styles.answerChip,
                                {
                                  backgroundColor: isSelected
                                    ? theme.accent
                                    : 'transparent',
                                  borderColor: theme.border,
                                },
                              ]}
                              onPress={() => handleAnswerChange(q.id, value)}>
                              <Text
                                style={[
                                  styles.answerChipText,
                                  {
                                    color: isSelected
                                      ? '#FFFFFF'
                                      : theme.text,
                                  },
                                ]}>
                                {label}
                              </Text>
                            </TouchableOpacity>
                          );
                        }
                      )}
                    </View>
                  </View>
                ))}
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.submitButton,
                {
                  backgroundColor: theme.accent,
                  opacity: submitting ? 0.7 : 1,
                },
              ]}
              disabled={submitting}
              onPress={handleSubmitAnswers}>
              <Text style={styles.submitButtonText}>
                {submitting ? 'Saving...' : 'Save answers & update stage'}
              </Text>
            </TouchableOpacity>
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
  label: {
    fontSize: 14,
    marginBottom: PinkGiraffeSpacing.sm,
    fontWeight: '600',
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PinkGiraffeSpacing.sm,
    marginBottom: PinkGiraffeSpacing.md,
  },
  loadingText: {
    fontSize: 14,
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
  assessmentBox: {
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    marginBottom: PinkGiraffeSpacing.lg,
  },
  assessmentLabel: {
    fontSize: 14,
    marginBottom: PinkGiraffeSpacing.xs,
  },
  assessmentValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: PinkGiraffeSpacing.sm,
    marginTop: PinkGiraffeSpacing.md,
  },
  previousSection: {
    marginTop: PinkGiraffeSpacing.lg,
  },
  questionCard: {
    padding: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.md,
    borderWidth: 1,
    marginBottom: PinkGiraffeSpacing.md,
  },
  questionText: {
    fontSize: 16,
    marginBottom: PinkGiraffeSpacing.sm,
  },
  answerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PinkGiraffeSpacing.sm,
  },
  answerChip: {
    paddingVertical: PinkGiraffeSpacing.xs,
    paddingHorizontal: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    borderWidth: 1,
  },
  answerChipText: {
    fontSize: 14,
  },
  submitButton: {
    marginTop: PinkGiraffeSpacing.lg,
    paddingVertical: PinkGiraffeSpacing.md,
    borderRadius: PinkGiraffeBorderRadius.sm,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
