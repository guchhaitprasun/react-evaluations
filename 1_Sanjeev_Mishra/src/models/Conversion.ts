/**
 * Conversion Model
 * Represents a historical currency conversion record
 * Stored in SQLite database
 */
import {ConvertedCurrency} from '../models/Currency';

export interface Conversion {
  id?: number;              // Auto-increment primary key (optional for new records)
  sourceCurrencyCode: string; // Original currency code (e.g., 'INR')
  sourceAmount: number;       // Original amount
  timestamp: number;          // Unix timestamp (Date.now())
  conversions: string;        // JSON string of ConvertedCurrency[] - stores all converted amounts
}

/**
 * Conversion Display Data
 * Used for displaying conversion in UI
 */
export interface ConversionDisplayData extends Conversion {
  displayText: string;      // Formatted display text (e.g., "₹ 1000 → $ 11.97")
  dateFormatted: string;    // Formatted date (e.g., "Oct 30, 2025 at 2:30 PM")
}

/**
 * Helper function to create a new conversion record
 */
export const createConversion = (
  sourceCurrencyCode: string,
  sourceAmount: number,
  conversions: ConvertedCurrency[]
): Conversion => {
  return {
    sourceCurrencyCode,
    sourceAmount,
    timestamp: Date.now(),
    conversions: JSON.stringify(conversions),
  };
};

/**
 * Helper function to parse conversions from database
 */
export const parseConversion = (conversion: Conversion): ConvertedCurrency[] => {
  try {
    return JSON.parse(conversion.conversions);
  } catch (error) {
    console.error('Error parsing conversion:', error);
    return [];
  }
};