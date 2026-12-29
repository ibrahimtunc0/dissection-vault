import { TimecodeChip } from '../types/vault';

export function formatSecondsToTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function parseTimecodeToSeconds(tc: string): number | null {
  const trimmed = tc.trim();
  if (!trimmed) return null;

  // Format: HH:MM:SS or MM:SS or M
  const parts = trimmed.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    // Interpret MM:SS (or if first > 59 still minutes*60 + secs)
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 1) {
    // Single integer = minute mark (e.g., "22" -> 00:22:00)
    return parts[0] * 60;
  }
  return null;
}

/**
 * Parses scratchpad shorthand like:
 * - "22 kapı eşiği" -> [00:22:00] kapı eşiği
 * - "42:15 ayna yansıması" -> [00:42:15] ayna yansıması
 * - "1:08:30 tren sesi" -> [01:08:30] tren sesi
 */
export function parseScratchpadLine(input: string): TimecodeChip | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^(\d{1,3}(?::\d{1,2}){0,2})\s+(.+)$/);
  let seconds = 0;
  let note = trimmed;

  if (match) {
    const parsed = parseTimecodeToSeconds(match[1]);
    if (parsed !== null) {
      seconds = parsed;
      note = match[2].trim();
    }
  } else {
    const onlyTime = parseTimecodeToSeconds(trimmed);
    if (onlyTime !== null) {
      seconds = onlyTime;
      note = 'İşaretli plan';
    }
  }

  return {
    id: `tc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    formattedTimecode: formatSecondsToTimecode(seconds),
    rawSeconds: seconds,
    note,
  };
}

export function calculateSceneMetrics(
  startTime: string,
  endTime: string,
  cutCount: number
): { durationSeconds: number | null; avgShotLength: number | null } {
  const startSec = parseTimecodeToSeconds(startTime);
  const endSec = parseTimecodeToSeconds(endTime);
  if (startSec === null || endSec === null || endSec <= startSec) {
    return { durationSeconds: null, avgShotLength: null };
  }
  const durationSeconds = endSec - startSec;
  const shotCount = Math.max(1, (Number.isFinite(cutCount) ? Math.max(0, cutCount) : 0) + 1);
  const avgShotLength = durationSeconds / shotCount;
  return { durationSeconds, avgShotLength };
}
