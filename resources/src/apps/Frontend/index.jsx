import { createRoot } from 'react-dom/client';
import React from 'react';
import FrontendShadow from './Frontend';
import { chatSettingsInitializer } from '@FDataStore/Chat/chatStore';

const rootElement = document.getElementById('wp-chat');
if (rootElement) {
  // Initialize settings first, then render the app
  const initAndRender = async () => {
    await chatSettingsInitializer();

    const createRootEl = createRoot(rootElement);
    createRootEl.render(
      <FrontendShadow/>
    );
  };

  initAndRender();
}