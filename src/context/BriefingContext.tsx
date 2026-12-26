'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface BriefingContextType {
  isOpen: boolean;
  title: string;
  contextText: string;
  openModal: (title: string, contextText?: string) => void;
  closeModal: () => void;
}

const BriefingContext = createContext<BriefingContextType>({
  isOpen: false,
  title: 'Book Enterprise Briefing',
  contextText: '',
  openModal: () => {},
  closeModal: () => {},
});

export function BriefingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('Book Enterprise Briefing');
  const [contextText, setContextText] = useState('');
  const router = useRouter();

  // Preserve compatibility with legacy #/ hash URLs
  useEffect(() => {
    const syncHashRoute = () => {
      const h = window.location.hash;
      if (h && h.startsWith('#/')) {
        const clean = h.slice(1);
        router.push(clean);
      }
    };
    syncHashRoute();
    window.addEventListener('hashchange', syncHashRoute);
    return () => window.removeEventListener('hashchange', syncHashRoute);
  }, [router]);

  const openModal = (modalTitle: string, ctx = '') => {
    setTitle(modalTitle || 'Book Enterprise Briefing');
    setContextText(ctx);
    setIsOpen(true);
  };

  const closeModal = () => setIsOpen(false);

  return (
    <BriefingContext.Provider value={{ isOpen, title, contextText, openModal, closeModal }}>
      {children}
    </BriefingContext.Provider>
  );
}

export function useBriefing() {
  return useContext(BriefingContext);
}
