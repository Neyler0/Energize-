// Science-based energy calculation engine
// Based on Borbély (1982) Two-Process Model + RHYTHMICA spec

export interface UserProfile {
  wakeTime: number; // hours (e.g. 7.0 = 7:00 AM)
  sleepTime: number; // hours (e.g. 23.0 = 11:00 PM)
  sleepNeed: number; // hours (e.g. 8.0)
  chronotype: 'early' | 'normal' | 'late';
  caffeineHalfLife: number; // hours (default 5.5)
}

export interface SleepEntry {
  date: string; // ISO date
  duration: number; // hours
  quality: number; // 0-1 (REM%, deep%, continuity composite)
  wakeTime: number; // hour of day
}

export interface CaffeineEntry {
  time: number; // hour of day (e.g. 7.5 = 7:30 AM)
  dose: number; // mg
}

export interface StressEvent {
  time: number; // hour of day
  intensity: number; // 0-1
}

export interface MealEntry {
  time: number; // hour of day
  glycemicIndex: 'low' | 'medium' | 'high';
  size: 'small' | 'medium' | 'large';
}

// Process C (circadian) - normalized sinusoidal drive
export function processC(hourOfDay: number, wakeTime: number, chronotype: string): number {
  const shift = chronotype === 'early' ? -1.5 : chronotype === 'late' ? 1.5 : 0;
  const peakHour = 10 + shift; // Peak alertness typically ~10 AM
  const troughHour = 3 + shift; // Trough typically ~3 AM

  // Dual sinusoidal model
  const phase = ((hourOfDay - peakHour) * 2 * Math.PI) / 24;
  const primary = Math.cos(phase);
  // Secondary harmonic (afternoon dip at ~3 PM)
  const dipPhase = ((hourOfDay - 15 - shift) * 2 * Math.PI) / 12;
  const secondary = -0.25 * Math.cos(dipPhase);

  return (primary + secondary + 1) / 2; // 0-1 range
}

// Process S (sleep homeostasis) - sleep debt
export function calcSleepDebt(sleepHistory: SleepEntry[], sleepNeed: number): number {
  let debt = 0;
  const now = new Date();

  sleepHistory.slice(-7).forEach((entry, idx) => {
    const daysAgo = 6 - idx;
    const decayFactor = Math.exp(-daysAgo * 0.35); // Recent nights matter more
    const qualityAdjusted = entry.duration * (0.7 + 0.3 * entry.quality);
    const nightDebt = Math.max(0, sleepNeed - qualityAdjusted);
    debt += nightDebt * decayFactor;
  });

  return Math.min(debt, 8); // Cap at 8h
}

// Caffeine concentration at a given hour (mg remaining)
export function caffeineAtTime(entries: CaffeineEntry[], atHour: number, halfLife: number): number {
  return entries.reduce((total, entry) => {
    const hoursElapsed = atHour >= entry.time
      ? atHour - entry.time
      : atHour + 24 - entry.time;

    if (hoursElapsed < 0 || hoursElapsed > 24) return total;

    const k = Math.LN2 / halfLife;
    // Absorption phase (rises over 45 min)
    let absorbed: number;
    if (hoursElapsed < 0.75) {
      absorbed = entry.dose * (hoursElapsed / 0.75);
    } else {
      absorbed = entry.dose * Math.exp(-k * (hoursElapsed - 0.75));
    }
    return total + Math.max(0, absorbed);
  }, 0);
}

// Glucose energy contribution from a meal
export function glucoseContribution(meal: MealEntry, atHour: number): number {
  const elapsed = (atHour - meal.time + 24) % 24 * 60; // minutes
  const peakTimes = { low: 90, medium: 60, high: 40 };
  const peakAmounts = { low: 8, medium: 14, high: 22 };
  const sigmas = { low: 50, medium: 35, high: 25 };

  const tPeak = peakTimes[meal.glycemicIndex];
  const sizeMult = meal.size === 'small' ? 0.6 : meal.size === 'large' ? 1.4 : 1.0;
  const gPeak = peakAmounts[meal.glycemicIndex] * sizeMult;
  const sigma = sigmas[meal.glycemicIndex];

  if (elapsed < 0 || elapsed > 360) return 0;

  // Gaussian curve
  const boost = gPeak * Math.exp(-Math.pow(elapsed - tPeak, 2) / (2 * sigma * sigma));

  // Crash for high-GI (reactive hypoglycemia at ~100-150min)
  let crash = 0;
  if (meal.glycemicIndex === 'high' && elapsed > 80 && elapsed < 200) {
    const crashSigma = 30;
    crash = gPeak * 0.5 * Math.exp(-Math.pow(elapsed - 120, 2) / (2 * crashSigma * crashSigma));
  }

  return boost - crash;
}

// Cortisol contribution from stress event
export function cortisolContribution(stress: StressEvent, atHour: number): number {
  const elapsed = (atHour - stress.time + 24) % 24;
  if (elapsed > 3) return 0;

  // Rise 0-30min, peak, then decay over 2h
  const elapsedMin = elapsed * 60;
  if (elapsedMin < 30) {
    return stress.intensity * 10 * (elapsedMin / 30);
  }
  return stress.intensity * 10 * Math.exp(-(elapsedMin - 30) / 60);
}

// Main energy readiness score at a given hour
export function energyReadiness(params: {
  hourOfDay: number;
  profile: UserProfile;
  sleepDebt: number;
  caffeineEntries: CaffeineEntry[];
  meals: MealEntry[];
  stressEvents: StressEvent[];
  hrv?: number; // ms
  hadMorningLight?: boolean;
}): number {
  const { hourOfDay, profile, sleepDebt, caffeineEntries, meals, stressEvents, hrv, hadMorningLight } = params;

  let score = 50;

  // 1. Circadian contribution (-30 to +30)
  const circadian = processC(hourOfDay, profile.wakeTime, profile.chronotype);
  score += (circadian - 0.5) * 60;

  // 2. Sleep debt (-40 to +40)
  const debtMap = [
    { max: 0.5, pts: 40 }, { max: 1, pts: 30 }, { max: 2, pts: 15 },
    { max: 3, pts: 0 }, { max: 4, pts: -15 }, { max: 6, pts: -30 }, { max: Infinity, pts: -40 }
  ];
  score += debtMap.find(d => sleepDebt <= d.max)!.pts;

  // 3. Caffeine (-20 to +20)
  const caffeine = caffeineAtTime(caffeineEntries, hourOfDay, profile.caffeineHalfLife);
  const isEvening = hourOfDay >= 20;
  if (caffeine > 0 && !isEvening) {
    score += Math.min(18, caffeine / 8);
  } else if (isEvening && caffeine > 30) {
    score -= Math.min(20, (caffeine - 30) / 5);
  }

  // 4. Glucose contribution (-15 to +15)
  const glucoseBoost = meals.reduce((sum, meal) => sum + glucoseContribution(meal, hourOfDay), 0);
  score += Math.max(-15, Math.min(15, glucoseBoost));

  // 5. Stress/cortisol (-15 to +15)
  const cortisolBoost = stressEvents.reduce((sum, s) => sum + cortisolContribution(s, hourOfDay), 0);
  const isNight = hourOfDay >= 21 || hourOfDay < 6;
  score += isNight ? -cortisolBoost : Math.min(15, cortisolBoost * 0.5);

  // 6. HRV (-10 to +10)
  if (hrv !== undefined) {
    if (hrv >= 70) score += 10;
    else if (hrv >= 50) score += 5;
    else if (hrv >= 30) score += 0;
    else score -= 10;
  }

  // 7. Morning light (+10)
  if (hadMorningLight) score += 8;

  return Math.max(0, Math.min(100, score));
}

// Generate 24h energy curve (hourly points, 0.5h resolution)
export function generate24hCurve(params: {
  profile: UserProfile;
  sleepDebt: number;
  caffeineEntries: CaffeineEntry[];
  meals: MealEntry[];
  stressEvents: StressEvent[];
  hrv?: number;
  hadMorningLight?: boolean;
  startHour?: number;
}): Array<{ hour: number; energy: number; label: string }> {
  const start = params.startHour ?? params.profile.wakeTime;
  const points = [];

  for (let i = 0; i <= 48; i++) {
    const hour = (start + i * 0.5) % 24;
    const energy = energyReadiness({ ...params, hourOfDay: hour });
    const h = Math.floor(hour);
    const m = (hour % 1) * 60;
    const ampm = h < 12 ? 'AM' : 'PM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const label = m === 0 ? `${h12}${ampm}` : '';
    points.push({ hour, energy, label });
  }

  return points;
}

export function getEnergyZone(score: number): { zone: string; color: string; description: string } {
  if (score >= 80) return { zone: 'Peak', color: '#7C6EFF', description: 'Énergie maximale' };
  if (score >= 65) return { zone: 'Élevée', color: '#4ECDC4', description: 'Très bonne forme' };
  if (score >= 50) return { zone: 'Normale', color: '#10B981', description: 'Bon niveau' };
  if (score >= 35) return { zone: 'Faible', color: '#F59E0B', description: 'Récupération conseillée' };
  return { zone: 'Critique', color: '#EF4444', description: 'Repos nécessaire' };
}

export function getCutoffTime(profile: UserProfile, entries: CaffeineEntry[]): number | null {
  const lastEntry = entries[entries.length - 1];
  if (!lastEntry) return null;
  // Find when caffeine drops to <10mg
  for (let h = 0; h < 24; h += 0.25) {
    const c = caffeineAtTime([lastEntry], lastEntry.time + h, profile.caffeineHalfLife);
    if (c < 10) return lastEntry.time + h;
  }
  return null;
}
