/**
 * Currency Converter Screen (View)
 * Main screen for converting currencies
 * Uses MVVM pattern - UI only, business logic in ViewModel
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useCurrencyConverter} from '../../viewmodels/useCurrencyConverter';
import {Currency} from '../../models/Currency';

// Props type - for navigation
type CurrencyConverterScreenProps = {
  route?: {
    params?: {
      prefillData?: {
        currencyCode: string;
        amount: number;
        conversions: any[];
      };
    };
  };
};

const CurrencyConverterScreen: React.FC<CurrencyConverterScreenProps> = ({route}) => {
  // Use ViewModel hook - similar to @StateObject in SwiftUI
  const viewModel = useCurrencyConverter();

  // Handle prefill from history
  React.useEffect(() => {
    if (route?.params?.prefillData) {
      const {currencyCode, amount, conversions} = route.params.prefillData;
      viewModel.prefillFromHistory(currencyCode, amount, conversions);
    }
  }, [route?.params]);

  /**
   * Render currency picker
   * Shows all available currencies
   */
  const renderCurrencyPicker = () => (
    <View style={styles.pickerContainer}>
      <Text style={styles.label}>Select Currency</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {viewModel.currencies.map((currency) => (
          <TouchableOpacity
            key={currency.id}
            style={[
              styles.currencyChip,
              currency.code === viewModel.selectedCurrency.code &&
                styles.currencyChipSelected,
            ]}
            onPress={() => viewModel.changeCurrency(currency)}>
            <Text
              style={[
                styles.currencyChipText,
                currency.code === viewModel.selectedCurrency.code &&
                  styles.currencyChipTextSelected,
              ]}>
              {currency.symbol} {currency.code}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  /**
   * Render amount input field
   */
  const renderAmountInput = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>Amount</Text>
      <View style={styles.inputWrapper}>
        <Text style={styles.currencySymbol}>
          {viewModel.selectedCurrency.symbol}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#999"
          keyboardType="decimal-pad"
          value={viewModel.amount}
          onChangeText={viewModel.updateAmount}
          maxLength={10}
        />
      </View>
    </View>
  );

  /**
   * Render convert button
   */
  const renderConvertButton = () => (
    <TouchableOpacity
      style={[
        styles.convertButton,
        (!viewModel.amount || viewModel.isLoading) && styles.convertButtonDisabled,
      ]}
      onPress={viewModel.convert}
      disabled={!viewModel.amount || viewModel.isLoading}>
      {viewModel.isLoading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.convertButtonText}>Convert</Text>
      )}
    </TouchableOpacity>
  );

  /**
   * Render converted amounts list
   */
  const renderConvertedAmounts = () => {
    if (viewModel.convertedAmounts.length === 0) {
      return null;
    }

    return (
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Converted Amounts</Text>
        {viewModel.convertedAmounts.map((converted, index) => (
          <View key={index} style={styles.resultItem}>
            <View style={styles.resultLeft}>
              <Text style={styles.resultCurrency}>
                {converted.currency.name}
              </Text>
              <Text style={styles.resultCode}>{converted.currency.code}</Text>
            </View>
            <Text style={styles.resultAmount}>
              {converted.currency.symbol}{' '}
              {converted.convertedAmount.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  /**
   * Render error message
   */
  const renderError = () => {
    if (!viewModel.error) {
      return null;
    }

    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{viewModel.error}</Text>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Currency Converter</Text>
      
      {renderCurrencyPicker()}
      {renderAmountInput()}
      {renderError()}
      {renderConvertButton()}
      {renderConvertedAmounts()}

      {/* Clear button - shown when there are results */}
      {viewModel.convertedAmounts.length > 0 && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={viewModel.clear}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

/**
 * Styles - Similar to SwiftUI modifiers
 * Using Flexbox (similar to VStack/HStack)
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  contentContainer: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  pickerContainer: {
    marginBottom: 24,
  },
  currencyChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  currencyChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  currencyChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  currencyChipTextSelected: {
    color: '#FFFFFF',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    paddingVertical: 16,
  },
  convertButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  convertButtonDisabled: {
    backgroundColor: '#A0A0A0',
  },
  convertButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  resultsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  resultLeft: {
    flex: 1,
  },
  resultCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  resultCode: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  resultAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default CurrencyConverterScreen;