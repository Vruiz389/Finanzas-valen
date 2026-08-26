/**
 * Utility functions for formatting numbers and currency with dots as thousands separators.
 */

/**
 * Formats a number or string as a string with dots as thousands separators.
 * Example: 1000000 -> "1.000.000"
 */
export const formatNumberWithDots = (value: number | string): string => {
  if (value === undefined || value === null || value === "") return "";
  
  // If it's a string, we might need to clean it first (remove existing dots)
  let numericValue: number;
  if (typeof value === "string") {
    // Remove all dots and then parse
    const cleanStr = value.replace(/\./g, "");
    numericValue = parseFloat(cleanStr);
  } else {
    numericValue = value;
  }

  if (isNaN(numericValue)) return "";

  // We use 'de-DE' or 'es-ES' which consistently use dots for thousands
  return numericValue.toLocaleString("de-DE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

/**
 * Parses a dot-formatted string back into a number.
 * Example: "1.000.000" -> 1000000
 */
export const parseFormattedNumber = (value: string): number => {
  if (!value) return 0;
  const cleanStr = value.replace(/\./g, "");
  const num = parseFloat(cleanStr);
  return isNaN(num) ? 0 : num;
};

/**
 * Formats a value as currency using the provided symbol.
 */
export const formatCurrency = (value: number, symbol: string, isDiscreet: boolean = false): string => {
  if (isDiscreet) return "••••";
  return `${symbol}${formatNumberWithDots(value)}`;
};
