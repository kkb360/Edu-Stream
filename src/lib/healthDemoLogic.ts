import type { HealthDemoCategory, HealthDemoModule } from './healthDemoData';

export function filterHealthDemos(
  demos: HealthDemoModule[],
  category: HealthDemoCategory | 'all'
): HealthDemoModule[] {
  if (category === 'all') return demos;
  return demos.filter((demo) => demo.category === category);
}

export function evaluateDemoChoice(
  demo: HealthDemoModule,
  choiceId: string
): { valid: boolean; isRecommended: boolean; feedbackEn: string; feedbackZu: string } {
  const match = demo.choices.find((c) => c.id === choiceId);
  if (!match) {
    return {
      valid: false,
      isRecommended: false,
      feedbackEn: '',
      feedbackZu: '',
    };
  }
  return {
    valid: true,
    isRecommended: match.isRecommended,
    feedbackEn: match.feedback.en,
    feedbackZu: match.feedback.zu,
  };
}

export function markDemoCompleted(
  existingIds: string[],
  demoId: string
): string[] {
  if (existingIds.includes(demoId)) return existingIds;
  return [...existingIds, demoId];
}

export function getNextHealthDemo(
  demos: HealthDemoModule[],
  currentId: string
): HealthDemoModule | null {
  if (demos.length === 0) return null;
  const idx = demos.findIndex((d) => d.id === currentId);
  if (idx === -1) return demos[0];
  return demos[(idx + 1) % demos.length];
}

export const HEALTH_DEMO_PROGRESS_KEY = 'wachawi_health_demo_done_v1';

export function loadCompletedHealthDemos(): string[] {
  try {
    const raw = window.localStorage.getItem(HEALTH_DEMO_PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveCompletedHealthDemos(ids: string[]): void {
  try {
    window.localStorage.setItem(HEALTH_DEMO_PROGRESS_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}
