import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Store, Video, Video as VideoIcon, ShieldCheck, Star, Users } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';

interface OwnerHomeScreenProps {
  petName: string;
  showAlert: (msg: string) => void;
  ownerActiveOrder?: any;
  onViewTracking?: () => void;
  topCaregivers?: any[];
  loadingCaregivers?: boolean;
  onNavigate: (screen: 'login' | 'onboarding' | 'home' | 'profile' | 'booking' | 'saving' | 'dashboard' | 'community' | 'shop' | 'messages' | 'tracking' | 'certification' | 'consultation') => void;
}

export const OwnerHomeScreen: React.FC<OwnerHomeScreenProps> = ({
  onNavigate,
  petName,
  showAlert,
  ownerActiveOrder,
  onViewTracking,
  topCaregivers = [],
  loadingCaregivers = false
}) => (
  <div className="space-y-12">
    <section className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-7">
          {petName && <span className="text-secondary font-bold text-lg mb-2 block">Hi, {petName} 的家长！</span>}
          <h2 className="text-4xl md:text-5xl font-black text-on-surface tracking-tighter leading-tight mb-2">
            需要什么服务？
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {[
          { title: '上门服务', desc: '宠托师上门', icon: Home, color: 'bg-primary', decor: Users, action: () => onNavigate('booking') },
          { title: '临时寄养', desc: '宠物店寄养', icon: Store, color: 'bg-secondary-container', textColor: 'text-on-surface', decor: VideoIcon, action: () => onNavigate('saving') },
          { title: '在线问诊', desc: '合作医院云诊室', icon: Video, color: 'bg-surface-container-highest', decor: ShieldCheck, textColor: 'text-on-surface', action: () => onNavigate('consultation') }
        ].map((item, i) => (
          <button
            key={i}
            onClick={item.action}
            className={cn(
              "group relative overflow-hidden p-6 rounded-2xl text-left h-40 flex flex-col justify-between hover:shadow-xl transition-all duration-300",
              item.color
            )}
          >
            <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center">
              <item.icon className={cn("text-white", item.textColor)} size={20} />
            </div>
            <div>
              <span className={cn("block text-white text-xl font-bold mb-1", item.textColor)}>{item.title}</span>
              <span className={cn("text-xs font-bold opacity-80", item.textColor || 'text-white')}>{item.desc}</span>
            </div>
            <item.decor className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity w-28 h-28" />
          </button>
        ))}
      </div>
    </section>

    {ownerActiveOrder && (
      <section className="mb-12 cursor-pointer" onClick={onViewTracking}>
        <Card className="flex flex-col md:flex-row overflow-hidden p-0 relative border-2 border-secondary/20" hover={true}>
          <div className="md:w-1/3 h-32 md:h-auto bg-surface-container-high flex items-center justify-center relative overflow-hidden">
            <img 
              src={"https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=400"} 
              className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-overlay" 
              alt="pet"
            />
            <VideoIcon className="text-secondary w-12 h-12 z-10" />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-center">
            <div className="flex items-center space-x-2 text-secondary font-bold text-xs uppercase tracking-widest mb-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
              </span>
              <span>订单进行中</span>
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-2">{ownerActiveOrder.petNames?.join(', ') || '服务进行中'}</h3>
            <p className="text-on-surface-variant text-sm mb-4">
              {ownerActiveOrder.serviceType === 'walk' ? '代遛' : '喂养'} · {ownerActiveOrder.address}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img 
                  src={ownerActiveOrder.caregiver?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Lily"} 
                  className="w-8 h-8 rounded-full border border-outline-variant bg-surface-container" 
                  alt="Sitter" 
                />
                <span className="text-xs font-bold text-on-surface-variant">
                  服务人员: {ownerActiveOrder.caregiver?.name || ownerActiveOrder.caregiverName || '待分配'}
                </span>
              </div>
              <Button variant="outline" size="sm" className="uppercase tracking-widest text-[10px]">查看订单详情</Button>
            </div>
          </div>
        </Card>
      </section>
    )}

    <section>
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-2xl font-black text-on-surface">附近的优质宠托师</h3>
          <p className="text-on-surface-variant text-sm mt-1">为您精选社区内的专业护理人员。</p>
        </div>
      </div>

      {loadingCaregivers ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Card key={i} className="flex flex-col items-center text-center p-6 h-48"><div className="animate-pulse w-20 h-20 rounded-full bg-surface-container-low mb-4" /><div className="animate-pulse h-4 w-24 bg-surface-container-low rounded mb-2" /><div className="animate-pulse h-3 w-16 bg-surface-container-low rounded" /></Card>)}
        </div>
      ) : topCaregivers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {topCaregivers.map((caregiver) => (
            <Card key={caregiver.id} className="flex flex-col items-center text-center p-6">
              <img src={caregiver.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${caregiver.name}`} className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-surface-container-low bg-surface-container" alt={caregiver.name} />
              <h4 className="font-bold text-on-surface text-lg mb-1">{caregiver.name}</h4>
              <div className="flex items-center space-x-1 text-primary mb-3">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-bold">{caregiver.rating?.toFixed(1) || '5.0'} ({caregiver.reviewCount || 0} 评价)</span>
              </div>
              <div className="flex justify-around w-full mt-4 pt-4 border-t border-surface-container-low">
                <div className="text-center">
                  <p className="text-[10px] uppercase text-on-surface-variant font-bold">距离</p>
                  <p className="text-sm font-bold text-secondary">{caregiver.distance || '1.0'} km</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] uppercase text-on-surface-variant font-bold">接单数</p>
                  <p className="text-sm font-bold text-secondary">{caregiver.totalOrders || 0}+</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-on-surface-variant">
          <Users size={48} className="mx-auto mb-4 opacity-50" />
          <p>暂无认证宠托师</p>
        </div>
      )}
    </section>
  </div>
);
