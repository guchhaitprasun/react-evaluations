/**
 * Currency Model
 * Represents a currency with its code, symbol, name, and exchange rate
 */
export interface Currency {
  id: string;              // Unique identifier (UUID)
  code: string;            // Currency code (USD, EUR, INR)
  symbol: string;          // Currency symbol ($, €, ₹)
  name: string;            // Full name (US Dollar, Euro)
  exchangeRateToINR: number; // Exchange rate relative to INR (base currency)
  isActive: boolean;       // Whether currency is currently available for conversion
}

/**
 * Default currencies with exchange rates (as of assignment date)
 * INR is base currency (rate = 1)
 */
export const DEFAULT_CURRENCIES: Currency[] = [
  {
    id: '1',
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    exchangeRateToINR: 1.0,
    isActive: true,
  },
  {
    id: '2',
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    exchangeRateToINR: 83.50, // 1 USD = 83.50 INR
    isActive: true,
  },
  {
    id: '3',
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    exchangeRateToINR: 89.37, // 1 EUR = 89.37 INR
    isActive: true,
  },
  {
    id: '4',
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    exchangeRateToINR: 105.73, // 1 GBP = 105.73 INR
    isActive: true,
  },
  {
    id: '5',
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    exchangeRateToINR: 55.61, // 1 AUD = 55.61 INR
    isActive: true,
  },
  {
    id: '6',
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    exchangeRateToINR: 61.00, // 1 CAD = 61.00 INR
    isActive: true,
  },
];

/**
 * Converted Currency Result
 * Represents the result of a currency conversion
 */
export interface ConvertedCurrency {
  currency: Currency;
  convertedAmount: number;
}