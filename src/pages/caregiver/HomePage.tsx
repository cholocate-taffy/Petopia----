import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ClipboardList, PawPrint } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { orderApi, caregiverApi } from '../../services/api';

interface HomePageProps {
  activeOrder: any;
  onAcceptOrder: (orderId: string) => void;
  showAlert: (msg: string) => void;
  onNavigate?: (screen: string) => void;
}

export function CaregiverHomeScreen({
  activeOrder,
  onAcceptOrder,
  showAlert,
  onNavigate
}: HomePageProps) {
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [certified, setCertified] = useState(false);
  const [loadingCert, setLoadingCert] = useState(true);

  useEffect(() => {
    const fetchCertificationStatus = async () => {
      try {
        const profile = await caregiverApi.getMyProfile();
        setCertified(profile?.certified || false);
      } catch (error) {
        console.error('Failed to fetch certification status:', error);
        setCertified(false);
      } finally {
        setLoadingCert(false);
      }
    };
    fetchCertificationStatus();
  }, []);

  useEffect(() => {
    const fetchPendingOrders = async () => {
      setLoading(true);
      try {
        const orders = await orderApi.getAll('caregiver', 'pending');
        setPendingOrders(orders || []);
      } catch (error) {
        console.error('Failed to fetch pending orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPendingOrders();
  }, []);

  const handleAccept = async (orderId: string) => {
    if (!certified) {
      showAlert('请先完成宠托师认证后再接单');
      onNavigate?.('certification');
      return;
    }
    try {
      await onAcceptOrder(orderId);
    } catch (error) {
      showAlert('接单失败，请重试');
    }
  };

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black text-on-surface tracking-tighter">接单大厅</h1>
          <p className="text-lg text-on-surface-variant opacity-80">发现附近的新订单</p>
        </div>
        {!loadingCert && !certified && (
          <Button variant="secondary" onClick={() => onNavigate?.('certification')}>
            <ShieldCheck size={18} /> 去认证
          </Button>
        )}
      </header>

      {activeOrder && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary"></span>
            </span>
            进行中的订单
          </h2>
          <Card className="p-6 flex flex-col gap-6">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="w-16 h-16 rounded-md bg-surface-container flex items-center justify-center">
                  <PawPrint className="text-outline-variant/50" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">{activeOrder.petNames?.join(', ') || '宠物服务'}</h4>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                    {activeOrder.serviceType === 'walk' ? '代遛服务' : '喂养服务'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="block font-black text-2xl text-secondary">¥{activeOrder.totalPrice}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-secondary/20 text-secondary rounded-full text-[10px] font-bold">
                {activeOrder.address}
              </span>
              <span className="px-3 py-1 bg-surface-container rounded-full text-[10px] font-bold">
                {new Date(activeOrder.scheduledTime).toLocaleString()}
              </span>
            </div>
            <Button variant="primary" onClick={() => onNavigate?.('orders')}>
              查看订单详情
            </Button>
          </Card>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">可接订单</h2>
        {loading || loadingCert ? (
          <Card className="p-6 flex flex-col gap-6">
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
              <span className="ml-4 text-on-surface-variant">加载订单中...</span>
            </div>
          </Card>
        ) : !certified ? (
          <Card className="p-6">
            <div className="text-center py-8">
              <ShieldCheck size={48} className="mx-auto text-outline-variant/30 mb-4" />
              <p className="text-on-surface-variant">完成认证后才能接单</p>
              <Button variant="secondary" className="mt-4" onClick={() => onNavigate?.('certification')}>
                前往认证
              </Button>
            </div>
          </Card>
        ) : pendingOrders.length === 0 ? (
          <Card className="p-6">
            <div className="text-center py-8">
              <ClipboardList size={48} className="mx-auto text-outline-variant/30 mb-4" />
              <p className="text-on-surface-variant">暂无待接订单</p>
              <p className="text-sm text-on-surface-variant/60 mt-2">暂时没有新订单，稍后再来看看吧</p>
            </div>
          </Card>
        ) : (
          pendingOrders.map((order) => (
            <Card key={order.id} className="p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="w-16 h-16 rounded-md bg-surface-container flex items-center justify-center">
<PawPrint className="text-outline-variant/50" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{order.petNames?.[0] || '宠物服务'}</h4>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                      {order.serviceType === 'walk' ? '代遛服务' : '喂养服务'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block font-black text-2xl text-secondary">¥{order.totalPrice}</span>
                  <span className="text-[10px] text-on-surface-variant opacity-60">
                    {order.isHoliday ? '节假日溢价' : '常规'}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-surface-container rounded-full text-[10px] font-bold">
                  {new Date(order.scheduledTime).toLocaleString()}
                </span>
                {order.riskExceed && (
                  <span className="px-3 py-1 bg-error/20 text-error rounded-full text-[10px] font-bold">
                    风控预警
                  </span>
                )}
              </div>
              <Button variant="primary" className="w-full" onClick={() => handleAccept(order.id)}>
                立即接单
              </Button>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}