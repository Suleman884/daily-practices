import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ListIcon, SummaryIcon } from '@/components';
import { colors, typography } from '@/theme';
import { SummaryScreen } from '@/screens/SummaryScreen';
import { PracticesStack } from './PracticesStack';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        // The Practices tab manages its own headers via the native stack; the
        // Summary screen draws its own in-content heading. So no tab header.
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: { ...typography.caption },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen
        name="Practices"
        component={PracticesStack}
        options={{
          tabBarLabel: 'Practices',
          tabBarIcon: ({ color, size }) => <ListIcon color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Summary"
        component={SummaryScreen}
        options={{
          tabBarLabel: 'Summary',
          tabBarIcon: ({ color, size }) => <SummaryIcon color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
