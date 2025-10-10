import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { useNavigate } from 'react-router';
import { __ } from '@wordpress/i18n';
import FaqCreateEdit from '@AC/Faq/FaqCreateEdit';
import { Button } from '@AC/ui/Button';
import useFaqsStore from '@DataStore/faqs/faqsStore';
import { Toast } from '@AC/ui/Toast';
import { HideOnMobile, HideOnDesktop } from '@Components/HideComponent';
import { useBodyBackground } from '@AH/useBodyBackground';

/**
 * FaqSingle component provides the interface for creating or editing a FAQ.
 *
 * @component
 * @returns {JSX.Element} The rendered FaqSingle component.
 */
export default function FaqSingle() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addFaq, editFaq } = useFaqsStore();
  const [faqData, setFaqData] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'default' });
  const [isSaving, setIsSaving] = useState(false);

  const mode = location.pathname.includes('/create') ? 'Create' : 'Edit';

  useBodyBackground('#fff');

  useEffect(() => {
    // Check if we came from a successful create operation
    if (location.state?.showSuccessMessage) {
      setToast({
        show: true,
        message: location.state.successMessage || __('Question saved successfully', 'smashballoon-wpchat-livechat-customer-support'),
        type: 'success'
      });
    }
  }, [location.state]);

  const handleSave = async () => {
    if (!faqData) {
      console.error('No FAQ data to save');
      return;
    }

    if (!faqData.question || !faqData.answer) {
      console.error('Question and answer are required');
      return;
    }

    setIsSaving(true);
    try {
      if (mode === 'Create') {
        const createdFaqId = await addFaq(faqData);
        if (createdFaqId) {
          // Navigate immediately to edit mode with success message
          navigate(`/faqs/edit/${createdFaqId}`, {
            replace: true,
            state: {
              showSuccessMessage: true,
              successMessage: __('Question saved successfully', 'smashballoon-wpchat-livechat-customer-support')
            }
          });
        }
      } else {
        await editFaq(id, faqData);
        setToast({ show: true, message: __('Question updated successfully', 'smashballoon-wpchat-livechat-customer-support'), type: 'success' });
      }
    } catch (error) {
      console.error('Error saving FAQ:', error);
      setToast({ show: true, message: __('[WPC-FAQ-008] Error saving FAQ data', 'smashballoon-wpchat-livechat-customer-support') + `: ${error?.message || error}`, type: 'error' });
    } finally {
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    }
  };

  function HeaderButtons() {
    return (
      <div className='wpchat:flex wpchat:gap-2'>
        <Button
          onPress={handleSave}
          isDisabled={isSaving || !faqData?.question || !faqData?.answer}
          isLoading={true === isSaving}
        >
          <HideOnMobile>{__('Save Changes', 'smashballoon-wpchat-livechat-customer-support')}</HideOnMobile>
          <HideOnDesktop>{__('Save', 'smashballoon-wpchat-livechat-customer-support')}</HideOnDesktop>
        </Button>
        <Button variant='secondary' onPress={() => navigate('/faqs')}>
          {__('Cancel', 'smashballoon-wpchat-livechat-customer-support')}
        </Button>
      </div>
    );
  }

  return (
    <>
      <FaqCreateEdit
        breadcrumb={[{ label: __('Frequent Question', 'smashballoon-wpchat-livechat-customer-support'), href: '/faqs' }, { label: mode }]}
        HeaderButtons={HeaderButtons}
        id={id}
        initialData={null}
        onDataChange={setFaqData}
      />
      <Toast
        show={toast.show}
        message={toast.message}
        onClose={() => setToast({ show: false, message: '', type: 'default' })}
        type={toast.type}
      />
    </>
  );
}
