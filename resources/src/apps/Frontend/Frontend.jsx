import root from 'react-shadow';
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import SkeletonBlock from '@AC/Skeleton/SkeletonBlock';
import SvgLoader from '@Components/SvgLoader';
import PageRouter from '@FC/PageRouter';
import { useChatStore } from '@FDataStore/Chat/chatStore';
import { useTransitions } from '@Hooks/useTransitions';
import { cn } from '@Utils/cn';
import { logChatOpen, logChatClose, logFunnelAbandon } from '@FDataStore/Chat/analyticsApi';
import tailwindStyles from './frontend.css?inline';
import { __ } from '@wordpress/i18n';

/**
 * Frontend component manages the chat UI, including the chat window and toggle button.
 *
 * @component
 * @returns {JSX.Element} The rendered Frontend chat component.
 */
function Frontend() {
  const disableFixed = useChatStore((s) => s.disableFixed);
  const showChat = useChatStore((s) => s.showChat);
  const showChatToggle = useChatStore((s) => s.showChatToggle);
  const disableChatToggle = useChatStore((s) => s.disableChatToggle);
  const chatToggleIcon = useChatStore((s) => s.chatToggleIcon);
  const theme = useChatStore((s) => s.theme);
  const frontendClassName = useChatStore((s) => s.frontendClassName);
  const chatFunnelId = useChatStore((s) => s.chatFunnelId);
  const chatFunnelLastBlockOrder = useChatStore((s) => s.chatFunnelLastBlockOrder || 1);
  const [isOpen, setIsOpen] = useState(showChat ? showChat : false);
  const [loading, setLoading] = useState(false); // Settings already loaded in index.jsx
  const [lastEscapeTime, setLastEscapeTime] = useState(0);

  // Sync local isOpen state with showChat from store
  useEffect(() => {
    setIsOpen(showChat);
  }, [showChat]);

  // Double escape handler to toggle chat (only when open)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        const now = Date.now();
        if (now - lastEscapeTime < 300) {
          handleChatToggle();
          setLastEscapeTime(0);
        } else {
          setLastEscapeTime(now);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Track funnel abandonment on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Don't log abandonment if user is being redirected to platform
      if (chatFunnelId && isOpen && !window.wpChatPlatformRedirecting) {
        // Use navigator.sendBeacon for reliable tracking when page unloads
        logFunnelAbandon(
          chatFunnelId,
          '', // Empty funnel_name - backend will populate from database
          chatFunnelLastBlockOrder,
          'page_unload',
          {
            source: 'page_navigation',
            reason: 'browser_navigation',
          }
        );
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [chatFunnelId, isOpen, chatFunnelLastBlockOrder]);
  
  // Handle chat toggle with analytics
  const handleChatToggle = () => {
    if (disableChatToggle) {
      return;
    }

    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);

    // Also update the store to keep them in sync (important for customizer panels)
    const setShowChat = useChatStore.getState().setShowChat;
    setShowChat(newIsOpen);

    // Only track analytics if not loading
    if (!loading) {
      if (newIsOpen) {
        logChatOpen('chat_widget');
      } else {
        logChatClose('user_action');

        // Log funnel abandonment if there was an active funnel
        if (chatFunnelId) {
          logFunnelAbandon(
            chatFunnelId,
            '', // Empty funnel_name - backend will populate from database
            chatFunnelLastBlockOrder,
            'chat_closed',
            {
              source: 'chat_toggle',
              reason: 'user_closed_chat',
            }
          );
        }
      }
    }
  };

  return (
    <div
      data-theme={theme}
      className={cn(
        'wpchat:z-9 wpchat:flex wpchat:w-[100%] wpchat:max-w-[400px] wpchat:flex-wrap wpchat:justify-end wpchat:p-5 wpchat:antialiased',
        (!disableFixed) &&
          'wpchat:fixed wpchat:end-0 wpchat:bottom-0 wpchat:z-99999',
        frontendClassName,
      )}
    >
      <motion.div
        {...(disableFixed
          ? {
              initial: { opacity: 1 },
              animate: { opacity: 1 },
            }
          : useTransitions({ onTrigger: isOpen })
        )}
        className='wpchat:mb-5 wpchat:h-[580px] wpchat:w-[100%] wpchat:overflow-hidden wpchat:rounded-2xl wpchat:shadow-md wpchat:[background:var(--wpchat-color-widget-bg)] wpchat:relative'
        style={disableFixed && !isOpen ? { visibility: 'hidden' } : {}}
      >
        {loading ? (
          <SkeletonBlock className='wpchat:h-full wpchat:w-full' />
        ) : (
          // Only render PageRouter when chat is actually open to prevent premature funnel processing
          isOpen && <>
          <button
            onClick={handleChatToggle}
            className="wpchat:absolute wpchat:top-3 wpchat:end-3 wpchat:z-9 wpchat:cursor-pointer wpchat:bg-transparent wpchat:border-0 wpchat:p-2 wpchat:rounded-xl wpchat:hover:bg-widget-bg-3 wpchat:transition-all"
            aria-label={__('Close Chat', 'smashballoon-wpchat-livechat-customer-support')}
          >
            <SvgLoader name="closeRounded" className="wpchat:fill-widget-alt-accent wpchat:w-[1.7em] wpchat:h-[1.7em]"/>
          </button>
          <PageRouter />
          </>
        )}
      </motion.div>

      {/* Chat Toggle Button */}
      {showChatToggle && (
        <button
          onClick={(e) => {
            e.currentTarget.blur();
            handleChatToggle();
          }}
          className='wpchat:relative wpchat:inline-flex wpchat:h-14 wpchat:w-14 wpchat:cursor-pointer wpchat:items-center wpchat:justify-center wpchat:rounded-full wpchat:hover:scale-105 wpchat:active:scale-98 wpchat:end-2 wpchat:transition'
        >
          {loading ? (
            <SkeletonBlock className='wpchat:h-full wpchat:w-full wpchat:rounded-full' />
          ) : (
            <SvgLoader name={isOpen ? 'chatBubbleChevronDown' : chatToggleIcon} className='wpchat:fill-widget-accent wpchat:h-full wpchat:w-full'/>
          )}
        </button>
      )}
    </div>
  );
}

export default function FrontendShadow() {
  const rootClassName = useChatStore((s) => s.rootClassName);
  const brandColor = useChatStore((s) => s.brandColor);
  const isRtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';

  return (
    <React.StrictMode>
      <root.div
        className={cn('', rootClassName)}
        dir={isRtl ? 'rtl' : 'ltr'}
        style={{
          ...(brandColor != null && { '--wpchat-color-brand': brandColor }),
        }}
      >
        <style>{`${tailwindStyles}`}</style>
        <Frontend />
      </root.div>
    </React.StrictMode>
  );
}
