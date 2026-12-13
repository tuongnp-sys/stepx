/** Ước tính đi bộ trên mặt phẳng. Sải chân ≈ 41,4% chiều cao. MET 3,8 theo Compendium 2024 cho nhịp 4,8 km/h. Kcal là phần tăng thêm so với lúc nghỉ. */

const STRIDE_RATIO = 0.414;
const WALK_KMH = 4.8;
const WALK_MET = 3.8;

export function strideMeters(heightCm: number): number {
  return (heightCm * STRIDE_RATIO) / 100;
}

export function distanceKm(steps: number, heightCm: number): number {
  if (steps <= 0 || heightCm <= 0) return 0;
  return (steps * strideMeters(heightCm)) / 1000;
}

export function activeKcal(steps: number, heightCm: number, weightKg: number | null): number | null {
  if (!weightKg || weightKg <= 0) return null;
  const hours = distanceKm(steps, heightCm) / WALK_KMH;
  return Math.max(0, Math.round((WALK_MET - 1) * weightKg * hours));
}

export function paceKmh(steps: number, heightCm: number, elapsedMs: number): number | null {
  if (elapsedMs < 10_000 || steps <= 0) return null;
  const hours = elapsedMs / 3_600_000;
  const km = distanceKm(steps, heightCm);
  return km / hours;
}

export function formatKm(km: number): string {
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: km > 0 && km < 10 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(km);
}

export function formatInt(n: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(n));
}
