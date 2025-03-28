import React, { ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  maxWidth = 'max-w-md'
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`bg-white dark:bg-background-dark rounded-lg shadow-xl p-6 ${maxWidth} w-full border border-border/30 dark:border-border-dark`}>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">{title}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 dark:text-text-secondary-dark hover:text-gray-500 dark:hover:text-text-secondary-dark"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
