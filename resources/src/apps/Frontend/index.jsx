import { createRoot } from 'react-dom/client';
import React from 'react';
import FrontendShadow from './Frontend';
import { chatSettingsInitializer } from '@FDataStore/Chat/chatStore';
import { useChatStore } from '@FDataStore/Chat/chatStore';

// Get RTL direction from WordPress HTML element
const isRTL = document.documentElement.dir === 'rtl';

const rootElement = document.getElementById('wp-chat');
if (rootElement) {
  // Initialize settings first, then render the app
  const initAndRender = async () => {
    await chatSettingsInitializer();

    // Check if disableFixed is set via data attribute
    const disableFixed = rootElement.getAttribute('data-disable-fixed') === 'true';
    const showChat = rootElement.getAttribute('data-show-chat') === 'true';
    const disableChatToggle = rootElement.getAttribute('data-disable-chat-toggle') === 'true';

    if (disableFixed) {
      useChatStore.getState().setDisableFixed(true);
    }
    if (showChat) {
      useChatStore.getState().setShowChat(true);
    }
    if (disableChatToggle) {
      useChatStore.getState().setDisableChatToggle(true);
    }

    // Set RTL direction in store for Shadow DOM
    if (isRTL) {
      useChatStore.getState().setIsRTL(true);
    }

    const createRootEl = createRoot(rootElement);
    createRootEl.render(
      <FrontendShadow/>
    );
  };

  initAndRender();
}