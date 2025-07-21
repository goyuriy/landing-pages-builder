import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Button : React.FC<ButtonProps>
 * Strictly styled per user requirements.
 */
const Button: React.FC<ButtonProps> = ({
  children,
  className = '',
  disabled = false,
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`
        flex
        justify-end
        items-center
        w-[247px]
        h-[59px]
        p-0
        pl-[30px]
        pr-[17.943px]
        rounded-[52px]
        flex-shrink-0
        bg-[var(--primary-a,#E70000)]
        text-white
        border-0
        transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      style={{
        borderRadius: '52px',
        background: 'var(--primary-a, #E70000)',
        display: 'flex',
        width: '247px',
        height: '59px',
        padding: '0px 17.943px 0px 30px',
        justifyContent: 'flex-end',
        alignItems: 'center',
        flexShrink: 0,
        ...props.style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button; 