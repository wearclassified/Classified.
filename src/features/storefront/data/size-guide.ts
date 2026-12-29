export type SizeUnit = "in" | "cm";
export type MeasureMode = "garment" | "body";
export type ApparelGuideTab = "tees" | "hoodies" | "cargo";

export const APPAREL_GUIDE_TABS: { id: ApparelGuideTab; label: string }[] = [
  { id: "tees", label: "Oversized Tees" },
  { id: "hoodies", label: "Hoodies" },
  { id: "cargo", label: "Pants" },
];

export const TEE_GARMENT_ROWS = [
  { size: "S (Small)", values: [22, 28.5, 21, 9.5] },
  { size: "M (Medium)", values: [23.5, 29.5, 22, 10] },
  { size: "L (Large)", values: [25, 30.5, 23, 10.5] },
  { size: "XL (Extra Large)", values: [26.5, 31.5, 24, 11] },
];

export const HOODIE_GARMENT_ROWS = [
  { size: "S (Small)", values: [24, 27.5, 22.5, 24.5] },
  { size: "M (Medium)", values: [25.5, 28.5, 23.5, 25] },
  { size: "L (Large)", values: [27, 29.5, 24.5, 25.5] },
  { size: "XL (Extra Large)", values: [28.5, 30.5, 25.5, 26] },
];

export const CARGO_GARMENT_ROWS = [
  { size: "S (28–30)", waist: [28, 32] as const, rest: [30, 13.5, 9.5] },
  { size: "M (31–33)", waist: [30, 34] as const, rest: [31, 14, 10] },
  { size: "L (34–36)", waist: [33, 37] as const, rest: [31.5, 14.5, 10.5] },
  { size: "XL (36–38)", waist: [35, 40] as const, rest: [32, 15, 11] },
];

export const TOP_BODY_ROWS = [
  { size: "S (Small)", chest: [36, 38] as const, waist: [28, 30] as const },
  { size: "M (Medium)", chest: [38, 40] as const, waist: [31, 33] as const },
  { size: "L (Large)", chest: [41, 43] as const, waist: [34, 36] as const },
  { size: "XL (Extra Large)", chest: [44, 46] as const, waist: [37, 39] as const },
];

export const CARGO_BODY_ROWS = [
  { size: "S (28–30)", waist: [28, 30] as const, hip: [35, 37] as const },
  { size: "M (31–33)", waist: [31, 33] as const, hip: [38, 40] as const },
  { size: "L (34–36)", waist: [34, 36] as const, hip: [41, 43] as const },
  { size: "XL (36–38)", waist: [36, 38] as const, hip: [43, 46] as const },
];

export function formatSizeMeasure(val: number, unit: SizeUnit): string {
  return `${unit === "cm" ? Math.round(val * 2.54) : val} ${unit}`;
}

export function formatSizeRange([min, max]: readonly [number, number], unit: SizeUnit): string {
  return `${unit === "cm" ? Math.round(min * 2.54) : min}–${unit === "cm" ? Math.round(max * 2.54) : max} ${unit}`;
}
