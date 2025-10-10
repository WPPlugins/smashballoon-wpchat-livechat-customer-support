import React from 'react';
import { Switch as AriaSwitch } from 'react-aria-components';
import { tv } from 'tailwind-variants';
import { composeTailwindRenderProps, focusRing } from './utils';

const track = tv({
  extend: focusRing,
  base: 'wpchat:flex wpchat:h-4 wpchat:w-7 wpchat:shrink-0 wpchat:cursor-default wpchat:items-center wpchat:rounded-full wpchat:border wpchat:border-transparent wpchat:px-px wpchat:shadow-inner wpchat:transition wpchat:duration-200 wpchat:ease-in-out',
  variants: {
    isSelected: {
      false: 'group-pressed:wpchat:bg-gray-500 wpchat:bg-gray-400',
      true: 'group-pressed:wpchat:bg-gray-800 wpchat:bg-wp-light-blue-500',
    },
    isDisabled: {
      true: 'forced-colors:wpchat:group-selected wpchat:bg-gray-200',
    },
  },
  compoundVariants: [
    {
      isSelected: true,
      isDisabled: true,
      className: 'wpchat:bg-[#B6DDAD]',
    },
  ],
});

const handle = tv({
  base: 'wpchat:h-3 wpchat:w-3 wpchat:transform wpchat:rounded-full wpchat:bg-white wpchat:shadow-xs wpchat:outline wpchat:outline-1 wpchat:-outline-offset-1 wpchat:outline-transparent wpchat:transition wpchat:duration-200 wpchat:ease-in-out',
  variants: {
    isSelected: {
      false: 'wpchat:translate-x-0',
      true: 'wpchat:translate-x-[100%]',
    },
    isDisabled: {
      true: 'forced-colors:wpchat:outline-[GrayText]',
    },
  },
});

export function Switch({ children, ...props }) {
  return (
    <AriaSwitch
      {...props}
      className={composeTailwindRenderProps(
        props.className,
        'wpchat:group disabled:wpchat:text-gray-300 forced-colors:wpchat:disabled wpchat:flex wpchat:items-center wpchat:gap-5 wpchat:text-sm wpchat:text-gray-800 wpchat:transition',
      )}
    >
      {(renderProps) => (
        <>
          {children}
          <div className={track(renderProps)}>
            <span className={handle(renderProps)} />
          </div>
        </>
      )}
    </AriaSwitch>
  );
}
