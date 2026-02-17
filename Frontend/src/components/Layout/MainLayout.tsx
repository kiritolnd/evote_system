import React, { FC, ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import styles from './MainLayout.module.css';

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className={styles['layout']}>
      <Header />
      <main className={styles['layout__content']}>{children}</main>
      <Footer />
    </div>
  );
};

export default MainLayout;
