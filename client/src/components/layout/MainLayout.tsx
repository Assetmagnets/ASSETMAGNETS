import { useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import Header from './Header';
import Footer from './Footer';
import ChatWidget from '../chatbot/ChatWidget';

export default function MainLayout() {
  const mainRef = useRef<HTMLElement>(null);
  useSectionReveal(mainRef);

  return (
    <div className="site-shell min-h-screen bg-white flex flex-col">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Header />
      <main ref={mainRef} id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
