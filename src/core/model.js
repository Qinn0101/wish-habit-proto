export function makeId() {
  // 简单够用：时间 + 随机
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Habit: { id, name, createdAt }
 * Checkin: { id, habitId, ts, mood, note }
 */
