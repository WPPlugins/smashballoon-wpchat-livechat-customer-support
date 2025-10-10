import { makeFrontendRequest } from '@Utils/apiHelper';

/**
 * Get platform redirection link.
 *
 * @param {string} platform The platform to get the link for.
 * @param {string} [customText=''] Custom text to include in the link.
 * @param {string} [pdfFile=''] URL of PDF file to include.
 * @param {string} [source='chat'] Source tracking parameter (e.g., 'funnel', 'chat').
 * @param {string|number|null} [funnelId=null] Funnel ID if source is funnel.
 * @returns {Promise<Object>} The platform link data.
 */
export const getPlatformLink = async (platform, customText = '', pdfFile = '', source = 'chat', funnelId = null) => {
	try {
		const data = { 
			platform, 
			customText, 
			pdfFile,
			source // Include source for backend tracking
		};
		
		// Include funnel_id if provided
		if (funnelId) {
			data.funnel_id = funnelId;
		}
		
		const response = await makeFrontendRequest('chatbot', {
			method: 'POST',
			data
		});

		if (!response?.success) {
			throw new Error(response?.message || 'Failed to get platform link');
		}

		return response;
	} catch (error) {
		throw error;
	}
};
