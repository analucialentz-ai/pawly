/** Empty app state — no demo dogs until onboarding completes. */
export const initialPawlyData = {
  selectedDogId: '',
  dogs: [],
  education: { chat: [] },
  settings: {
    notifications: true,
    theme: 'cozy',
  },
}
