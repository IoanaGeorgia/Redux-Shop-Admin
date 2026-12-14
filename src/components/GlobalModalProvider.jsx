"use client";

import React, { createContext, useContext, useState } from "react";

const ModalContext = createContext(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) throw new Error("useModal must be used within GlobalModalProvider");
  return context;
};

export const GlobalModalProvider = ({ children }) => {
  const [modalContent, setModalContent] = useState(null);

  const openModal = (content) => setModalContent(content);
  const closeModal = () => setModalContent(null);

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}

      {modalContent && (
        <div className="global-modal-overlay" onClick={closeModal}>
          <div className="global-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="global-modal-close" onClick={closeModal}>
              &times;
            </button>
            {modalContent}
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};