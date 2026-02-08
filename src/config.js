export const DB_NAME = "habit_proto_db";
export const DB_VERSION = 1;

export const MOODS = [
  { key: "angry", label: "有情绪" },
  { key: "neutral", label: "平常" },
  { key: "happy", label: "开心" },
];

export function getTimePeriodLabel(date) {
  // 你要求：7-12 上午，12-18 下午，18-23 晚上，其余 深夜
  const h = date.getHours();
  if (h >= 7 && h < 12) return "上午";
  if (h >= 12 && h < 18) return "下午";
  if (h >= 18 && h < 23) return "晚上";
  return "深夜";
}
