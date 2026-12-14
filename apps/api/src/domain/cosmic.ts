/** Same anchors as docs/matching/cosmic-match-score.md. */
const ANCHORS: Array<[number, number]> = [
  [0, 35],
  [18, 60],
  [25, 78],
  [32, 92],
  [36, 99],
];

export function cosmicPercent(total: number): number {
  if (total <= 0) return 35;
  if (total >= 36) return 99;
  for (let index = 1; index < ANCHORS.length; index += 1) {
    const [leftG, leftC] = ANCHORS[index - 1];
    const [rightG, rightC] = ANCHORS[index];
    if (total <= rightG) {
      const span = (total - leftG) / (rightG - leftG);
      return Math.round(leftC + span * (rightC - leftC));
    }
  }
  return 99;
}

export function isManglik(status: string | null | undefined): boolean {
  return status === "partial" || status === "full";
}
