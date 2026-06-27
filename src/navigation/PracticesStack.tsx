import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { colors, typography } from '@/theme';
import { PracticesListScreen } from '@/screens/PracticesListScreen';
import { PracticeDetailScreen } from '@/screens/PracticeDetailScreen';
import type { PracticesStackParamList } from './types';

const Stack = createNativeStackNavigator<PracticesStackParamList>();

export function PracticesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.canvas },
        headerShadowVisible: false,
        headerTintColor: colors.ink,
        headerTitleStyle: { ...typography.title, color: colors.ink },
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen
        name="PracticesList"
        component={PracticesListScreen}
        options={{ title: 'Practices', headerLargeTitle: true }}
      />
      <Stack.Screen
        name="PracticeDetail"
        component={PracticeDetailScreen}
        options={{ title: '', headerBackTitle: 'Practices' }}
      />
    </Stack.Navigator>
  );
}
