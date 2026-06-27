import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** Practices tab: a native stack of List -> Detail. */
export type PracticesStackParamList = {
  PracticesList: undefined;
  PracticeDetail: { id: string };
};

/** Root bottom tabs. The Practices tab nests the stack above. */
export type RootTabParamList = {
  Practices: NavigatorScreenParams<PracticesStackParamList>;
  Summary: undefined;
};

export type PracticesStackScreenProps<T extends keyof PracticesStackParamList> =
  NativeStackScreenProps<PracticesStackParamList, T>;

export type RootTabScreenProps<T extends keyof RootTabParamList> = BottomTabScreenProps<
  RootTabParamList,
  T
>;

// Makes useNavigation()/useRoute() fully typed app-wide without per-call generics.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}
