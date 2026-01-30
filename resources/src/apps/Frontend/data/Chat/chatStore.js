import { create } from 'zustand';
import { __ } from '@wordpress/i18n';
import useSettingsStore from '@DataStore/settings/settingsStore';

// Define which keys should be persisted to database
// All other keys in initialState are runtime-only and won't be saved
const persistableKeys = [
  'theme',
  'chatToggleIcon',
  'headerHeading',
  'sendMessageHeading',
  'sendMessageSubHeading',
  'faqHeading',
  'chatbotAvatar',
  'chatbotName',
  'chatbotCustomAvatar',
  'chatbotCustomName',
  'brandColor',
  'reorderableKeys',
  'visibleMap',
  'chatInputVariation',
  'sendMessageIcon'
];

// If not set in PHP
const initialState = {
  rootClassName: '',
  disableFixed: false,
  showChat: false,
  showChatInput: false,
  initialRoute: '/',
  showChatToggle: true,
  disableChatToggle: false,
  disableNavigation: false,
  disableFaqTracking: false,
  disableFunnelTracking: false,
  response: null,
  replaceMode: false,
  chatToggleIcon: 'chatBubbleLogo',
  chatInputSendIcon: 'send',
  headerHeading: __('How can we help you?', 'smashballoon-wpchat-livechat-customer-support'),
  headerHeadingClasses:
    'wpchat:max-w-[237px] wpchat:pt-5.5 wpchat:pb-7 wpchat:mx-auto wpchat:text-center',
  sendMessageIcon: true,
  sendMessageHeading: __('Send us a message', 'smashballoon-wpchat-livechat-customer-support'),
  sendMessageSubHeading: __(
    'on a platform of your choice',
    'smashballoon-wpchat-livechat-customer-support',
  ),
  faqHeading: __('Frequently Asked Questions', 'smashballoon-wpchat-livechat-customer-support'),
  brandColor: 22,
  theme: 'basic',
  searchBorder: true,
  reorderableKeys: ['sendMessage', 'frequentQuestions', 'wpChatBranding'],
  visibleMap: {
    sendMessage: true,
    frequentQuestions: true,
    wpChatBranding: true
  },
  chatInputVariation: 'primary',
  frontendClassName: '',
  chatbotAvatar: 'juno',
  chatbotName: 'WPChat',
  chatbotCustomAvatar: '',
  chatbotCustomName: '',
  wpChatBranding: 'brandingLogo', // Default branding logo
  route: '',
  chatMessages: [],
  chatFunnelId: '',
  chatFunnelLastBlockOrder: 1, // Track last interacted block order in funnel (starts at 1)
  funnelContext: null, // Stores context when user reaches support option in funnel
  isPreviewMode: false, // Flag to indicate if chat is in preview/backend mode
  reorder: false, // Flag to control reordering (disabled in frontend/preview, enabled in customizer)
  availablePlatforms: null, // Cached list of platforms with agent coverage
  platformsLoading: true, // Loading state for platforms
  widgetHeight: null, // Dynamic widget height calculated by child components
  isRTL: false, // RTL direction flag for Shadow DOM
};

export const useChatStore = create((set) => ({
  ...initialState,
  hydrateFromSettings: (settings) => {
    set((state) => ({
      ...state,
      ...Object.fromEntries(
        Object.entries(settings).filter(
          ([key, value]) => value !== undefined && persistableKeys.includes(key),
        ),
      ),
    }));
  },
  setRootClassName: (rootClassName) => set({ rootClassName }),
  setDisableFixed: (flag) => set({ disableFixed: flag }),
  setShowChat: (flag) => set({ showChat: flag }),
  setShowChatInput: (flag) => set({ showChatInput: flag }),
  setInitialRoute: (value) => set({ initialRoute: value }),
  setShowChatToggle: (flag) => set({ showChatToggle: flag }),
  setDisableChatToggle: (flag) => set({ disableChatToggle: flag }),
  setDisableNavigation: (flag) => set({ disableNavigation: flag }),
  setChatMessages: (updater) =>
    set((state) => ({
      chatMessages: typeof updater === 'function' ? updater(state.chatMessages) : updater,
    })),
  setReplaceMode: (flag) => set({ replaceMode: flag }),
  setHeaderHeading: (value) => set({ headerHeading: value }),
  setRoute: (value) => set({ route: value }),
  setHeaderHeadingClasses: (value) => set({ headerHeadingClasses: value }),
  setSendMessageIcon: (flag) => set({ sendMessageIcon: flag }),
  setSendMessageHeading: (value) => set({ sendMessageHeading: value }),
  setSendMessageSubHeading: (value) => set({ sendMessageSubHeading: value }),
  setFaqHeading: (value) => set({ faqHeading: value }),
  setFunnelContext: (context) => set({ funnelContext: context }),
  clearFunnelContext: () => set({ funnelContext: null }),
  setChatToggleIcon: (value) => set({ chatToggleIcon: value }),
  setBrandColor: (value) => set({ brandColor: value }),
  setTheme: (value) => set({ theme: value }),
  setChatInputVariation: (value) => set({ chatInputVariation: value }),
  setChatInputSendIcon: (value) => set({ chatInputSendIcon: value }),
  setSearchBorder: (flag) => set({ searchBorder: flag }),
  setReorderableKeys: (keys) => set({ reorderableKeys: keys }),
  setVisibleMap: (map) => set({ visibleMap: map }),
  setDisableNavigation: (flag) => set({ disableNavigation: flag }),
  setDisableFaqTracking: (flag) => set({ disableFaqTracking: flag }),
  setDisableFunnelTracking: (flag) => set({ disableFunnelTracking: flag }),
  setChatbotAvatar: (value) => set({ chatbotAvatar: value }),
  setChatbotCustomAvatar: (value) => set({ chatbotCustomAvatar: value }),
  setChatbotName: (value) => set({ chatbotName: value }),
  setChatbotCustomName: (value) => set({ chatbotCustomName: value }),
  setWpChatBranding: (value) => set({ wpChatBranding: value }),
  toggleVisibleKey: (key) =>
    set((state) => ({
      visibleMap: {
        ...state.visibleMap,
        [key]: !state.visibleMap[key],
      },
    })),
  setNavigateTo: (fn) => set({ navigateTo: fn }),
  navigateViaStore: (route, state = {}) => {
    const navFn = useChatStore.getState().navigateTo;
    if (navFn) {
      navFn(route, state);
      set({ route });
    }
  },
  setFrontendClassName: (className) => set({ frontendClassName: className }),
  setChatFunnelId: (value) => set({ chatFunnelId: value }),
  setChatFunnelLastBlockOrder: (value) => set({ chatFunnelLastBlockOrder: value }),
  setIsPreviewMode: (flag) => set({ isPreviewMode: flag }),
  setReorder: (flag) => set({ reorder: flag }),
  setAvailablePlatforms: (platforms) => set({ availablePlatforms: platforms }),
  setPlatformsLoading: (loading) => set({ platformsLoading: loading }),
  setWidgetHeight: (height) => set({ widgetHeight: height }),
  setIsRTL: (flag) => set({ isRTL: flag }),

  /**
   * Fetch and set available platforms.
   * In preview mode: Returns all enabled platforms from settings (for admin testing)
   * In frontend mode: Fetches from API (filtered by agent availability)
   */
  fetchAvailablePlatforms: async () => {
    const state = useChatStore.getState();

    // Only fetch if not already fetched
    if (state.availablePlatforms !== null) {
      set({ platformsLoading: false });
      return state.availablePlatforms;
    }

    set({ platformsLoading: true });

    try {
      // Always fetch from API to get platforms with actual agent availability
      // This ensures consistency between preview and frontend modes
      const { getAvailablePlatforms } = await import('@FDataStore/Chat/chatApi');
      const platforms = await getAvailablePlatforms();

      set({ availablePlatforms: platforms, platformsLoading: false });
      return platforms;
    } catch (error) {
      console.error('Failed to fetch available platforms:', error);

      // Fall back to showing platforms from settings
      const settings = useSettingsStore.getState().settings;
      const enabledPlatforms = settings?.agentSettings?.platforms || {};
      // Handle new format: { enabled: boolean, value: string }
      const fallbackPlatforms = Object.keys(enabledPlatforms).filter(p => enabledPlatforms[p]?.enabled);
      const platforms = fallbackPlatforms.length > 0 ? fallbackPlatforms : ['whatsapp'];

      set({ availablePlatforms: platforms, platformsLoading: false });
      return platforms;
    }
  },

  reset: () => set((state) => {
    // Preserve persistable settings when resetting
    const persistedSettings = {};
    persistableKeys.forEach(key => {
      if (state[key] !== undefined) {
        persistedSettings[key] = state[key];
      }
    });

    // Reset to initial state but keep persisted settings
    return {
      ...initialState,
      ...persistedSettings
    };
  }),
}));

export async function chatSettingsInitializer() {
  const { fetchSettings } = useSettingsStore.getState();
  const hydrateFromSettings = useChatStore.getState().hydrateFromSettings;

  await fetchSettings(); // Wait for settings to load

  const latestSettings = useSettingsStore.getState().settings;
  if (latestSettings?.customizerSettings) {
    // Apply theme defaults first if a theme is set
    if (latestSettings.customizerSettings.theme) {
      const ThemePresets = (await import('@FDataStore/Themes/ThemePresets')).default;
      ThemePresets(latestSettings.customizerSettings.theme);
    }
    
    // Then override with custom settings
    hydrateFromSettings(latestSettings.customizerSettings);
  }
}
export function chatSettingsSaver() {
  const { settings, saveSettings } = useSettingsStore.getState();
  const chatState = useChatStore.getState();

  const customizerSettings = {};

  // Only save the keys that are explicitly marked as persistable
  persistableKeys.forEach(key => {
    if (chatState[key] !== undefined) {
      customizerSettings[key] = chatState[key];
    }
  });

  if (Object.keys(customizerSettings).length === 0 && Object.keys(settings).length === 0) {
    return Promise.resolve();
  }

  const payload = {
    ...settings,
    customizerSettings,
  };

  return saveSettings(payload);
}
