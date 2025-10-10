import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { __ } from '@wordpress/i18n';
import CTA from '@AC/Customizer/CTA';
import SubHeading from '@AC/Customizer/SubHeading';
import Separator from '@AC/Separator';
import { TextField } from '@AC/ui/TextField';
import { useChatStore } from '@FDataStore/Chat/chatStore';

/**
 * FAQPanel component displays a list of frequently asked questions and their answers.
 *
 * @component
 *
 * @returns {JSX.Element} The rendered FAQPanel component.
 */
export default function FAQPanel() {
  const navigate = useNavigate();
  const faqHeading = useChatStore((s) => s.faqHeading);
  const setFaqHeading = useChatStore((s) => s.setFaqHeading);

  return (
    <>
      <SubHeading title={__('Text', 'smashballoon-wpchat-livechat-customer-support')} />
      <TextField
        label={__('Heading', 'smashballoon-wpchat-livechat-customer-support')}
        placeholder={__('Frequently Asked Questions', 'smashballoon-wpchat-livechat-customer-support')}
        name='heading'
        type='text'
        onChange={(value) => setFaqHeading(value)}
        value={faqHeading}
        as='input'
        layout='horizontal'
        variant='one'
        className='wpchat:mb-2'
      />
      <Separator className='wpchat:mt-6 wpchat:mb-3' variant='fullWidth' />
      <CTA
        title={__('Looking to edit Frequent Questions?', 'smashballoon-wpchat-livechat-customer-support')}
        description={__(
          'You can edit these questions from the Frequent Questions page.',
          'smashballoon-wpchat-livechat-customer-support',
        )}
        icon='edit'
        variation='one'
        onClick={() => navigate('/faqs')}
        buttonText={__('Go to Frequent Questions', 'smashballoon-wpchat-livechat-customer-support')}
      />
    </>
  );
}
