/**
 * Unit Tests for Currency Converter ViewModel
 * Tests business logic and state management
 */

import {renderHook, act} from '@testing-library/react-hooks';
import {useCurrencyConverter} from '../src/viewmodels/useCurrencyConverter';
import DatabaseService from '../src/services/DatabaseService';

// Mock DatabaseService
jest.mock('../src/services/DatabaseService', () => ({
  initDatabase: jest.fn(),
  insertConversion: jest.fn(),
  getActiveCurrencies: jest.fn(),
  upsertCurrencies: jest.fn(),
}));

describe('useCurrencyConverter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * TEST 1: Initial State
   * Verifies that hook initializes with correct default values
   */
  it('should initialize with default state', () => {
    const {result} = renderHook(() => useCurrencyConverter());

    expect(result.current.amount).toBe('');
    expect(result.current.convertedAmounts).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.currencies.length).toBeGreaterThanOrEqual(5); // At least 5 currencies
    expect(result.current.selectedCurrency.code).toBe('INR'); // Default currency
  });

  /**
   * TEST 2: Amount Input Validation
   * Tests that updateAmount only accepts valid numeric input
   */
  it('should update amount with valid numeric input', () => {
    const {result} = renderHook(() => useCurrencyConverter());

    // Valid inputs
    act(() => {
      result.current.updateAmount('100');
    });
    expect(result.current.amount).toBe('100');

    act(() => {
      result.current.updateAmount('100.50');
    });
    expect(result.current.amount).toBe('100.50');

    // Invalid inputs should be rejected
    const currentAmount = result.current.amount;
    act(() => {
      result.current.updateAmount('abc');
    });
    expect(result.current.amount).toBe(currentAmount); // Should not change

    act(() => {
      result.current.updateAmount('100.50.75'); // Multiple decimals
    });
    expect(result.current.amount).toBe(currentAmount);
  });

  /**
   * TEST 3: Currency Conversion Logic
   * Tests the core conversion functionality
   */
  it('should convert currency correctly', async () => {
    (DatabaseService.insertConversion as jest.Mock).mockResolvedValue({
      id: 1,
    });

    const {result} = renderHook(() => useCurrencyConverter());

    // Set amount
    act(() => {
      result.current.updateAmount('1000');
    });

    // Perform conversion
    await act(async () => {
      await result.current.convert();
    });

    // Verify conversion results
    expect(result.current.convertedAmounts.length).toBeGreaterThan(0);
    expect(DatabaseService.insertConversion).toHaveBeenCalled();

    // Check specific conversion (1000 INR to USD)
    const usdConversion = result.current.convertedAmounts.find(
      c => c.currency.code === 'USD'
    );
    expect(usdConversion).toBeDefined();
    expect(usdConversion?.convertedAmount).toBeCloseTo(11.976, 1); // 1000 / 83.50
  });

  /**
   * TEST 4: Error Handling
   * Tests that errors are handled gracefully
   */
  it('should show error for invalid amount', async () => {
    const {result} = renderHook(() => useCurrencyConverter());

    // Try to convert without amount
    await act(async () => {
      await result.current.convert();
    });

    expect(result.current.error).toBe('Please enter a valid amount');
    expect(result.current.convertedAmounts.length).toBe(0);
  });

  /**
   * TEST 5: Currency Selection
   * Tests changing selected currency
   */
  it('should change selected currency', () => {
    const {result} = renderHook(() => useCurrencyConverter());

    const usdCurrency = result.current.currencies.find(c => c.code === 'USD');
    
    act(() => {
      if (usdCurrency) {
        result.current.changeCurrency(usdCurrency);
      }
    });

    expect(result.current.selectedCurrency.code).toBe('USD');
    expect(result.current.convertedAmounts).toEqual([]); // Should clear results
  });

  /**
   * TEST 6: Clear Functionality
   * Tests that clear resets state
   */
  it('should clear all data', async () => {
    const {result} = renderHook(() => useCurrencyConverter());

    // Set some data
    act(() => {
      result.current.updateAmount('100');
    });

    // Clear
    act(() => {
      result.current.clear();
    });

    expect(result.current.amount).toBe('');
    expect(result.current.convertedAmounts).toEqual([]);
    expect(result.current.error).toBe(null);
  });
});