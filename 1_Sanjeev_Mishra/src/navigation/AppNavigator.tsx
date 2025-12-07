/**
 * App Navigator
 * Sets up tab-based navigation between Converter and History screens
 */

import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import CurrencyConverterScreen from '../views/screens/CurrencyConverterScreen';
import HistoryScreen from '../views/screens/HistoryScreen';
import { Text } from 'react-native';

// Tab navigator type
export type RootTabParamList = {
  Converter: {
    prefillData?: {
      currencyCode: string;
      amount: number;
      conversions: any[];
    };
  };
  History: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();


const AppNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5E5',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
      }}>
      <Tab.Screen
        name="Converter"
        component={CurrencyConverterScreen}
        options={{
          tabBarLabel: 'Conversion',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="💱" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="📋" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Simple text-based icon component
 * In production, use react-native-vector-icons or similar
 */
const TabIcon: React.FC<{ icon: string; color: string; size: number }> = ({
  icon,
  color,
  size,
}) => {
  return <Text style={{ fontSize: size, color }}>{icon}</Text>;
};

export default AppNavigator;