import { calculateGrades, type GradesData } from '@/modules/fetchGrades';

// grade_distribution order: A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D-, F, W
function distribution(counts: { [index: number]: number }): number[] {
  const result = new Array(14).fill(0);
  for (const [index, count] of Object.entries(counts)) {
    result[Number(index)] = count;
  }
  return result;
}

function gradesFrom(grade_distribution: number[]): GradesData {
  return [{ _id: '24F', data: [{ type: '0', grade_distribution }] }];
}

describe('calculateGrades mean_gpa', () => {
  it('averages the GPA of every letter grade', () => {
    // 2 A (4.0) + 1 B (3.0) + 1 C (2.0) -> 13 / 4 = 3.25
    const result = calculateGrades(
      gradesFrom(distribution({ 1: 2, 4: 1, 7: 1 })),
    );
    expect(result.mean_gpa).toBeCloseTo(3.25);
  });

  it('tells apart results that share the same median', () => {
    // Both have a median of A- (3.67): 3 A- vs 2 A- and 1 F
    const higher = calculateGrades(gradesFrom(distribution({ 2: 3 })));
    const lower = calculateGrades(gradesFrom(distribution({ 2: 2, 12: 1 })));
    expect(higher.gpa).toBe(lower.gpa);
    expect(higher.mean_gpa).toBeGreaterThan(lower.mean_gpa);
  });

  it('ignores withdrawals (W) when computing the mean', () => {
    const result = calculateGrades(gradesFrom(distribution({ 1: 1, 13: 5 })));
    expect(result.mean_gpa).toBe(4);
    expect(result.total).toBe(6);
  });

  it('returns -1 when there are no letter grades', () => {
    const result = calculateGrades(gradesFrom(distribution({ 13: 3 })));
    expect(result.mean_gpa).toBe(-1);
  });
});
