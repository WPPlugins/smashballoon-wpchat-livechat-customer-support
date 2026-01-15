import React from 'react';

/**
 * ChatSubSection component represents a subsection within the chat interface.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - The content to be rendered inside the subsection.
 * @param {Function} [props.onClick] - Optional click handler function.
 *
 * @returns {JSX.Element} The rendered ChatSubSection component.
 */
export default function ChatSubSection({ children, onClick }) {
  return (
    <div
      className='wpchat:relative wpchat:mb-3 wpchat:cursor-pointer wpchat:rounded-lg wpchat:bg-widget-card-bg wpchat:p-5 wpchat:pe-5 wpchat:text-start wpchat:shadow-md'
      onClick={onClick}
      {...(onClick && { role: 'button', tabIndex: 0 })}
    >
      {children}
    </div>
  );
}
