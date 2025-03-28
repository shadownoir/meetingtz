import React, { useState, useEffect } from 'react';
import Modal from '../shared/Modal';

interface EditConfigNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newName: string) => void;
  currentName: string;
  configId: string;
}

const EditConfigNameModal: React.FC<EditConfigNameModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentName,
  configId
}) => {
  const [name, setName] = useState(currentName);
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setIsValid(true);
      setErrorMessage('');
    }
  }, [isOpen, currentName]);
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    
    // Validate name
    if (!value.trim()) {
      setIsValid(false);
      setErrorMessage('Configuration name cannot be empty');
    } else {
      setIsValid(true);
      setErrorMessage('');
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isValid && name.trim()) {
      onSave(name.trim());
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Configuration Name">
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="config-name" className="block text-text-primary dark:text-text-primary-dark mb-2">
            Configuration Name
          </label>
          <input
            id="config-name"
            type="text"
            value={name}
            onChange={handleNameChange}
            className={`w-full p-2 border ${!isValid ? 'border-error dark:border-error-dark' : 'border-border dark:border-border-dark'} rounded-md bg-background dark:bg-background-dark/70 text-text-primary dark:text-text-primary-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light`}
            placeholder="Enter configuration name"
            autoFocus
          />
          {!isValid && (
            <p className="mt-1 text-sm text-error dark:text-error-dark">{errorMessage}</p>
          )}
        </div>
        
        <div className="flex justify-end space-x-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-border dark:border-border-dark rounded-md text-text-primary dark:text-text-primary-dark hover:bg-background/80 dark:hover:bg-background-dark/80 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isValid}
            className="px-4 py-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white rounded-md transition-colors disabled:opacity-50"
          >
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditConfigNameModal;
