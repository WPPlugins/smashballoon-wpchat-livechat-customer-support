import { __, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import RedirectMsg from '@FC/RedirectMsg';
import { getPlatformLink } from '@FDataStore/Chat/chatApi';
import { useChatStore } from '@FDataStore/Chat/chatStore';
import { createChatMessage } from '@FU/createChatMessage';
import { getPlatformNameBySlug } from '@Utils/getPlatformNameBySlug';
import { logFunnelComplete } from '@FDataStore/Chat/analyticsApi';

/**
 * Returns the initial chatbot message with internal logic and store updates.
 * Everything is self-contained in this function.
 *
 * @param {(msg: object) => void} navigateToErrorPage
 * @param {(url: string) => void} openLink
 * @param {Array<string>} availablePlatforms - Array of platform slugs (strings), e.g. ['whatsapp', 'telegram', 'messenger', 'instagram']. Each slug should correspond to a supported platform.
 * @returns {object} botMsg
 */
export function getInitialMessages(navigateToErrorPage, openLink, availablePlatforms = null) {
  const errorMessage = __(
    'Sorry, no agents are available at the moment. Please try again later.',
    'smashballoon-wpchat-livechat-customer-support',
  );

  const { setChatMessages, funnelContext, clearFunnelContext } = useChatStore.getState();

  const handlePlatformClick = async (platform) => {
    try {
      // Log funnel completion if we came from a funnel
      if (funnelContext) {
        const { funnelId, funnelName, completionBlock, blockMessage } = funnelContext;

        logFunnelComplete(funnelId, funnelName || '', completionBlock, 'converted', {
          completion_block: completionBlock,
          block_message: blockMessage,
          selected_platform: platform,
        });

        // Small delay to ensure analytics are sent before potential redirect
        await new Promise(resolve => setTimeout(resolve, 50));

        // Clear the funnel context after logging
        clearFunnelContext();
      }

      const agentData = await getPlatformLink(
        platform,
        '', // Empty chat message
        '', // Empty file attachment
        funnelContext ? 'funnel' : 'chat', // Pass source to backend
        funnelContext?.funnelId || null // Pass funnel_id if from funnel
      );

      const message = <RedirectMsg {...agentData} platformName={getPlatformNameBySlug(platform)} />;

      const msg = {
        message,
        messageType: 'receive',
      };
      setChatMessages((prev) => [...prev, msg]);

      setTimeout(() => {
        if (agentData?.link) {
          openLink(agentData.link);

          // Add fallback message after redirection
          const fallbackMsg = {
            message: (
              <div>
                {createInterpolateElement(
                  sprintf(
                    __('Did not redirect? <a>Click here</a> to go to %s manually.', 'smashballoon-wpchat-livechat-customer-support'),
                    getPlatformNameBySlug(platform)
                  ),
                  {
                    a: <a
                      href={agentData.link}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='wpchat:text-widget-accent-1 wpchat:underline'
                    />
                  }
                )}
              </div>
            ),
            messageType: 'receive',
          };
          setChatMessages((prev) => [...prev, fallbackMsg]);
        } else {
          navigateToErrorPage(errorMessage);
        }
      }, 3000);
    } catch {
      navigateToErrorPage(errorMessage);
    }
  };

  // Use the dynamic available platforms list passed from parent
  // If no platforms available, show empty options
  const platformsToShow = availablePlatforms || [];

  // Map platform slugs to display options with proper labels
  // Filter out any invalid platforms to be safe
  const platformOptions = platformsToShow
    .filter(platformSlug => platformSlug && typeof platformSlug === 'string')
    .map(platformSlug => ({
      label: getPlatformNameBySlug(platformSlug),
      onClick: () => handlePlatformClick(platformSlug),
    }));

  return createChatMessage(
    __('Which platform would you like to talk on?', 'smashballoon-wpchat-livechat-customer-support'),
    platformOptions,
    'receive',
    true,
  );
}
