/**
 * Conversion History ViewModel (Custom Hook)
 * Manages state and business logic for viewing conversion history
 */

import {useState, useEffect, useCallback} from 'react';
import {Conversion, parseConversion, ConversionDisplayData} from '../models/Conversion';
import {ConvertedCurrency, DEFAULT_CURRENCIES} from '../models/Currency';
import DatabaseService from '../services/DatabaseService';
import {useFocusEffect} from '@react-navigation/native';

export const useConversionHistory = () => {
  // STATE
  const [conversions, setConversions] = useState<ConversionDisplayData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false); // For pull-to-refresh

  /**
   * Load conversions when component mounts
   */
  useEffect(() => {
    loadConversions();
  }, []);

  /**
   * Reload conversions when screen comes into focus
   * This ensures history updates when user navigates back from converter screen
   */
  useFocusEffect(
    useCallback(() => {
      loadConversions();
    }, [])
  );

  /**
   * Load all conversions from database
   * Transforms raw data into display-friendly format
   */
  const loadConversions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const rawConversions = await DatabaseService.getAllConversions();
      
      // Transform conversions to display format
      const displayConversions: ConversionDisplayData[] = rawConversions.map(
        conversion => transformConversionToDisplay(conversion)
      );

      setConversions(displayConversions);
    } catch (err) {
      console.error('Error loading conversions:', err);
      setError('Failed to load conversion history');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Refresh conversions (pull-to-refresh)
   */
  const refreshConversions = async () => {
    setRefreshing(true);
    await loadConversions();
    setRefreshing(false);
  };

  /**
   * Transform raw conversion to display format
   * Adds formatted text for UI display
   */
  const transformConversionToDisplay = (
    conversion: Conversion
  ): ConversionDisplayData => {
    const convertedCurrencies = parseConversion(conversion);
    
    // Find source currency info
    const sourceCurrency = DEFAULT_CURRENCIES.find(
      c => c.code === conversion.sourceCurrencyCode
    );

    // Create display text: "₹ 1000 → $ 11.97, € 11.19, £ 9.46"
    let displayText = '';
    
    if (sourceCurrency) {
      displayText = `${sourceCurrency.symbol} ${conversion.sourceAmount.toFixed(2)}`;
    } else {
      displayText = `${conversion.sourceCurrencyCode} ${conversion.sourceAmount.toFixed(2)}`;
    }

    // Add first 3 conversions to display text
    if (convertedCurrencies.length > 0) {
      const topConversions = convertedCurrencies.slice(0, 3);
      const conversionsText = topConversions
        .map(cc => `${cc.currency.symbol} ${cc.convertedAmount.toFixed(2)}`)
        .join(', ');
      
      displayText += ` → ${conversionsText}`;
      
      if (convertedCurrencies.length > 3) {
        displayText += '...';
      }
    }

    // Format date
    const dateFormatted = formatDate(conversion.timestamp);

    return {
      ...conversion,
      displayText,
      dateFormatted,
    };
  };

  /**
   * Format timestamp to readable date
   * Example: "Oct 30, 2025 at 2:30 PM"
   */
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };

    return date.toLocaleString('en-US', options);
  };

  /**
   * Delete a specific conversion
   */
  const deleteConversion = async (id: number) => {
    try {
      await DatabaseService.deleteConversion(id);
      // Remove from state
      setConversions(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Error deleting conversion:', err);
      setError('Failed to delete conversion');
    }
  };

  /**
   * Clear all conversion history
   */
  const clearAllHistory = async () => {
    try {
      await DatabaseService.clearAllConversions();
      setConversions([]);
    } catch (err) {
      console.error('Error clearing history:', err);
      setError('Failed to clear history');
    }
  };

  /**
   * Get conversion data for prefilling
   * Used when user taps a history item
   */
  const getConversionData = (
    id: number
  ): {
    currencyCode: string;
    amount: number;
    conversions: ConvertedCurrency[];
  } | null => {
    const conversion = conversions.find(c => c.id === id);
    
    if (!conversion) {
      return null;
    }

    return {
      currencyCode: conversion.sourceCurrencyCode,
      amount: conversion.sourceAmount,
      conversions: parseConversion(conversion),
    };
  };

  // Return state and methods
  return {
    // State
    conversions,
    isLoading,
    error,
    refreshing,
    
    // Methods
    loadConversions,
    refreshConversions,
    deleteConversion,
    clearAllHistory,
    getConversionData,
  };
};

/**
 * Type definition for the hook return value
 */
export type ConversionHistoryViewModel = ReturnType<typeof useConversionHistory>;