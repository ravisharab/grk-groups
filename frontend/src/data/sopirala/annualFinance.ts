export interface AnnualFinance {
  panchayatReceived: number | null;
  villageAllocated: number | null;
  villageReleased: number | null;
  villageSpent: number | null;
}

export const financialYears = [
  '2026–27',
  '2025–26',
  '2024–25',
  '2023–24',
  '2022–23',
  '2021–22',
];

export const annualFinance: Record<string, AnnualFinance> =
  Object.fromEntries(
    financialYears.map(year => [
      year,
      {
        panchayatReceived: null,
        villageAllocated: null,
        villageReleased: null,
        villageSpent: null,
      },
    ])
  );

export function formatAmount(amount: number | null): string {
  return amount === null
    ? 'త్వరలో అందుబాటులో ఉంటాయి'
    : '₹ ' + amount.toLocaleString('en-IN');
}
