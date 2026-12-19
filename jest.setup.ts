jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
)

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const React = require('react')
  const { View } = require('react-native')
  // The library gesture mixes worklet and non-worklet callbacks when its CommonJS
  // build is transformed in Jest. Gestures aren't exercised by the tests.
  const MockReanimatedSwipeable = React.forwardRef(
    ({ children }: { children?: React.ReactNode }, _ref: unknown) =>
      React.createElement(View, null, children),
  )
  MockReanimatedSwipeable.displayName = 'MockReanimatedSwipeable'
  return { __esModule: true, default: MockReanimatedSwipeable }
})

jest.mock('@tanstack/devtools-event-client', () => ({
  // Form devtools keep a reconnection interval alive after the form unmounts,
  // which prevents Jest workers from exiting. They are irrelevant in tests.
  EventClient: class MockEventClient {
    on() {
      return () => {}
    }

    emit() {}

    createEventPayload() {
      return {}
    }

    getPluginId() {
      return ''
    }
  },
}))

jest.mock('expo-linking', () => ({
  createURL: jest.fn((path: string) => `pera://${path}`),
  getInitialURL: jest.fn(async () => null),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
}))

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
    Soft: 'soft',
    Rigid: 'rigid',
  },
}))

jest.mock('sonner-native', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
}))

jest.mock('expo-router', () => {
  const React = require('react')
  const { Pressable } = require('react-native')
  return {
    Link: function MockLink({
      children,
      ...props
    }: {
      children: React.ReactNode
    }) {
      return React.createElement(Pressable, props, children)
    },
    useRouter: jest.fn(() => ({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    })),
    useLocalSearchParams: jest.fn(() => ({})),
  }
})

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock')
  Reanimated.default.call = () => {}
  return Reanimated
})

jest.mock('react-native-date-picker', () => {
  const React = require('react')
  const { View } = require('react-native')
  return function MockDatePicker() {
    return React.createElement(View, { testID: 'rn-date-picker' })
  }
})
