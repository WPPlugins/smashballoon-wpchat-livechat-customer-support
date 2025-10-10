import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@Utils/cn';

const placements = {
  top: 'wpchat:bottom-full wpchat:mb-3 wpchat:left-1/2 wpchat:-translate-x-1/2',
  bottom: 'wpchat:top-full wpchat:mt-3 wpchat:left-1/2 wpchat:-translate-x-1/2',
  left: 'wpchat:right-full wpchat:mr-3 wpchat:top-1/2 wpchat:-translate-y-1/2',
  right: 'wpchat:left-full wpchat:ml-3 wpchat:top-1/2 wpchat:-translate-y-1/2',
};

const arrows = {
  top: 'wpchat:top-full wpchat:left-1/2 wpchat:-translate-x-1/2 wpchat:border-t-white wpchat:border-x-transparent wpchat:border-b-0',
  bottom:
    'wpchat:bottom-full wpchat:left-1/2 wpchat:-translate-x-1/2 wpchat:border-b-white wpchat:border-x-transparent wpchat:border-t-0',
  left: 'wpchat:left-full wpchat:top-1/2 wpchat:-translate-y-1/2 wpchat:border-l-white wpchat:border-y-transparent wpchat:border-r-0',
  right:
    'wpchat:right-full wpchat:top-1/2 wpchat:-translate-y-1/2 wpchat:border-r-white wpchat:border-y-transparent wpchat:border-l-0',
};

const slideOffsets = {
  top: { y: 4, x: 0 },
  bottom: { y: -4, x: 0 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
};

/**
 * ContentTooltip
 * Shows a tooltip on hover with smooth motion animation.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Element triggering the tooltip.
 * @param {React.ReactNode} props.content - Tooltip content.
 * @param {'top'|'bottom'|'left'|'right'} [props.placement='top'] - Tooltip position.
 * @param {string} [props.className] - Additional classes for tooltip container.
 */
export default function ContentTooltip({ children, content, placement = 'top', className }) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef(null);

  const handleMouse = (show) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (show) setIsVisible(true);
    else timeoutRef.current = setTimeout(() => setIsVisible(false), 150);
  };

  return (
    <div
      className='wpchat:relative wpchat:inline-block'
      onMouseEnter={() => handleMouse(true)}
      onMouseLeave={() => handleMouse(false)}
      tabIndex={0}
      aria-describedby='tooltip'
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            id='tooltip'
            role='tooltip'
            initial={{
              opacity: 0,
              scale: 0.95,
              ...slideOffsets[placement],
            }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, ...slideOffsets[placement] }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn('wpchat:absolute wpchat:z-50', placements[placement], className)}
          >
            <div className='wpchat:relative wpchat:min-w-[320px] wpchat:rounded-sm wpchat:bg-white wpchat:p-3 wpchat:shadow-md'>
              {content}
              <div
                className={cn(
                  'wpchat:absolute wpchat:h-0 wpchat:w-0 wpchat:border-[6px]',
                  arrows[placement],
                )}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
