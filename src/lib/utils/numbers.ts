export function formatNumber(num: number): string {
  if (num < 1000) return Math.floor(num).toString();

  const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi"];
  let suffixIndex = 0;
  let value = num;

  while (value >= 1000 && suffixIndex < suffixes.length - 1) {
    value /= 1000;
    suffixIndex++;
  }

  return (
    value.toFixed(value >= 100 ? 0 : 1).replace(/\.0$/, "") +
    suffixes[suffixIndex]
  );
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const splitSeconds = seconds % 60;
  if (minutes < 60) return `${minutes}m ${splitSeconds}s`;
  const hours = Math.floor(minutes / 60);
  const splitMinutes = minutes % 60;
  return `${hours}h ${splitMinutes}m`;
}
