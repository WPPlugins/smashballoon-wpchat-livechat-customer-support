import { createRoot } from 'react-dom/client';
import { useEffect, useRef } from 'react';
import FrontendShadow from '@Frontend/Frontend';
import { chatSettingsInitializer } from '@FDataStore/Chat/chatStore';
import { cn } from '@Utils/cn';

/**
 * Renders the embedded frontend interface, typically used to display a simplified or
 * embedded version of the main UI. Accepts a custom class name for styling.
 * Used in Dashboard, Funnel preview, FAQ preview, Customizer, etc.
 *
 * @param {Object} props - The component props.
 * @param {string} props.className - Additional CSS class names for styling the component container.
 *
 * @returns {JSX.Element} The rendered EmbeddedFrontend component.
 */
export default function EmbeddedFrontend({className}) {
  const containerRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let isMounted = true;

    // Initialize and render
    const init = async () => {
      try {
        await chatSettingsInitializer();

        // Check if still mounted after async operation
        if (isMounted && containerRef.current) {
          rootRef.current = createRoot(containerRef.current);
          rootRef.current.render(<FrontendShadow />);
        }
      } catch (error) {
        console.error('Failed to initialize EmbeddedFrontend:', error);
      }
    };

    init();

    // Cleanup
    return () => {
      isMounted = false;

      // Unmount React root if it exists
      if (rootRef.current) {
        rootRef.current.unmount();
        rootRef.current = null;
      }
    };
  }, []);

  return <div className={cn('', className)} ref={containerRef} />;
}
