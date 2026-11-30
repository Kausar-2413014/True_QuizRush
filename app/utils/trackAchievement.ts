export type AchievementEvent =
  | 'quiz_created'
  | 'game_joined'
  | 'daily_claimed'
  | 'material_read'
  | 'visit';

export async function trackAchievement(event: AchievementEvent, refId?: string) {
  try {
    await fetch('/api/achievements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'track',
        event,
        refId,
      }),
    });
  } catch {
    // Abaikan error jaringan agar tidak mengganggu alur utama pengguna
  }
}