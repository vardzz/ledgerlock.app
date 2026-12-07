export const DETECTOR_CONFIG = {
  points: {
    largeAmountChange: 30,
    veryLargeAmountChange: 50,
    deletedTransaction: 40,
    repeatedEdits: 30,
    offHoursActivity: 20,
    unusuallyLargeEntry: 25,
    roundNumberInflation: 15,
    editedByDifferentUser: 10,
  },
  thresholds: {
    largeChangeRatio: 0.5, // > 50%
    veryLargeChangeRatio: 2.0, // > 200%
    repeatedEditsMinCount: 3,
    businessHourStartManila: 8, // 8:00 AM
    businessHourEndManila: 18, // 6:00 PM (exclusive: 18:00+ is off-hours)
    unusuallyLargeCentavos: 2_000_000, // ₱20,000.00
    roundInflationUnitCentavos: 100_000, // ₱1,000.00 multiples
    minFlagScore: 25,
    mediumRiskScore: 50,
    highRiskScore: 80,
  },
} as const;
