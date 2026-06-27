// Jest matchers (toBeOnTheScreen, toBeSelected, toHaveTextContent, etc.) are
// auto-registered by @testing-library/react-native v13 on first import — no
// separate "extend-expect" entry point is needed anymore.

// expo-haptics touches a native module that doesn't exist under Jest; stub it so
// component tests that fire haptics don't crash.
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
