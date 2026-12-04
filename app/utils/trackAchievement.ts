import { apiClient } from '@/app/lib/api-client';

export type AchievementEvent =
  | 'quiz_created'
  | 'game_joined'
  | 'daily_claimed'
  | 'material_read'
  | 'visit';

export async function trackAchievement(event: AchievementEvent, refId?: string) {
  try {
    await apiClient.trackAchievementEvent(event, refId);
  } catch {
    // Abaikan error jaringan agar tidak mengganggu alur utama pengguna
  }
}