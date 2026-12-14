jest.mock('expo-linking', () => ({
  createURL: jest.fn((path: string) => `pera://${path}`),
}))
