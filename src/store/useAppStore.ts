import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile, SleepEntry, CaffeineEntry, StressEvent, MealEntry } from '../lib/energyEngine';

interface AppState {
  // Onboarding
  onboardingComplete: boolean;
  setOnboardingComplete: (v: boolean) => void;

  // Profile
  profile: UserProfile;
  updateProfile: (p: Partial<UserProfile>) => void;
  userName: string;
  setUserName: (n: string) => void;

  // Sleep
  sleepHistory: SleepEntry[];
  addSleepEntry: (e: SleepEntry) => void;
  lastSleepEntry: SleepEntry | null;

  // Caffeine
  caffeineToday: CaffeineEntry[];
  addCaffeineEntry: (e: CaffeineEntry) => void;
  clearCaffeineToday: () => void;

  // Meals
  mealsToday: MealEntry[];
  addMealEntry: (e: MealEntry) => void;
  clearMealsToday: () => void;

  // Stress
  stressToday: StressEvent[];
  addStressEvent: (e: StressEvent) => void;
  clearStressToday: () => void;

  // HRV
  hrvToday: number | undefined;
  setHrv: (v: number) => void;

  // Morning light
  hadMorningLight: boolean;
  setMorningLight: (v: boolean) => void;

  // Active tab
  activeTab: string;
  setActiveTab: (t: string) => void;

  // Exercise
  exerciseToday: { time: number; intensity: 'low' | 'moderate' | 'high'; duration: number } | null;
  setExercise: (e: { time: number; intensity: 'low' | 'moderate' | 'high'; duration: number } | null) => void;
}

const defaultProfile: UserProfile = {
  wakeTime: 7,
  sleepTime: 23,
  sleepNeed: 8,
  chronotype: 'normal',
  caffeineHalfLife: 5.5,
};

const mockSleepHistory: SleepEntry[] = [
  { date: '2026-04-23', duration: 6.5, quality: 0.65, wakeTime: 7 },
  { date: '2026-04-24', duration: 7.0, quality: 0.72, wakeTime: 7 },
  { date: '2026-04-25', duration: 5.5, quality: 0.55, wakeTime: 6.5 },
  { date: '2026-04-26', duration: 7.5, quality: 0.80, wakeTime: 7.5 },
  { date: '2026-04-27', duration: 6.0, quality: 0.60, wakeTime: 7 },
  { date: '2026-04-28', duration: 7.0, quality: 0.75, wakeTime: 7 },
  { date: '2026-04-29', duration: 6.5, quality: 0.68, wakeTime: 7 },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboardingComplete: false,
      setOnboardingComplete: (v) => set({ onboardingComplete: v }),

      profile: defaultProfile,
      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      userName: '',
      setUserName: (n) => set({ userName: n }),

      sleepHistory: mockSleepHistory,
      addSleepEntry: (e) => set((s) => ({
        sleepHistory: [...s.sleepHistory.slice(-29), e],
        lastSleepEntry: e,
      })),
      lastSleepEntry: mockSleepHistory[mockSleepHistory.length - 1],

      caffeineToday: [
        { time: 7.5, dose: 95 },
      ],
      addCaffeineEntry: (e) => set((s) => ({ caffeineToday: [...s.caffeineToday, e] })),
      clearCaffeineToday: () => set({ caffeineToday: [] }),

      mealsToday: [
        { time: 8, glycemicIndex: 'low', size: 'medium' },
        { time: 12.5, glycemicIndex: 'high', size: 'large' },
      ],
      addMealEntry: (e) => set((s) => ({ mealsToday: [...s.mealsToday, e] })),
      clearMealsToday: () => set({ mealsToday: [] }),

      stressToday: [],
      addStressEvent: (e) => set((s) => ({ stressToday: [...s.stressToday, e] })),
      clearStressToday: () => set({ stressToday: [] }),

      hrvToday: 52,
      setHrv: (v) => set({ hrvToday: v }),

      hadMorningLight: false,
      setMorningLight: (v) => set({ hadMorningLight: v }),

      activeTab: 'home',
      setActiveTab: (t) => set({ activeTab: t }),

      exerciseToday: null,
      setExercise: (e) => set({ exerciseToday: e }),
    }),
    {
      name: 'energize-store',
      partialize: (s) => ({
        onboardingComplete: s.onboardingComplete,
        profile: s.profile,
        userName: s.userName,
        sleepHistory: s.sleepHistory,
        caffeineToday: s.caffeineToday,
        mealsToday: s.mealsToday,
        stressToday: s.stressToday,
        hrvToday: s.hrvToday,
        hadMorningLight: s.hadMorningLight,
        exerciseToday: s.exerciseToday,
      }),
    }
  )
);
