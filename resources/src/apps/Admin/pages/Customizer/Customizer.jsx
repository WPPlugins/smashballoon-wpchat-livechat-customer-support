import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import EmbeddedFrontend from '@AC/EmbeddedFrontend';
import PageLayout from '@AC/PageLayout';
import { Button } from '@AC/ui/Button';
import { SideNav } from '@AC/ui/SideNav';
import { Toast } from '@AC/ui/Toast';
import SvgLoader from '@Components/SvgLoader';
import { chatSettingsSaver, useChatStore } from '@FDataStore/Chat/chatStore';
import { DrillMenu } from './DrillMenu';
import { menuData } from './menuData';
/** 
 * Customizer component provides a UI for customizing application settings or appearance.
 *
 * @component
 *
 * @returns {JSX.Element} The rendered Customizer component.
 */
export default function Customizer() {
  const setDisableFixed = useChatStore((s) => s.setDisableFixed);
  const setShowChat = useChatStore((s) => s.setShowChat);
  const setRootClassName = useChatStore((s) => s.setRootClassName);
  const setIsPreviewMode = useChatStore((s) => s.setIsPreviewMode);
  const setDisableChatToggle = useChatStore((s) => s.setDisableChatToggle);
  const setDisableFaqTracking = useChatStore((s) => s.setDisableFaqTracking);
  const reset = useChatStore((s) => s.reset);
  const [toast, setToast] = useState({ show: false, message: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [isOpenSideNav, setIsOpenSideNav] = useState(true);

  const handleSaveSettings = () => {
    setIsSaving(true);
    chatSettingsSaver();

    setTimeout(() => {
      setIsSaving(false);
      setToast({
        show: true,
        message: __('Settings saved successfully', 'smashballoon-wpchat-livechat-customer-support'),
      });
    }, 500);
  };

  useEffect(() => { 
    reset();
    setDisableFixed(true);
    setDisableChatToggle(true);
    setShowChat(true);
    setRootClassName('wpchat:flex wpchat:justify-center');
    setIsPreviewMode(true); // Set preview mode to prevent analytics logging
    setDisableFaqTracking(true); // Disable FAQ click tracking in customizer preview
  }, [location.pathname]);

  function HeaderButtonsRight() {
    return (
      <div className='wpchat:flex wpchat:gap-2'>
        <Button onPress={handleSaveSettings} isPending={isSaving} isLoading={true === isSaving}>
          {__('Save', 'smashballoon-wpchat-livechat-customer-support')}
        </Button>
      </div>
    );
  }

  function HeaderButtonsLeft() {
    return (
      <div className='wpchat:flex wpchat:gap-2'>
        <Button
          variant='secondary'
          onPress={() => setIsOpenSideNav((prev) => !prev)}
          className='wpchat:block wpchat:md:hidden'
        >
          <SvgLoader name='cog' />
        </Button>
        <Button
          variant='secondary'
          onPress={() => (window.location.href = wpChatAdmin.mainPageUrl)}
        >
          <SvgLoader name='displayEye' />
          <span className='wpchat:hidden wpchat:md:block'> {__('Close Editor', 'smashballoon-wpchat-livechat-customer-support')}</span>
          <span className='wpchat:block wpchat:md:hidden'> {__('Close', 'smashballoon-wpchat-livechat-customer-support')}</span>
        </Button>
      </div>
    );
  }

  return (
    <PageLayout
      HeaderButtons={HeaderButtonsRight}
      HeaderButtonsLeft={HeaderButtonsLeft}
      disableLogo={true}
      HeaderTitle={__('Chat Assistant Editor', 'smashballoon-wpchat-livechat-customer-support')}
      className=':wpchat:py-0 wpchat:max-w-full wpchat:p-0 wpchat:md:py-0'
      headerVariant='two'
      headerHeading={__('Chat Assistant Editor', 'smashballoon-wpchat-livechat-customer-support')}
    >
      <div className='p-4 max-w-xs mx-auto'>
        <SideNav
          isOpen={isOpenSideNav}
          setIsOpen={setIsOpenSideNav}
          position='left'
          className='wpchat:md:w-[384px]'
          showLoading={true}
        >
          <DrillMenu data={menuData} />
        </SideNav>

      <EmbeddedFrontend className='wpchat:mr-0 wpchat:ml-auto wpchat:pt-5 wpchat:md:w-[calc(100vw-384px)]' />
      </div>
      <Toast
        show={toast.show}
        message={toast.message}
        onClose={() => setToast({ show: false, message: '' })}
      />
    </PageLayout>
  );
}
