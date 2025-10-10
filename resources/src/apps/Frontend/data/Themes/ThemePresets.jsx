import { __ } from '@wordpress/i18n';
import { useChatStore } from '../Chat/chatStore';

function basic() {
  const {
    setSearchBorder,
    setBrandColor,
    setChatToggleIcon,
    setSendMessageIcon,
    setChatInputVariation,
    setChatInputSendIcon,
    setHeaderHeadingClasses,
    setWpChatBranding,
  } = useChatStore.getState();

  setSearchBorder(true);
  setBrandColor(22);
  setSendMessageIcon(true);
  setChatInputVariation('primary');
  setChatInputSendIcon('send');
  setChatToggleIcon('chatBubbleLogo');
  setHeaderHeadingClasses(
    'wpchat:mx-auto wpchat:max-w-[237px] wpchat:pt-5.5 wpchat:pb-7 wpchat:text-center',
  );
  setWpChatBranding('brandingLogo');
}

function night() {
  const {
    setSearchBorder,
    setBrandColor,
    setHeaderHeadingClasses,
    setSendMessageIcon,
    setChatInputVariation,
    setChatInputSendIcon,
    setChatToggleIcon,
    setWpChatBranding,
  } = useChatStore.getState();

  setHeaderHeadingClasses('wpchat:mx-5.5 wpchat:mt-5.5 wpchat:mb-10.5 wpchat:max-w-[237px]');
  setSearchBorder(false);
  setBrandColor(22);
  setSendMessageIcon(false);
  setChatInputSendIcon('sendFillCircle');
  setChatInputVariation('secondary');
  setChatToggleIcon('chatBubbleLogo');
  setWpChatBranding('brandingLogoAlt');
}

function pastel() {
  const {
    setSearchBorder,
    setBrandColor,
    setSendMessageIcon,
    setChatInputVariation,
    setChatInputSendIcon,
    setHeaderHeadingClasses,
    setChatToggleIcon,
    setWpChatBranding,
  } = useChatStore.getState();

  setBrandColor(22);
  setSearchBorder(false);
  setSendMessageIcon(false);
  setChatInputSendIcon('sendFill');
  setChatInputVariation('tertiary');
  setChatToggleIcon('chatBubbleLogo');
  setHeaderHeadingClasses(
    'wpchat:mx-auto wpchat:max-w-[237px] wpchat:pt-10.5 wpchat:pb-13.5 wpchat:text-center',
  );
  setWpChatBranding('brandingLogo');
}



export default function themePresets(theme) {
  if (!theme) return false;
  if (theme === 'basic') return basic();
  if (theme === 'night') return night();
  if (theme === 'pastel') return pastel();
}
