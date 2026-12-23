export function formatWeight(weight: number | null | undefined): string {
  if (weight === null || weight === undefined) {
    return "—";
  }
  return String(weight);
}
