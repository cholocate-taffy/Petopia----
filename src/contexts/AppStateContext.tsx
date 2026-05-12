import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { caregiverApi, orderApi } from '../services/api';

export type AppMode = 'owner' | 'caregiver';

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'alert' | 'confirm' | 'prompt';
  inputValue?: string;
  onConfirm?: (val?: string) => void;
  onClose?: () => void;
}

interface AppStateContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  addresses: string[];
  setAddresses: (addresses: string[]) => void;
  currentTrackingOrder: any;
  setCurrentTrackingOrder: (order: any) => void;
  hasActiveOrder: boolean;
  setHasActiveOrder: (has: boolean) => void;
  publishedOrder: any;
  setPublishedOrder: (order: any) => void;
  topCaregivers: any[];
  setTopCaregivers: (caregivers: any[]) => void;
  loadingCaregivers: boolean;
  setLoadingCaregivers: (loading: boolean) => void;
  ownerActiveOrder: any;
  setOwnerActiveOrder: (order: any) => void;
  isPetModalOpen: boolean;
  setIsPetModalOpen: (open: boolean) => void;
  editingPet: any;
  setEditingPet: (pet: any) => void;
  isRechargeModalOpen: boolean;
  setIsRechargeModalOpen: (open: boolean) => void;
  isEditProfileModalOpen: boolean;
  setIsEditProfileModalOpen: (open: boolean) => void;
  modal: ModalState;
  showAlert: (message: string, title?: string, onClose?: () => void) => void;
  showConfirm: (message: string, onConfirm: () => void, title?: string) => void;
  showPrompt: (message: string, onConfirm: (val: string) => void, defaultValue?: string, title?: string) => void;
  closeModal: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(() => {
    const saved = localStorage.getItem('petopia_mode');
    return (saved === 'caregiver' || saved === 'owner') ? saved : 'owner';
  });

  const [addresses, setAddresses] = useState<string[]>([]);
  const [currentTrackingOrder, setCurrentTrackingOrder] = useState<any>(null);
  const [hasActiveOrder, setHasActiveOrder] = useState(false);
  const [publishedOrder, setPublishedOrder] = useState<any>(null);
  const [topCaregivers, setTopCaregivers] = useState<any[]>([]);
  const [loadingCaregivers, setLoadingCaregivers] = useState(true);
  const [ownerActiveOrder, setOwnerActiveOrder] = useState<any>(null);
  const [isPetModalOpen, setIsPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<any>(null);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'alert',
    inputValue: ''
  });

  const setMode = useCallback((newMode: AppMode) => {
    setModeState(newMode);
    localStorage.setItem('petopia_mode', newMode);
  }, []);

  const showAlert = useCallback((message: string, title: string = '提示', onClose?: () => void) => {
    setModal({ isOpen: true, title, message, type: 'alert', onClose });
  }, []);

  const showConfirm = useCallback((message: string, onConfirm: () => void, title: string = '确认') => {
    setModal({ isOpen: true, title, message, type: 'confirm', onConfirm });
  }, []);

  const showPrompt = useCallback((message: string, onConfirm: (val: string) => void, defaultValue: string = '', title: string = '输入') => {
    setModal({ isOpen: true, title, message, type: 'prompt', inputValue: defaultValue, onConfirm });
  }, []);

  const closeModal = useCallback(() => {
    setModal(prev => ({ ...prev, isOpen: false, onClose: undefined }));
  }, []);

  useEffect(() => {
    if (mode !== 'owner') return;
    const loadCaregivers = async () => {
      try {
        const data = await caregiverApi.getAll();
        const certified = (data || []).filter((c: any) => c.certified === 1).slice(0, 4);
        setTopCaregivers(certified);
      } catch (e) {
        console.error('Failed to load caregivers:', e);
      } finally {
        setLoadingCaregivers(false);
      }
    };
    loadCaregivers();
  }, [mode]);

  useEffect(() => {
    if (mode !== 'owner') return;
    const loadOwnerActiveOrder = async () => {
      try {
        const orders = await orderApi.getAll('owner', 'all');
        const active = (orders || []).find((o: any) => o.status !== 'completed' && o.status !== 'cancelled');
        setOwnerActiveOrder(active || null);
      } catch (e) {
        console.error('Failed to load owner active order:', e);
      }
    };
    loadOwnerActiveOrder();
  }, [mode, publishedOrder]);

  return (
    <AppStateContext.Provider
      value={{
        mode,
        setMode,
        addresses,
        setAddresses,
        currentTrackingOrder,
        setCurrentTrackingOrder,
        hasActiveOrder,
        setHasActiveOrder,
        publishedOrder,
        setPublishedOrder,
        topCaregivers,
        setTopCaregivers,
        loadingCaregivers,
        setLoadingCaregivers,
        ownerActiveOrder,
        setOwnerActiveOrder,
        isPetModalOpen,
        setIsPetModalOpen,
        editingPet,
        setEditingPet,
        isRechargeModalOpen,
        setIsRechargeModalOpen,
        isEditProfileModalOpen,
        setIsEditProfileModalOpen,
        modal,
        showAlert,
        showConfirm,
        showPrompt,
        closeModal,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

export default AppStateContext;