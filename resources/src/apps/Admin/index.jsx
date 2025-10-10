import { createRoot } from 'react-dom/client';
import 'react-phone-number-input/style.css';
import React from 'react';
import Admin from './Admin';
import './admin.css';


const adminElement = document.getElementById('wp-chat-admin');
if (adminElement && !adminElement._reactRoot) {
  const createRootEl = createRoot(adminElement);
  adminElement._reactRoot = createRootEl;

  createRootEl.render(
    <Admin />
  );
}