import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import HomePage from './pages/HomePage';
import ElectionDetails from './pages/ElectionDetails';
import './App.css';
import { UIProvider, useUI } from './contexts/UIContext';
import Modal from './components/common/Modal/Modal';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';

const ModalHost: React.FC = () => {
  const { loginModalOpen, closeLogin, registerModalOpen, closeRegister } = useUI();
  return (
    <>
      <Modal isOpen={loginModalOpen} onClose={closeLogin}>
        <LoginForm />
      </Modal>
      <Modal isOpen={registerModalOpen} onClose={closeRegister}>
        <RegisterForm />
      </Modal>
    </>
  );
};

const App: React.FC = () => {
  return (
    <UIProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/elections" element={<HomePage />} />
            <Route path="/elections/:id" element={<ElectionDetails />} />
          </Routes>
        </MainLayout>
        <ModalHost />
      </BrowserRouter>
    </UIProvider>
  );
};

export default App;
