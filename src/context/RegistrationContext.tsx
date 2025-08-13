'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface RegistrationContextType {
  adminToken: string | null;
  userId: string | null;
  associationData: any | null;
  setAdminCredentials: (token: string | null, userId: string | null) => void;
  setAssociationData: (data: any) => void;
  clearData: () => void;
}

const RegistrationContext = createContext<RegistrationContextType | undefined>(undefined);

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [associationData, setAssociationDataState] = useState<any | null>(null);

  const setAdminCredentials = (token: string | null, userId: string | null) => {
    if (token && userId) {
      setAdminToken(token);
      setUserId(userId);
      
      // Store in session storage as well for persistence through page refreshes
      sessionStorage.setItem('admin_token', token);
      sessionStorage.setItem('user_id', userId);
    }
  };

  const setAssociationData = (data: any) => {
    console.log('Setting association data in context:', data);
    
    // Process the data to ensure it's in the expected format for the success page
    let processedData = data;
    
    // If we received the raw API response with page_data structure, extract the needed fields
    if (data.page_data) {
      processedData = {
        page_id: data.page_data.page_id,
        page_name: data.page_data.page_name,
        name: data.page_data.name || data.page_data.page_title,
        description: data.page_data.page_description || data.page_data.about,
        url: data.page_data.url,
        category: data.page_data.category,
        sub_category: data.page_data.page_sub_category,
        avatar: data.page_data.avatar,
        cover: data.page_data.cover
      };
    }
    
    // Set the processed data in state
    setAssociationDataState(processedData);
    
    // Store in session storage
    try {
      sessionStorage.setItem('association_data', JSON.stringify(processedData));
    } catch (e) {
      console.error('Failed to store association data in session storage:', e);
    }
  };

  const clearData = () => {
    setAdminToken(null);
    setUserId(null);
    setAssociationDataState(null);
    sessionStorage.removeItem('admin_token');
    sessionStorage.removeItem('user_id');
    sessionStorage.removeItem('association_data');
  };

  // Initialize from session storage on first render (client-side only)
  React.useEffect(() => {
    const storedToken = sessionStorage.getItem('admin_token');
    const storedUserId = sessionStorage.getItem('user_id');
    const storedAssociationData = sessionStorage.getItem('association_data');

    if (storedToken) setAdminToken(storedToken);
    if (storedUserId) setUserId(storedUserId);
    if (storedAssociationData) {
      try {
        setAssociationDataState(JSON.parse(storedAssociationData));
      } catch (e) {
        console.error('Failed to parse stored association data');
      }
    }
  }, []);

  return (
    <RegistrationContext.Provider
      value={{
        adminToken,
        userId,
        associationData,
        setAdminCredentials,
        setAssociationData,
        clearData
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistration() {
  const context = useContext(RegistrationContext);
  if (context === undefined) {
    throw new Error('useRegistration must be used within a RegistrationProvider');
  }
  return context;
}