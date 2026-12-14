/** epoch millis → "방금 · 5분 · 3시간 · 2일 · 3주" 같은 상대 시각 */
export function relativeTime(epochMillis: number, now: number = Date.now()): string {
  const diff = Math.max(now - epochMillis, 0);
  const min = Math.floor(diff / 60_000);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);

  if (min < 1) return '방금';
  if (min < 60) return `${min}분`;
  if (hour < 24) return `${hour}시간`;
  if (day < 7) return `${day}일`;
  return `${Math.floor(day / 7)}주`;
}

/** 대화방 말풍선 옆 시각 — "오후 3:24" */
export function clockTime(epochMillis: number): string {
  return new Date(epochMillis).toLocaleTimeString('ko-KR', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * 공지·문의처럼 **언제 올라왔는지가 기록인** 항목의 날짜 — "2026. 12. 8."
 *
 * 상대 시각(`3주`)으로 적으면 목록을 훑을 때 순서는 보여도
 * 그게 언제 일인지는 알 수 없다. 피드와 달리 여기서는 날짜 자체가 정보다.
 */
export function dateLabel(epochMillis: number): string {
  return new Date(epochMillis).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
