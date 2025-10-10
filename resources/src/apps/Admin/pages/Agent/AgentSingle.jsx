import React, { useEffect, useState } from 'react';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { useLocation, useNavigate, useParams } from 'react-router';
import { __ } from '@wordpress/i18n';
import AgentCreateEdit from '@AC/Agent/AgentCreateEdit';
import { Button } from '@AC/ui/Button';
import { Toast } from '@AC/ui/Toast';
import { useBodyBackground } from '@AH/useBodyBackground';
import { HideOnDesktop, HideOnMobile } from '@Components/HideComponent';
import useAgentsStore from '@DataStore/agents/agentsStore';

/**
 * AgentSingle component handles both creating and editing agents.
 * Dynamically adjusts based on the URL path (agents/create or agents/edit).
 *
 * @component
 * @returns {JSX.Element} The rendered AgentSingle component.
 */
export default function AgentSingle() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addAgent, editAgent } = useAgentsStore();
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({ show: false, message: '' });
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = location.pathname.includes('/edit/');

  useBodyBackground('#fff');

  useEffect(() => {
    // Check if we came from a successful create operation
    if (location.state?.showSuccessMessage) {
      setToast({
        show: true,
        message: location.state.successMessage || __('Agent saved successfully', 'smashballoon-wpchat-livechat-customer-support'),
      });
    }
  }, [location.state]);

  const handleSave = async (agentData) => {
    const validationErrors = {};
    setIsSaving(true);

    if (!agentData.name || agentData.name.trim() === '') {
      validationErrors.name = __(
        'Agent name is required.',
        'smashballoon-wpchat-livechat-customer-support',
      );
    }

    if (!agentData.platforms.whatsapp || !isValidPhoneNumber(agentData.platforms.whatsapp)) {
      validationErrors.whatsapp = __(
        'A valid phone number with country code is required.',
        'smashballoon-wpchat-livechat-customer-support',
      );
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSaving(false);
      return;
    }

    setErrors({});
    try {
      if (isEdit) {
        await editAgent(slug, agentData);
        setToast({
          show: true,
          message: __('Agent updated successfully', 'smashballoon-wpchat-livechat-customer-support'),
        });
      } else {
        const createdAgentId = await addAgent(agentData);
        if (createdAgentId) {
          // Transition to edit mode by navigating to the edit URL
          navigate(`/agents/edit/${createdAgentId}`, {
            replace: true,
            state: {
              showSuccessMessage: true,
              successMessage: __('Agent saved successfully', 'smashballoon-wpchat-livechat-customer-support')
            }
          });
        }
      }
    } catch (error) {
      console.error('Error saving agent data:', error);
      setToast({
        show: true,
        message: __('[WPC-AGT-007] Error saving agent data', 'smashballoon-wpchat-livechat-customer-support') + `: ${error}`,
        type: 'error'
      });
    } finally {
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    }
  };

  const HeaderButtons = ({ agentData }) => (
    <div className='wpchat:flex wpchat:gap-2'>
      <Button
        onPress={() => handleSave(agentData)}
        variant='primary'
        isPending={isSaving}
        isLoading={true === isSaving}
      >
        <HideOnMobile>{__('Save Changes', 'smashballoon-wpchat-livechat-customer-support')}</HideOnMobile>
        <HideOnDesktop>{__('Save', 'smashballoon-wpchat-livechat-customer-support')}</HideOnDesktop>
      </Button>
      <Button variant='secondary' onPress={() => navigate('/agents')}>
        {__('Cancel', 'smashballoon-wpchat-livechat-customer-support')}
      </Button>
    </div>
  );

  return (
    <>
      <AgentCreateEdit
        slug={isEdit ? slug : undefined} // Pass slug only for edit mode.
        breadcrumb={[
          { label: __('Agents', 'smashballoon-wpchat-livechat-customer-support'), href: '/agents' },
          {
            label: isEdit
              ? __('Edit', 'smashballoon-wpchat-livechat-customer-support')
              : __('Create', 'smashballoon-wpchat-livechat-customer-support'),
          },
        ]}
        HeaderButtons={(props) => <HeaderButtons {...props} />}
        errors={errors}
        setErrors={setErrors}
      />
      <Toast
        show={toast.show}
        message={toast.message}
        onClose={() => setToast({ show: false, message: '' })}
      />
    </>
  );
}
