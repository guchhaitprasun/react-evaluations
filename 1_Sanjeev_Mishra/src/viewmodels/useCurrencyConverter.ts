/**
 * Currency Converter ViewModel (Custom Hook)
 * Manages state and business logic for currency conversion
 * 
 * This is equivalent to a ViewModel in iOS MVVM:
 * - Uses useState (like @Published properties)
 * - Returns functions (like methods)
 * - Handles business logic (conversion calculations)
 */

import {useState, useEffect, useCallback} from 'react';
import {Currency, ConvertedCurrency, DEFAULT_CURRENCIES} from '../models/Currency';
import {createConversion} from '../models/Conversion';
import DatabaseService from '../services/DatabaseService';

export const useCurrencyConverter = () => {
  // STATE - Similar to @Published properties in SwiftUI
  const [currencies, setCurrencies] = useState<Currency[]>(DEFAULT_CURRENCIES);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(DEFAULT_CURRENCIES[0]); // INR by default
  const [amount, setAmount] = useState<string>(''); // String to handle input properly
  const [convertedAmounts, setConvertedAmounts] = useState<ConvertedCurrency[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load currencies from database on component mount
   * Similar to onAppear in SwiftUI
   */
  useEffect(() => {
    loadCurrencies();
  }, []);

  /**
   * Load currencies from database or use defaults
   */
  const loadCurrencies = async () => {
    try {
      const dbCurrencies = await DatabaseService.getActiveCurrencies();
      
      if (dbCurrencies.length > 0) {
        setCurrencies(dbCurrencies);
      } else {
        // First time - insert default currencies
        await DatabaseService.upsertCurrencies(DEFAULT_CURRENCIES);
        setCurrencies(DEFAULT_CURRENCIES);
      }
    } catch (err) {
      console.error('Error loading currencies:', err);
      // Fallback to default currencies if DB fails
      setCurrencies(DEFAULT_CURRENCIES);
    }
  };

  /**
   * Convert currency amount to all other currencies
   * Business logic for conversion calculation
   */
  const convert = useCallback(async () => {
    // Validate input
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Convert source amount to INR (base currency)
      const amountInINR = numAmount * selectedCurrency.exchangeRateToINR;

      // Convert INR to all other currencies (excluding source currency)
      const results: ConvertedCurrency[] = currencies
        .filter(currency => currency.code !== selectedCurrency.code)
        .map(currency => ({
          currency,
          convertedAmount: amountInINR / currency.exchangeRateToINR,
        }));

      setConvertedAmounts(results);

      // Save conversion to database
      const conversion = createConversion(
        selectedCurrency.code,
        numAmount,
        results
      );
      
      await DatabaseService.insertConversion(conversion);

      console.log('Conversion saved successfully');
    } catch (err) {
      console.error('Conversion error:', err);
      setError('Failed to convert currency. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [amount, selectedCurrency, currencies]);

  /**
   * Change selected currency
   * @param currency - New currency to select
   */
  const changeCurrency = useCallback((currency: Currency) => {
    setSelectedCurrency(currency);
    // Clear converted amounts when currency changes
    setConvertedAmounts([]);
  }, []);

  /**
   * Update amount
   * Validates that input is numeric
   */
  const updateAmount = useCallback((text: string) => {
    // Allow empty string, numbers, and single decimal point
    if (text === '' || /^\d*\.?\d*$/.test(text)) {
      setAmount(text);
      setError(null);
    }
  }, []);

  /**
   * Clear all data
   */
  const clear = useCallback(() => {
    setAmount('');
    setConvertedAmounts([]);
    setError(null);
  }, []);

  /**
   * Prefill data from history
   * Used when user taps a history item
   */
  const prefillFromHistory = useCallback((
    currencyCode: string,
    sourceAmount: number,
    conversions: ConvertedCurrency[]
  ) => {
    // Find and set the currency
    const currency = currencies.find(c => c.code === currencyCode);
    if (currency) {
      setSelectedCurrency(currency);
    }
    
    // Set amount and converted results
    setAmount(sourceAmount.toString());
    setConvertedAmounts(conversions);
  }, [currencies]);

  /**
   * Add new currency (Bonus feature)
   */
  const addCurrency = useCallback(async (currency: Currency) => {
    try {
      await DatabaseService.upsertCurrencies([currency]);
      setCurrencies(prev => [...prev, currency]);
    } catch (err) {
      console.error('Error adding currency:', err);
      setError('Failed to add currency');
    }
  }, []);

  /**
   * Delete currency (Bonus feature)
   */
  const deleteCurrency = useCallback(async (currencyId: string) => {
    try {
      // Don't allow deleting all currencies - keep at least 2
      if (currencies.length <= 2) {
        setError('Cannot delete - minimum 2 currencies required');
        return;
      }

      await DatabaseService.deleteCurrency(currencyId);
      setCurrencies(prev => prev.filter(c => c.id !== currencyId));
      
      // If deleted currency was selected, switch to first available
      if (selectedCurrency.id === currencyId) {
        const firstCurrency = currencies.find(c => c.id !== currencyId);
        if (firstCurrency) {
          setSelectedCurrency(firstCurrency);
        }
      }
    } catch (err) {
      console.error('Error deleting currency:', err);
      setError('Failed to delete currency');
    }
  }, [currencies, selectedCurrency]);

  // Return all state and methods (like a ViewModel interface)
  return {
    // State
    currencies,
    selectedCurrency,
    amount,
    convertedAmounts,
    isLoading,
    error,
    
    // Methods
    convert,
    changeCurrency,
    updateAmount,
    clear,
    prefillFromHistory,
    addCurrency,
    deleteCurrency,
    loadCurrencies,
  };
};

/**
 * Type definition for the hook return value
 * Useful for TypeScript consumers
 */
export type CurrencyConverterViewModel = ReturnType<typeof useCurrencyConverter>;