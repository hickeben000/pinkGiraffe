/**
 * Configurable API base URL for backend requests.
 * Set EXPO_PUBLIC_API_URL in .env or .env.local to override.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  users: `${API_BASE_URL}/api/users`,
  babies: `${API_BASE_URL}/api/babies`,
  babyProgress: `${API_BASE_URL}/api/babies/progress`,
  milestones: {
    language: `${API_BASE_URL}/api/babies/milestones/language`,
    motor: `${API_BASE_URL}/api/babies/milestones/motor`,
    cognitive: `${API_BASE_URL}/api/babies/milestones/cognitive`,
    socialEmotional: `${API_BASE_URL}/api/babies/milestones/social-emotional`,
  },
} as const;
