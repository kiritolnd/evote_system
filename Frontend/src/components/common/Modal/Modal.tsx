import React from 'react';
import styles from './Modal.module.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className={styles['modal__overlay']} onClick={onClose} aria-modal="true" role="dialog">
      <div className={styles['modal__container']} onClick={(e) => e.stopPropagation()}>
        <button className={styles['modal__close']} aria-label="Cerrar" onClick={onClose}>
          ×
        </button>
        <div className={styles['modal__content']}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
