/**
 * Email validation utility
 * @param {string} email - Email address to validate
 * @returns {boolean} - Returns true if email is valid, false otherwise
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Phone validation utility (for potential future use)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} - Returns true if phone has basic valid format
 */
export const isValidPhone = (phone) => {
  if (!phone || typeof phone !== 'string') {
    return false;
  }
  
  // Basic phone validation - adjust regex as needed
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
  return phoneRegex.test(phone.trim()) && phone.trim().length >= 10;
};