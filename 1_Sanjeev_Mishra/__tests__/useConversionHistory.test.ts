/**
 * Unit Tests for Conversion History ViewModel
 */

import {renderHook, act} from '@testing-library/react-hooks';
import {useConversionHistory} from '../src/viewmodels/useConversionHistory';
import DatabaseService from '../src/services/DatabaseService';
import {Conversion} from '../src/models/Conversion';

// Mock useFocusEffect
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn((callback) => callback()),
}));

describe('useConversionHistory', () => {
  const mockConversions: Conversion[] = [
    {
      id: 1,
      sourceCurrencyCode: 'INR',
      sourceAmount: 1000,
      timestamp: Date.now(),
      conversions: JSON.stringify([
        {
          currency: {
            id: '2',
            code: 'USD',
            symbol: '$',
            name: 'US Dollar',
            exchangeRateToINR: 83.50,
            isActive: true,
          },
          convertedAmount: 11.976,
        },
      ]),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (DatabaseService.getAllConversions as jest.Mock).mockResolvedValue(mockConversions);
  });

  /**
   * TEST 7: Load Conversions
   * Tests loading conversion history from database
   */
  it('should load conversions from database', async () => {
    const {result, waitForNextUpdate} = renderHook(() => useConversionHistory());

    await waitForNextUpdate();

    expect(result.current.conversions.length).toBe(1);
    expect(result.current.conversions[0].sourceCurrencyCode).toBe('INR');
    expect(result.current.isLoading).toBe(false);
  });

  /**
   * TEST 8: Delete Conversion
   * Tests deleting a single conversion
   */
  it('should delete a conversion', async () => {
    (DatabaseService.deleteConversion as jest.Mock).mockResolvedValue(undefined);

    const {result, waitForNextUpdate} = renderHook(() => useConversionHistory());

    await waitForNextUpdate();

    const initialLength = result.current.conversions.length;

    await act(async () => {
      await result.current.deleteConversion(1);
    });

    expect(DatabaseService.deleteConversion).toHaveBeenCalledWith(1);
    expect(result.current.conversions.length).toBe(initialLength - 1);
  });

  /**
   * TEST 9: Clear All History
   * Tests clearing all conversion history
   */
  it('should clear all conversions', async () => {
    (DatabaseService.clearAllConversions as jest.Mock).mockResolvedValue(undefined);

    const {result, waitForNextUpdate} = renderHook(() => useConversionHistory());

    await waitForNextUpdate();

    await act(async () => {
      await result.current.clearAllHistory();
    });

    expect(DatabaseService.clearAllConversions).toHaveBeenCalled();
    expect(result.current.conversions).toEqual([]);
  });
});