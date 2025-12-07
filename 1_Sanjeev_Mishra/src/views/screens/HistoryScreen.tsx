/**
 * History Screen (View)
 * Displays all past currency conversions
 * Allows user to tap items to prefill converter
 */

import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import {useConversionHistory} from '../../viewmodels/useConversionHistory';
import {ConversionDisplayData} from '../../models/Conversion';

// Navigation props type
type HistoryScreenProps = {
  navigation: any; // In production, use proper navigation types
};

const HistoryScreen: React.FC<HistoryScreenProps> = ({navigation}) => {
  // Use ViewModel hook
  const viewModel = useConversionHistory();

  /**
   * Handle history item press
   * Navigate back to converter screen with prefilled data
   */
  const handleItemPress = (item: ConversionDisplayData) => {
    const data = viewModel.getConversionData(item.id!);
    
    if (data) {
      navigation.navigate('Converter', {
        prefillData: data,
      });
    }
  };

  /**
   * Handle delete item with confirmation
   */
  const handleDeleteItem = (item: ConversionDisplayData) => {
    Alert.alert(
      'Delete Conversion',
      'Are you sure you want to delete this conversion?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (item.id) {
              viewModel.deleteConversion(item.id);
            }
          },
        },
      ]
    );
  };

  /**
   * Handle clear all history with confirmation
   */
  const handleClearAll = () => {
    if (viewModel.conversions.length === 0) {
      return;
    }

    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all conversion history? This cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: viewModel.clearAllHistory,
        },
      ]
    );
  };

  /**
   * Render single history item
   */
  const renderHistoryItem = ({item}: {item: ConversionDisplayData}) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleItemPress(item)}
      onLongPress={() => handleDeleteItem(item)}>
      <View style={styles.historyItemContent}>
        <Text style={styles.historyItemText} numberOfLines={2}>
          {item.displayText}
        </Text>
        <Text style={styles.historyItemDate}>{item.dateFormatted}</Text>
      </View>
      <Text style={styles.historyItemArrow}>›</Text>
    </TouchableOpacity>
  );

  /**
   * Render empty state
   */
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💱</Text>
      <Text style={styles.emptyTitle}>No Conversion History</Text>
      <Text style={styles.emptyText}>
        Your currency conversions will appear here
      </Text>
    </View>
  );

  /**
   * Render header with clear all button
   */
  const renderHeader = () => {
    if (viewModel.conversions.length === 0) {
      return null;
    }

    return (
      <View style={styles.headerContainer}>
        <Text style={styles.headerText}>
          {viewModel.conversions.length}{' '}
          {viewModel.conversions.length === 1 ? 'conversion' : 'conversions'}
        </Text>
        <TouchableOpacity onPress={handleClearAll}>
          <Text style={styles.clearAllText}>Clear All</Text>
        </TouchableOpacity>
      </View>
    );
  };

  /**
   * Item separator
   */
  const renderSeparator = () => <View style={styles.separator} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>History</Text>
      
      {renderHeader()}

      <FlatList
        data={viewModel.conversions}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id?.toString() || ''}
        ItemSeparatorComponent={renderSeparator}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          viewModel.conversions.length === 0
            ? styles.emptyListContainer
            : styles.listContainer
        }
        refreshControl={
          <RefreshControl
            refreshing={viewModel.refreshing}
            onRefresh={viewModel.refreshConversions}
            tintColor="#007AFF"
          />
        }
      />

      {viewModel.error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{viewModel.error}</Text>
        </View>
      )}
    </View>
  );
};

/**
 * Styles
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    padding: 20,
    paddingBottom: 12,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerText: {
    fontSize: 14,
    color: '#666',
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flex: 1,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 8,
  },
  historyItemContent: {
    flex: 1,
  },
  historyItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  historyItemDate: {
    fontSize: 12,
    color: '#888',
  },
  historyItemArrow: {
    fontSize: 24,
    color: '#CCC',
    marginLeft: 8,
  },
  separator: {
    height: 0,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 8,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default HistoryScreen;