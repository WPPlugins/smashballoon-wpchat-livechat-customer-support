import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { motion } from 'motion/react';
import { __ } from '@wordpress/i18n';
import ChatBubble from '@FC/ChatBubble';
import ChatHeader from '@FC/ChatHeader';
import ChatInput from '@FC/ChatInput';
import ScrollableSection from '@FC/ScrollableSection';
import TypingIndicator from '@FC/TypingIndicator';
import { useChatStore } from '@FDataStore/Chat/chatStore';
import { useTransitions } from '@Hooks/useTransitions';
import { cn } from '@Utils/cn';
import { logMessageSend, logFunnelView } from '@FDataStore/Chat/analyticsApi';
import { fetchFunnel } from '@FDataStorePro/funnels/funnelsApi';
import { createChatMessage } from '@FU/createChatMessage';
import { convertFunnelToChatMessage } from '@UtilsPro/convertFunnelToChatMessage';

/**
 * AnimatedChatBubble wraps ChatBubble with transition animation.
 * This is a separate component to ensure hooks are called at top level.
 */
const AnimatedChatBubble = ({ msg, setChatMessages }) => {
  const transition = useTransitions({ onTrigger: msg });
  return (
    <motion.div {...transition}>
      <ChatBubble msg={msg} setChatMessages={setChatMessages} />
    </motion.div>
  );
};

/**
 * Chat component provides a user interface for messaging, including displaying messages and sending new ones.
 *
 * @component
 *
 * @returns {JSX.Element} The rendered Chat component.
 */
export default function Chat() {
  const [message, setMessage] = useState('');
  const setChatMessages = useChatStore((s) => s.setChatMessages);
  const chatMessages = useChatStore((s) => s.chatMessages);
  const [loading, setLoading] = useState(false);
  const scrollContainerRef = useRef(null);
  const location = useLocation();
  const routerData = location?.state;

  // Zustand store values
  const response = useChatStore((s) => s.response);
  const replaceMode = useChatStore((s) => s.replaceMode);
  const showChatInput = useChatStore((s) => s.showChatInput);
  const chatbotName = useChatStore((s) => s.chatbotName);
  const initialMsg = routerData?.msg;
  const initialResponse = response || routerData?.response;
  const initialReplaceMode = replaceMode || routerData?.replaceMode;

  // Process funnel data if present in route state (from Home component)
  useEffect(() => {
    const processFunnel = async () => {
      const { funnelId, funnelData, mode } = routerData || {};
      
      if (!funnelId && !funnelData) return;

      try {
        let currentFunnel;
        
        if (mode === 'create') {
          currentFunnel = funnelData;
        } else {
          currentFunnel = await fetchFunnel(funnelId);
        }

        if (!currentFunnel) return;

        // Log funnel view analytics NOW (when user actually sees the chat)
        if (funnelId && currentFunnel) {
          const firstBlock = currentFunnel.blocks?.reduce((min, block) => 
            parseInt(block.block_order) < parseInt(min.block_order) ? block : min
          );
          
          // Set funnel ID and initial block order in store
          const { setChatFunnelId, setChatFunnelLastBlockOrder } = useChatStore.getState();
          setChatFunnelId(funnelId);
          setChatFunnelLastBlockOrder(firstBlock?.block_order || 1);
          
          logFunnelView(funnelId, currentFunnel.name || '', {
            source: 'chat_opened',
            mode: mode || 'view',
            starting_block: firstBlock?.block_order,
            total_blocks: currentFunnel.blocks?.length || 0,
          });
        }

        // Convert funnel to chat message
        const rootMessageObj = convertFunnelToChatMessage(
          currentFunnel,
          funnelId,
          currentFunnel?.name || null // Let convertFunnelToChatMessage handle missing name
        );

        const chatFunnel = createChatMessage(
          rootMessageObj.message,
          rootMessageObj.optionsList,
          'receive',
          true,
          rootMessageObj.images,
          rootMessageObj.verifiedQuote,
        );

        // Set the funnel message as the initial message
        setChatMessages([chatFunnel]);
      } catch (error) {
        console.error('Error processing funnel in chat:', error);
      }
    };

    processFunnel();
  }, [routerData]);

  useEffect(() => {
    if (!initialMsg?.directAnswer || !initialMsg?.message) return;

    const userMsg = { ...initialMsg };
    const receivedMsg = { ...initialResponse };

    const updateMessages = () => {
      if (initialReplaceMode) {
        setChatMessages(receivedMsg ? [userMsg, receivedMsg] : [userMsg]);
      } else {
        setChatMessages([userMsg]);
        if (Object.keys(receivedMsg).length === 0) return; // nothing to append
        setLoading(true);
        setTimeout(() => {
          setChatMessages((prev) => [...prev, receivedMsg]); // Append response later
          setLoading(false);
        }, 1000);
      }
    };

    updateMessages();
  }, [initialMsg, initialResponse, initialReplaceMode]);

  useEffect(() => {
    if (!loading && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [chatMessages, loading]);

  const handleChange = useCallback((e) => {
    setMessage(e.target.value);
  }, []);

  const handleSendMessage = useCallback(() => {
    if (message.trim()) {
      const msg = {
        message,
        messageType: 'send',
      };

      setChatMessages((prev) => [...prev, { ...msg }]);
      
      // Log message send event
      logMessageSend(message);
      
      setMessage('');
      setLoading(true);

      setTimeout(() => {
        const receivedMsg = {
          message: __('Got it!.. But, have no clue', 'smashballoon-wpchat-livechat-customer-support'),
          messageType: 'receive',
          images: [],
          verifiedQuote: false,
        };
        setChatMessages((prev) => [...prev, { ...receivedMsg }]);
        setLoading(false);
      }, 1000);
    }
  }, [message]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage],
  );

  return (
    <div className='wpchat:rounded-2xl'>
      <ChatHeader />
      <div
        className={cn(
          'wpchat:relative wpchat:h-[514px] wpchat:min-h-[514px] wpchat:rounded-ss-2xl wpchat:rounded-se-2xl wpchat:bg-white wpchat:px-4 wpchat:py-5 wpchat:text-black',
          !showChatInput && 'wpchat:pb-0', // remove bottom padding if chat input hidden
          showChatInput && 'wpchat:pb-20', // add bottom padding if chat input shown
        )}
      >
        <ScrollableSection>
          <div
            ref={scrollContainerRef}
            className={cn(
              'wpchat:overflow-y-auto',
              showChatInput ? 'wpchat:h-[410px]' : 'wpchat:h-[493px]',
            )}
          >
            {/* messages */}
            {chatMessages.map(
              (msg, index) =>
                msg && (
                  <AnimatedChatBubble key={index} msg={msg} setChatMessages={setChatMessages} />
                ),
            )}
            <Suspense fallback={null}>
              {loading && chatbotName && <TypingIndicator agentName={chatbotName} />}
            </Suspense>
          </div>
        </ScrollableSection>
        {showChatInput && (
          <div className='wpchat:absolute wpchat:bottom-0 wpchat:start-0 wpchat:w-full wpchat:px-4 wpchat:pb-4'>
            <ChatInput
              inputPlaceholder={__('Type a message', 'smashballoon-wpchat-livechat-customer-support')}
              message={message}
              handleChange={handleChange}
              handleKeyDown={handleKeyDown}
              handleSendMessage={handleSendMessage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
