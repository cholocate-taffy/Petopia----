import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link, Outlet } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { useAppState } from '../contexts/AppStateContext';

import { Home, Users, ShoppingBag, MessageCircle, User } from 'lucide-react';
import { cn } from '../lib/utils';

import { Button } from '../components/ui/Button';
import { CustomModal } from '../components/ui/CustomModal';
import { Sidebar } from '../components/layout/Sidebar';
import { CaregiverSidebar } from '../components/layout/CaregiverSidebar';
import { AddPetModal } from '../components/modals/AddPetModal';
import { RechargeModal } from '../components/modals/RechargeModal';

import { LoginPage } from '../pages/auth/LoginPage';
import { OnboardingPage } from '../pages/auth/OnboardingPage';
import { OwnerHomeScreen } from '../pages/owner/HomePage';
import { OwnerOrdersScreen } from '../pages/owner/OrdersPage';
import { OwnerOrderDetailScreen } from '../pages/owner/OrderDetailPage';
import { OwnerProfileScreen } from '../pages/owner/ProfilePage';
import { AddressManagementScreen } from '../pages/owner/AddressesPage';
import { OwnerCertificationScreen } from '../pages/owner/CertificationPage';
import { CaregiverHomeScreen } from '../pages/caregiver/HomePage';
import { CaregiverOrdersScreen } from '../pages/caregiver/OrdersPage';
import { CaregiverOrderDetailScreen } from '../pages/caregiver/OrderDetailPage';
import { CaregiverProfileScreen } from '../pages/caregiver/ProfilePage';
import { CaregiverCertificationScreen } from '../pages/caregiver/CertificationPage';
import { ConsultationPage } from '../pages/common/ConsultationPage';
import { CommunityPage } from '../pages/common/CommunityPage';
import { ShopPage } from '../pages/common/ShopPage';
import { AdminPage } from '../pages/common/AdminPage';
import { MessagesPage } from '../pages/common/MessagesPage';
import { BookingPage } from '../pages/common/BookingPage';
import { SavingPage } from '../pages/common/SavingPage';
import { TrackingPage } from '../pages/common/TrackingPage';
import { CharityPage } from '../pages/common/CharityPage';

import { orderApi, walletApi, userApi, petApi } from '../services/api';

function OwnerLayout() {
  const { pets, refreshPets, refreshUser, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    addresses,
    setAddresses,
    ownerActiveOrder,
    isPetModalOpen,
    setIsPetModalOpen,
    editingPet,
    setEditingPet,
    isRechargeModalOpen,
    setIsRechargeModalOpen,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
    showAlert,
    showConfirm,
    showPrompt,
    modal,
    closeModal,
    publishedOrder,
    setPublishedOrder,
    topCaregivers,
    loadingCaregivers,
  } = useAppState();

  useEffect(() => {
    if (user?.addresses) {
      setAddresses(user.addresses);
    }
  }, [user?.addresses, setAddresses]);

  const handleSavePet = async (petData: any, isEdit: boolean = false, petId?: string): Promise<boolean> => {
    try {
      if (isEdit && petId) {
        await petApi.update(petId, petData);
      } else {
        await petApi.create(petData);
      }
      await refreshPets();
      return true;
    } catch (error) {
      console.error('Save pet failed:', error);
      return false;
    }
  };

  const handleDeletePet = (petId: string) => {
    showConfirm('确定要删除这个宠物档案吗？相关数据可能丢失。', async () => {
      try {
        await petApi.delete(petId);
        await refreshPets();
        setIsPetModalOpen(false);
        setEditingPet(null);
      } catch (error) {
        console.error('Delete pet failed:', error);
      }
    });
  };

  const handleRecharge = async (amount: number): Promise<boolean> => {
    try {
      await walletApi.recharge(amount);
      await refreshUser();
      setIsRechargeModalOpen(false);
      return true;
    } catch (error) {
      console.error('Recharge failed:', error);
      return false;
    }
  };

  const handleUpdateAddresses = async (newAddresses: string[]) => {
    try {
      await userApi.updateAddresses(user!.id, newAddresses);
      setAddresses(newAddresses);
    } catch (error) {
      console.error('Update addresses failed:', error);
    }
  };

  const isLoginPage = location.pathname === '/login';

  const handlePublishOrder = async (orderData: any, isSaving: boolean = false) => {
    try {
      const createdOrder = await orderApi.create(orderData);
      const displayOrder = {
        id: createdOrder.id,
        title: isSaving
          ? `[${orderData.petNames.length}只] 寄养服务`
          : `[${orderData.petNames.length}只] ${createdOrder.serviceType === 'walk' ? '代遛' : '喂养'}服务`,
        type: isSaving ? '宠物店寄养' : (createdOrder.isHoliday ? '法定假日急单' : '最新发布'),
        price: `¥${createdOrder.totalPrice.toFixed(2)}`,
        time: new Date(orderData.scheduledTime).toLocaleString(),
        tags: isSaving
          ? ['寄养订单', orderData.address?.substring(0, 4) + '...']
          : [createdOrder.isHoliday ? '溢价单' : '常规单', orderData.address.substring(0, 4) + '...'],
        ...createdOrder
      };
      setPublishedOrder(displayOrder);
      showAlert(
        isSaving ? '寄养订单发布成功！' : '订单发布成功！系统已依据混合计价模型核算总价并推送接单大厅。',
        '提示',
        () => navigate('/owner')
      );
    } catch (error) {
      console.error('Create order failed:', error);
      showAlert('订单创建失败，请重试');
    }
  };

  const ownerNavItems = [
    { path: '/owner', icon: Home, label: '首页' },
    { path: '/owner/community', icon: Users, label: '社区' },
    { path: '/owner/shop', icon: ShoppingBag, label: '商店' },
    { path: '/owner/messages', icon: MessageCircle, label: '消息' },
    { path: '/owner/profile', icon: User, label: '我的' },
  ];

  return (
    <div className="min-h-screen bg-surface">
      {!isLoginPage && <Sidebar />}

      <main className={`${isLoginPage ? '' : 'md:ml-64'} pt-8 pb-32 px-6 ${isLoginPage ? '' : 'md:px-12'} min-h-screen`}>
        <Outlet context={{
          pets,
          user,
          addresses,
          ownerActiveOrder,
          topCaregivers,
          loadingCaregivers,
          isPetModalOpen,
          editingPet,
          isRechargeModalOpen,
          isEditProfileModalOpen,
          showAlert,
          showConfirm,
          showPrompt,
          navigate,
          handleSavePet,
          handleRecharge,
          handleUpdateAddresses,
          handlePublishOrder,
          refreshPets,
          refreshUser,
          setIsPetModalOpen,
          setEditingPet,
          setIsRechargeModalOpen,
          setIsEditProfileModalOpen,
          userApi,
        }} />
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 md:hidden glass rounded-t-[2.5rem] shadow-lg">
        {ownerNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center p-2 transition-all",
              location.pathname === item.path
                ? "text-secondary"
                : "text-on-surface-variant/60"
            )}
          >
            <item.icon size={24} />
            <span className="text-[10px] uppercase tracking-widest mt-1 font-bold">{item.label}</span>
          </Link>
        ))}
      </nav>

      <CustomModal
        isOpen={modal.isOpen}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        inputValue={modal.inputValue}
        zIndex={150}
        onClose={() => {
          const callback = modal.onClose;
          closeModal();
          if (callback) callback();
        }}
        onConfirm={modal.onConfirm}
      />

      <AddPetModal
        isOpen={isPetModalOpen}
        onClose={() => { setIsPetModalOpen(false); setEditingPet(null); }}
        existingPets={pets}
        editingPet={editingPet}
        onSave={(petData, isEdit, petId) => {
          handleSavePet(petData, isEdit, petId);
          setIsPetModalOpen(false);
          setEditingPet(null);
        }}
        onDeletePet={handleDeletePet}
      />

      <RechargeModal
        isOpen={isRechargeModalOpen}
        onClose={() => setIsRechargeModalOpen(false)}
        onRecharge={handleRecharge}
        currentBalance={user?.walletBalance || 0}
      />
    </div>
  );
}

function CaregiverLayout() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    currentTrackingOrder,
    setCurrentTrackingOrder,
    hasActiveOrder,
    setHasActiveOrder,
    modal,
    showAlert,
    showPrompt,
    closeModal,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
  } = useAppState();

  const isLoginPage = location.pathname === '/login';

  const handleAcceptOrder = async (orderId: string) => {
    try {
      const acceptedOrder = await orderApi.accept(orderId);
      setHasActiveOrder(true);
      setCurrentTrackingOrder(acceptedOrder);
      showAlert(
        '接单成功！已开启工作模式，准备进入SOP打卡流程。',
        '提示',
        () => navigate('/caregiver/orders')
      );
    } catch (error) {
      console.error('Accept order failed:', error);
      showAlert('接单失败，请重试');
    }
  };

  const handleUpdateSOP = async (orderId: string, stage: string) => {
    if (!orderId) return;
    try {
      const updated = await orderApi.updateSOPStage(orderId, stage);
      if (currentTrackingOrder?.id === orderId) {
        setCurrentTrackingOrder({ ...currentTrackingOrder, ...updated });
      }
    } catch (error) {
      throw error;
    }
  };

  const handleCompleteOrder = async () => {
    if (!currentTrackingOrder?.id) return;
    try {
      await orderApi.complete(currentTrackingOrder.id);
      setCurrentTrackingOrder(null);
      setHasActiveOrder(false);
      showAlert('服务已完成，感谢使用 Petopia！', '提示', () => navigate('/caregiver'));
    } catch (error) {
      showAlert('完成订单失败，请重试');
    }
  };

  const caregiverNavItems = [
    { path: '/caregiver', icon: Home, label: '首页' },
    { path: '/caregiver/messages', icon: MessageCircle, label: '消息' },
    { path: '/caregiver/profile', icon: User, label: '我的' },
  ];

  return (
    <div className="min-h-screen bg-surface">
      {!isLoginPage && <CaregiverSidebar />}

      <main className={`${isLoginPage ? '' : 'md:ml-64'} pt-8 pb-32 px-6 ${isLoginPage ? '' : 'md:px-12'} min-h-screen`}>
        <Outlet context={{
          user,
          currentTrackingOrder,
          hasActiveOrder,
          showAlert,
          showPrompt,
          navigate,
          handleAcceptOrder,
          handleUpdateSOP,
          handleCompleteOrder,
          refreshUser,
          isEditProfileModalOpen,
          setIsEditProfileModalOpen,
          userApi,
        }} />
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 md:hidden glass rounded-t-[2.5rem] shadow-lg">
        {caregiverNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center p-2 transition-all",
              location.pathname === item.path
                ? "text-secondary"
                : "text-on-surface-variant/60"
            )}
          >
            <item.icon size={24} />
            <span className="text-[10px] uppercase tracking-widest mt-1 font-bold">{item.label}</span>
          </Link>
        ))}
      </nav>

      <CustomModal
        isOpen={modal.isOpen}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        inputValue={modal.inputValue}
        zIndex={150}
        onClose={() => {
          const callback = modal.onClose;
          closeModal();
          if (callback) callback();
        }}
        onConfirm={modal.onConfirm}
      />
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, pets } = useAuth();
  const { mode } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    } else if (mode === 'owner' && pets.length === 0 && location.pathname.startsWith('/owner')) {
      navigate('/onboarding', { replace: true });
    } else if (mode === 'owner' && pets.length > 0 && location.pathname === '/onboarding') {
      navigate('/owner', { replace: true });
    }
  }, [isAuthenticated, isLoading, pets.length, mode, navigate, location.pathname]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return <>{children}</>;
}

function RoleGuard({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  const { mode } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    const isCaregiverPath = location.pathname.startsWith('/caregiver');
    const isOwnerPath = location.pathname.startsWith('/owner');

    if (mode === 'caregiver' && isOwnerPath) {
      navigate('/caregiver', { replace: true });
    }
    if (mode === 'owner' && isCaregiverPath) {
      navigate('/owner', { replace: true });
    }
  }, [mode, isLoading, location.pathname, navigate]);

  return <>{children}</>;
}

export default function AppRoutes() {
  const { user, isAuthenticated, isLoading, pets, login, wechatLogin, logout, refreshPets, refreshUser } = useAuth();
  const navigate = useNavigate();
  const {
    setMode,
    addresses,
    setAddresses,
    ownerActiveOrder,
    setOwnerActiveOrder,
    publishedOrder,
    setPublishedOrder,
    currentTrackingOrder,
    setCurrentTrackingOrder,
    hasActiveOrder,
    setHasActiveOrder,
    isPetModalOpen,
    setIsPetModalOpen,
    editingPet,
    setEditingPet,
    isRechargeModalOpen,
    setIsRechargeModalOpen,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
    showAlert,
    showConfirm,
    showPrompt,
    topCaregivers,
    setTopCaregivers,
    loadingCaregivers,
    setLoadingCaregivers,
  } = useAppState();

  useEffect(() => {
    if (user?.addresses) {
      setAddresses(user.addresses);
    }
  }, [user?.addresses, setAddresses]);

  const handleSavePet = async (petData: any, isEdit: boolean = false, petId?: string): Promise<boolean> => {
    try {
      if (isEdit && petId) {
        await petApi.update(petId, petData);
      } else {
        await petApi.create(petData);
      }
      await refreshPets();
      return true;
    } catch (error) {
      console.error('Save pet failed:', error);
      return false;
    }
  };

  const handleRecharge = async (amount: number): Promise<boolean> => {
    try {
      await walletApi.recharge(amount);
      await refreshUser();
      setIsRechargeModalOpen(false);
      return true;
    } catch (error) {
      console.error('Recharge failed:', error);
      return false;
    }
  };

  const handleUpdateAddresses = async (newAddresses: string[]) => {
    try {
      await userApi.updateAddresses(user!.id, newAddresses);
      setAddresses(newAddresses);
    } catch (error) {
      console.error('Update addresses failed:', error);
    }
  };

  const handlePublishOrder = async (orderData: any, isSaving: boolean = false) => {
    try {
      const createdOrder = await orderApi.create(orderData);
      const displayOrder = {
        id: createdOrder.id,
        title: isSaving
          ? `[${orderData.petNames.length}只] 寄养服务`
          : `[${orderData.petNames.length}只] ${createdOrder.serviceType === 'walk' ? '代遛' : '喂养'}服务`,
        type: isSaving ? '宠物店寄养' : (createdOrder.isHoliday ? '法定假日急单' : '最新发布'),
        price: `¥${createdOrder.totalPrice.toFixed(2)}`,
        time: new Date(orderData.scheduledTime).toLocaleString(),
        tags: isSaving
          ? ['寄养订单', orderData.address?.substring(0, 4) + '...']
          : [createdOrder.isHoliday ? '溢价单' : '常规单', orderData.address.substring(0, 4) + '...'],
        ...createdOrder
      };
      setPublishedOrder(displayOrder);
      showAlert(
        isSaving ? '寄养订单发布成功！' : '订单发布成功！系统已依据混合计价模型核算总价并推送接单大厅。',
        '提示',
        () => navigate('/owner')
      );
    } catch (error) {
      console.error('Create order failed:', error);
      showAlert('订单创建失败，请重试');
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      const acceptedOrder = await orderApi.accept(orderId);
      setHasActiveOrder(true);
      setCurrentTrackingOrder(acceptedOrder);
      showAlert(
        '接单成功！已开启工作模式，准备进入SOP打卡流程。',
        '提示',
        () => navigate('/caregiver/orders')
      );
    } catch (error) {
      console.error('Accept order failed:', error);
      showAlert('接单失败，请重试');
    }
  };

  const handleUpdateSOP = async (orderId: string, stage: string) => {
    if (!orderId) return;
    try {
      const updated = await orderApi.updateSOPStage(orderId, stage);
      if (currentTrackingOrder?.id === orderId) {
        setCurrentTrackingOrder({ ...currentTrackingOrder, ...updated });
      }
    } catch (error) {
      throw error;
    }
  };

  const handleCompleteOrder = async () => {
    if (!currentTrackingOrder?.id) return;
    try {
      await orderApi.complete(currentTrackingOrder.id);
      setCurrentTrackingOrder(null);
      setHasActiveOrder(false);
      showAlert('服务已完成，感谢使用 Petopia！', '提示', () => navigate('/caregiver'));
    } catch (error) {
      showAlert('完成订单失败，请重试');
    }
  };

  return (
    <Routes>
      <Route path="/login" element={
        <LoginPage
          onLogin={login}
          onWechatLogin={wechatLogin}
          onRoleSelected={setMode}
          isLoading={isLoading}
          petsLength={pets.length}
        />
      } />

      <Route path="/onboarding" element={
        <AuthGuard>
          <OnboardingPage
            onComplete={async (data) => {
              if (data) await refreshPets();
              navigate('/owner');
            }}
            onSavePet={handleSavePet}
          />
        </AuthGuard>
      } />

      <Route element={<RoleGuard><OwnerLayout /></RoleGuard>}>
        <Route path="/owner" element={
          <AuthGuard>
            <OwnerHomeScreen
              petName={pets[0]?.name || ''}
              showAlert={showAlert}
              ownerActiveOrder={ownerActiveOrder}
              onViewTracking={() => navigate('/owner/orders')}
              topCaregivers={topCaregivers}
              loadingCaregivers={loadingCaregivers}
              onNavigate={(screen: string) => {
                if (screen === 'booking') navigate('/owner/booking');
                else if (screen === 'saving') navigate('/owner/saving');
                else if (screen === 'tracking') navigate('/owner/orders');
                else if (screen === 'community') navigate('/owner/community');
                else if (screen === 'messages') navigate('/owner/messages');
                else if (screen === 'profile') navigate('/owner/profile');
                else if (screen === 'consultation') navigate('/owner/consultation');
              }}
            />
          </AuthGuard>
        } />

        <Route path="/owner/orders" element={
          <AuthGuard>
            <OwnerOrdersScreen showAlert={showAlert} />
          </AuthGuard>
        } />

        <Route path="/owner/order/:id" element={
          <AuthGuard>
            <OwnerOrderDetailScreen showAlert={showAlert} />
          </AuthGuard>
        } />

        <Route path="/owner/addresses" element={
          <AuthGuard>
            <AddressManagementScreen
              addresses={addresses}
              onUpdateAddresses={handleUpdateAddresses}
              showConfirm={showConfirm}
              showPrompt={showPrompt}
            />
          </AuthGuard>
        } />

        <Route path="/owner/profile" element={
          <AuthGuard>
            <OwnerProfileScreen
              pets={pets}
              addresses={addresses}
              showConfirm={showConfirm}
              showPrompt={showPrompt}
              onOpenAddPet={() => setIsPetModalOpen(true)}
              onEditPet={(pet) => { setEditingPet(pet); setIsPetModalOpen(true); }}
              user={user}
              onRecharge={() => setIsRechargeModalOpen(true)}
              onUpdateUser={async (name: string, avatar: string) => {
                try {
                  await userApi.updateProfile(user.id, { name, avatar });
                  await refreshUser();
                } catch (error) {
                  console.error('Update profile failed:', error);
                }
              }}
              isEditProfileModalOpen={isEditProfileModalOpen}
              onOpenEditProfileModal={() => setIsEditProfileModalOpen(true)}
              onCloseEditProfileModal={() => setIsEditProfileModalOpen(false)}
              navigateToMessages={(conversationId) => navigate(`/owner/messages?conv=${conversationId}`)}
            />
          </AuthGuard>
        } />

        <Route path="/owner/certification" element={
          <AuthGuard>
            <OwnerCertificationScreen
              onBack={() => navigate('/owner/profile')}
              showAlert={showAlert}
            />
          </AuthGuard>
        } />

        <Route path="/owner/booking" element={
          <BookingPage
            pets={pets}
            addresses={addresses}
            onPublish={handlePublishOrder}
            showAlert={showAlert}
            showPrompt={showPrompt}
            onOpenAddPet={() => setIsPetModalOpen(true)}
          />
        } />

        <Route path="/owner/saving" element={
          <SavingPage
            pets={pets}
            addresses={addresses}
            onPublish={(orderData) => handlePublishOrder(orderData, true)}
            showAlert={showAlert}
            showPrompt={showPrompt}
            onOpenAddPet={() => setIsPetModalOpen(true)}
          />
        } />

        <Route path="/owner/consultation" element={
          <ConsultationPage onBack={() => navigate('/owner')} />
        } />

        <Route path="/owner/community" element={<CommunityPage showAlert={showAlert} />} />

        <Route path="/owner/charity" element={<CharityPage showAlert={showAlert} />} />

        <Route path="/owner/shop" element={<ShopPage showAlert={showAlert} />} />

        <Route path="/owner/messages" element={<MessagesPage />} />
      </Route>

      <Route element={<RoleGuard><CaregiverLayout /></RoleGuard>}>
        <Route path="/caregiver" element={
          <CaregiverHomeScreen
            activeOrder={currentTrackingOrder}
            onAcceptOrder={handleAcceptOrder}
            showAlert={showAlert}
            onNavigate={(screen) => {
              if (screen === 'certification') navigate('/caregiver/certification');
              else if (screen === 'orders') navigate('/caregiver/orders');
            }}
          />
        } />

        <Route path="/caregiver/orders" element={
          <CaregiverOrdersScreen
            activeOrder={currentTrackingOrder}
            onUpdateSOP={handleUpdateSOP}
            onComplete={handleCompleteOrder}
            showAlert={showAlert}
          />
        } />

        <Route path="/caregiver/order/:id" element={
          <CaregiverOrderDetailScreen showAlert={showAlert} />
        } />

        <Route path="/caregiver/profile" element={
          <CaregiverProfileScreen
            showAlert={showAlert}
            showPrompt={showPrompt}
            onUpdateUser={async (name: string, avatar: string) => {
              try {
                await userApi.updateProfile(user.id, { name, avatar });
                await refreshUser();
              } catch (error) {
                console.error('Update profile failed:', error);
              }
            }}
          />
        } />

        <Route path="/caregiver/certification" element={
          <CaregiverCertificationScreen
            onBack={() => navigate('/caregiver/profile')}
            showAlert={showAlert}
          />
        } />

        <Route path="/caregiver/messages" element={<MessagesPage />} />

        <Route path="/caregiver/tracking" element={
          currentTrackingOrder ? (
            <TrackingPage
              order={currentTrackingOrder}
              isOwner={false}
              onUpdateSOP={(stage: string) => handleUpdateSOP(currentTrackingOrder.id, stage)}
              onComplete={handleCompleteOrder}
              onBack={() => navigate('/caregiver')}
              showAlert={showAlert}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-on-surface-variant">暂无进行中的订单</p>
              <Button variant="secondary" className="mt-4" onClick={() => navigate('/caregiver')}>
                返回首页
              </Button>
            </div>
          )
        } />
      </Route>

      <Route path="/admin" element={
        user?.role === 'admin' ? <AdminPage showAlert={showAlert} /> : <Navigate to="/owner" replace />
      } />

      <Route path="*" element={<Navigate to="/owner" replace />} />
    </Routes>
  );
}
