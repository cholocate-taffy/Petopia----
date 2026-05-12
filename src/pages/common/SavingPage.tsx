import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Search,
  Store,
  CreditCard,
  Heart,
  Calendar,
  MapPin,
  Star,
  Check,
  ShoppingBag,
  Car,
  FileText,
  Settings,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui';
import { communityApi } from '../../services/api';

interface SavingPageProps {
  onPublish?: (order: any) => void;
  pets: any[];
  addresses?: string[];
  showAlert: (msg: string, title?: string, onClose?: () => void) => void;
  showPrompt?: (msg: string, onConfirm: (val: string) => void, def?: string) => void;
  onOpenAddPet?: () => void;
}

const MOCK_STORES = [
  {
    id: 's1',
    name: '瑞鹏宠物生活馆 (高新臻选店)',
    rating: 4.9,
    reviews: 328,
    distance: '0.8km',
    price: 88,
    tags: ['24小时监控', '无笼散养区', '医疗级新风'],
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    desc: '全天候专业看护，配备执业兽医驻场，给主子最安心的度假体验。'
  },
  {
    id: 's2',
    name: '喵星人豪华猫舍 (静谧店)',
    rating: 4.8,
    reviews: 156,
    distance: '1.2km',
    price: 68,
    tags: ['纯猫环境', '独立阳光房', '每日梳毛'],
    image: 'https://images.unsplash.com/photo-1513245543132-31f507417b26?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    desc: '拒绝犬吠打扰，专为敏感猫咪打造的静谧减压奢华套房。'
  },
  {
    id: 's3',
    name: '汪星人客栈 (公园路店)',
    rating: 4.7,
    reviews: 245,
    distance: '1.5km',
    price: 78,
    tags: ['专业训犬', '户外运动区', '每日拍照'],
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    desc: '专注犬只寄养，户外运动空间充足，训犬师全程陪护。'
  },
  {
    id: 's4',
    name: '爱宠精品公寓 (万达店)',
    rating: 4.9,
    reviews: 412,
    distance: '2.0km',
    price: 128,
    tags: ['五星服务', '高端环境', '24h管家'],
    image: 'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    desc: '豪华宠物公寓，五星级服务标准，给爱宠皇室般的待遇。'
  }
];

const MOCK_SHOP_ITEMS = [
  { id: 'item1', name: '巅峰牛肉冻干 (50g)', price: 35, emoji: '🥩', tag: '寄养加餐' },
  { id: 'item2', name: '渴望原味猫条 (5支装)', price: 28, emoji: '🐟', tag: '安抚零食' },
  { id: 'item3', name: '门店专业精洗护 (1次)', price: 68, emoji: '🛁', tag: '接宠焕新' },
  { id: 'item4', name: '智能恒温饮水机', price: 99, emoji: '💧', tag: '品质好物' },
];

export const SavingPage: React.FC<SavingPageProps> = ({
  onPublish,
  pets,
  setPets,
  addresses,
  onUpdateAddresses,
  showAlert,
  showPrompt,
  onOpenAddPet
}: {
  onPublish: (order: any) => void,
  pets: any[],
  setPets: any,
  addresses: string[],
  onUpdateAddresses: (addresses: string[]) => void,
  showAlert: (msg: string) => void,
  showPrompt: (msg: string, onConfirm: (val: string) => void, def?: string) => void,
  onOpenAddPet: () => void
}) => {
  const navigate = useNavigate();

  // ========== 状态管理 ==========
  const [activeStep, setActiveStep] = useState(1);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [tempCheckIn, setTempCheckIn] = useState<Date | null>(null);
  const [tempCheckOut, setTempCheckOut] = useState<Date | null>(null);
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);

  const [booking, setBooking] = useState({
    petIds: pets.length > 0 ? [pets[0].id || pets[0].name] : [] as string[],
    checkIn: '2026/04/15',
    checkOut: '2026/04/17',
    checkInDay: '周三',
    checkOutDay: '周五',
    nights: 2,
    storeId: null as string | null,
    pickup: false,
    products: [] as string[],
    habit: ''
  });

  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ========== Mock 数据 ==========
  const MOCK_STORES = [
    { id: 's1', name: '瑞鹏宠物生活馆 (高新臻选店)', rating: 4.9, distance: '0.8km', price: 88, tags: ['24小时监控', '无笼散养'], image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=400&q=80', desc: '全天候专业看护，配备执业兽医驻场。' },
    { id: 's2', name: '喵星人豪华猫舍 (静谧店)', rating: 4.8, distance: '1.2km', price: 68, tags: ['纯猫环境', '独立阳光房'], image: 'https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=400&q=80', desc: '专为敏感猫咪打造的静谧减压奢华套房。' },
    { id: 's3', name: '汪星人客栈 (公园路店)', rating: 4.7, distance: '1.5km', price: 78, tags: ['专业训犬', '户外运动区'], image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=400&q=80', desc: '专注犬只寄养，户外运动空间充足。' }
  ];

  const MOCK_SHOP_ITEMS = [
    { id: 'item1', name: '巅峰牛肉冻干', price: 35, emoji: '🥩', tag: '寄养加餐' },
    { id: 'item2', name: '渴望原味猫条', price: 28, emoji: '🐟', tag: '安抚零食' },
    { id: 'item3', name: '门店专业精洗护', price: 68, emoji: '🛁', tag: '接宠焕新' },
  ];

  // ========== 计算逻辑 ==========
  const bill = useMemo(() => {
    let total = 0;
    const items: { name: string; price: number }[] = [];
    const store = MOCK_STORES.find(s => s.id === booking.storeId);
    if (store) {
      const roomTotal = store.price * booking.nights;
      items.push({ name: `${store.name} (${booking.nights}晚)`, price: roomTotal });
      total += roomTotal;
    }
    if (booking.pickup) {
      items.push({ name: '门店专车接送', price: 40 });
      total += 40;
    }
    booking.products.forEach(pId => {
      const product = MOCK_SHOP_ITEMS.find(p => p.id === pId);
      if (product) {
        items.push({ name: product.name, price: product.price });
        total += product.price;
      }
    });
    const insurance = store ? 3 * booking.nights : 0;
    if (insurance > 0) total += insurance;
    return { items, insurance, total };
  }, [booking]);

  const steps = [
    { num: 1, label: '查找空位', icon: 'search' },
    { num: 2, label: '挑选店铺', icon: 'storefront' },
    { num: 3, label: '确认支付', icon: 'payments' }
  ];

  // ========== 日历辅助函数 (完整还原) ==========
  const getDayName = (dateStr: string) => {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const [year, month, day] = dateStr.split('/').map(Number);
    return days[new Date(year, month - 1, day).getDay()];
  };

  const openDatePicker = () => {
    const [y, m, d] = booking.checkIn.split('/').map(Number);
    const [yOut, mOut, dOut] = booking.checkOut.split('/').map(Number);
    setTempCheckIn(new Date(y, m - 1, d));
    setTempCheckOut(new Date(yOut, mOut - 1, dOut));
    setSelectingCheckOut(false);
    setCalendarMonth(new Date(y, m - 1, 1));
    setShowCalendar(true);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth };
  };

  const isInRange = (day: Date) => {
    if (!tempCheckIn || !tempCheckOut) return false;
    return day >= tempCheckIn && day <= tempCheckOut;
  };

  const isStartOrEnd = (d: Date) => {
    if (!tempCheckIn && !tempCheckOut) return false;
    const checkInDate = tempCheckIn ? new Date(tempCheckIn.getFullYear(), tempCheckIn.getMonth(), tempCheckIn.getDate()) : null;
    const checkOutDate = tempCheckOut ? new Date(tempCheckOut.getFullYear(), tempCheckOut.getMonth(), tempCheckOut.getDate()) : null;
    const dayDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (checkInDate && dayDate.getTime() === checkInDate.getTime()) return true;
    if (checkOutDate && dayDate.getTime() === checkOutDate.getTime()) return true;
    return false;
  };

  const handleDayClick = (day: Date) => {
    if (!selectingCheckOut) {
      setTempCheckIn(day);
      setTempCheckOut(null);
      setSelectingCheckOut(true);
    } else {
      if (day < tempCheckIn!) {
        setTempCheckIn(day);
        setTempCheckOut(null);
        setSelectingCheckOut(true);
      } else {
        setTempCheckOut(day);
        setSelectingCheckOut(false);
      }
    }
  };

  const confirmCalendar = () => {
    if (tempCheckIn && tempCheckOut) {
      const checkIn = `${tempCheckIn.getFullYear()}/${String(tempCheckIn.getMonth() + 1).padStart(2, '0')}/${String(tempCheckIn.getDate()).padStart(2, '0')}`;
      const checkOut = `${tempCheckOut.getFullYear()}/${String(tempCheckOut.getMonth() + 1).padStart(2, '0')}/${String(tempCheckOut.getDate()).padStart(2, '0')}`;
      const nights = Math.ceil((tempCheckOut.getTime() - tempCheckIn.getTime()) / (1000 * 60 * 60 * 24));
      setBooking({
        ...booking,
        checkIn,
        checkOut,
        checkInDay: getDayName(checkIn),
        checkOutDay: getDayName(checkOut),
        nights
      });
    }
    setShowCalendar(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <main className="max-w-7xl mx-auto px-6 pt-8">

        {/* 1. 顶部步骤条 */}
        <div className="flex items-center justify-center gap-4 mb-6 overflow-x-auto py-2">
          {steps.map((step, index) => {
            const isActive = activeStep === step.num;
            const isPast = activeStep > step.num;
            return (
              <React.Fragment key={step.num}>
                <div
                  className={`flex items-center gap-3 transition-all ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}
                  onClick={() => isPast && setActiveStep(step.num)}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' :
                    isPast ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high'
                    }`}>
                    <span translate="no" className="material-symbols-outlined notranslate text-[20px] font-bold">
                      {isPast && !isActive ? 'check' : step.icon}
                    </span>
                  </div>
                  <span className={`text-sm tracking-tight whitespace-nowrap ${isActive ? 'font-extrabold' : 'font-bold'}`}>
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-12 h-[2px] rounded-full ${isPast ? 'bg-secondary' : 'bg-surface-container-highest'}`}></div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* 2. 布局分发 */}
        <div className={`grid grid-cols-1 ${activeStep > 1 ? 'lg:grid-cols-12' : ''} gap-12 items-start`}>

          {/* 左侧主要区域 */}
          <div className={`${activeStep > 1 ? 'lg:col-span-8' : 'max-w-4xl mx-auto w-full'} space-y-10`}>

            {/* Step 1 内容 */}
            {activeStep === 1 && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                  <h1 className="text-5xl font-extrabold tracking-tight text-on-surface mb-3">为爱宠找个温暖的家</h1>
                  <p className="text-on-surface-variant text-lg">为您的宠伴挑选最温暖的临时港湾</p>
                </div>

                <div className="bg-surface-container-low p-8 rounded-xl border border-outline-variant/20 editorial-shadow space-y-10">
                  {/* 宠物选择 */}
                  <div>
                    <h2 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-6 flex items-center gap-2">
                      <span translate="no" className="material-symbols-outlined notranslate text-primary text-lg">pets</span> 选择服务的宠物
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {pets.map(pet => {
                        const isSelected = booking.petIds.includes(pet.id || pet.name);
                        return (
                          <div
                            key={pet.id || pet.name}
                            onClick={() => {
                              const id = pet.id || pet.name;
                              setBooking(p => ({
                                ...p,
                                petIds: p.petIds.includes(id) ? p.petIds.filter(x => x !== id) : [...p.petIds, id]
                              }));
                            }}
                            className={`relative p-4 rounded-xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col items-center text-center gap-2 cursor-pointer ${isSelected
                              ? 'border-primary bg-surface-container-lowest shadow-sm'
                              : 'border-transparent bg-surface-container-high hover:border-primary-container'
                              }`}
                          >
                            {/* 选中时的右上角对号图标 */}
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-sm z-10 animate-in zoom-in-50 duration-200">
                                <span translate="no" className="material-symbols-outlined notranslate text-[14px] font-black">check</span>
                              </div>
                            )}

                            <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 bg-surface-container-highest">
                              <img
                                src={pet.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${pet.name}`}
                                alt={pet.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex flex-col items-center w-full">
                              <span className="font-extrabold text-on-surface text-sm truncate w-full px-1">{pet.name}</span>
                              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">{pet.type || '宠物档案'}</span>
                            </div>
                          </div>
                        )
                      })}
                      <div
                        onClick={onOpenAddPet}
                        className="p-4 rounded-xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-2 hover:bg-surface-container-highest cursor-pointer group transition-all duration-300 hover:-translate-y-1 hover:shadow-sm"
                      >
                        <span translate="no" className="material-symbols-outlined notranslate text-primary group-hover:scale-110 transition-transform">add_circle</span>
                        <span className="text-xs font-bold text-on-surface-variant">添加档案</span>
                      </div>
                    </div>
                  </div>

                  {/* 日期选择 */}
                  <div>
                    <h2 className="text-xs font-black text-on-surface-variant uppercase tracking-widest mb-4 flex items-center gap-2">
                      <span translate="no" className="material-symbols-outlined notranslate text-primary text-lg">calendar_month</span> 寄养档期
                    </h2>
                    <div
                      onClick={openDatePicker}
                      className="flex flex-row items-center bg-surface-container-high rounded-2xl p-2 cursor-pointer transition-all duration-300 border border-transparent hover:border-outline-variant/30 hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex-1 p-4 text-center">
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase mb-1">入店日期</p>
                        <p className="font-black text-on-surface">{booking.checkIn} <span className="text-xs font-bold text-on-surface-variant ml-1">{booking.checkInDay}</span></p>
                      </div>

                      <div className="flex flex-col items-center shrink-0">
                        <div className="h-8 w-[1px] bg-outline-variant/40"></div>
                        <span className="bg-surface-container-lowest border border-outline-variant/30 text-primary font-black text-[10px] px-3 py-1 rounded-full -my-2 z-10">
                          共 {booking.nights} 晚
                        </span>
                        <div className="h-8 w-[1px] bg-outline-variant/40"></div>
                      </div>

                      <div className="flex-1 p-4 text-center">
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase mb-1">离店日期</p>
                        <p className="font-black text-on-surface">{booking.checkOut} <span className="text-xs font-bold text-on-surface-variant ml-1">{booking.checkOutDay}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* 底部按钮 */}
                  <div className="pt-6">
                    <button
                      onClick={() => setActiveStep(2)}
                      className="w-full btn-gradient py-5 rounded-xl text-on-primary font-black text-lg jelly-cta shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
                    >
                      <span translate="no" className="material-symbols-outlined notranslate">search</span> 立即查询空位
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Step 2 内容 */}
            {activeStep === 2 && (
              <section className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                <h2 className="text-3xl font-extrabold text-on-surface">挑选优质店铺</h2>
                <div className="space-y-4">
                  {MOCK_STORES.map(store => (
                    <div
                      key={store.id}
                      onClick={() => setBooking({ ...booking, storeId: store.id })}
                      className={`flex flex-col md:flex-row gap-6 p-5 rounded-xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer group ${booking.storeId === store.id ? 'border-primary bg-surface-container-lowest editorial-shadow' : 'border-transparent bg-surface-container-low hover:bg-surface-container-high'
                        }`}
                    >
                      <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden shrink-0">
                        <img src={store.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={store.name} />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="text-xl font-extrabold text-on-surface">{store.name}</h3>
                            <span className="text-2xl font-black text-primary">¥{store.price}<small className="text-xs font-bold italic text-on-surface-variant">/晚</small></span>
                          </div>
                          <p className="text-sm text-on-surface-variant font-bold mt-1 line-clamp-1">{store.desc}</p>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-1 text-secondary font-black text-sm">
                            <span translate="no" className="material-symbols-outlined notranslate text-sm">location_on</span> {store.distance}
                          </div>
                          <div className="flex items-center gap-1 bg-primary-container/10 px-2 py-1 rounded text-primary font-black text-xs">
                            <span translate="no" className="material-symbols-outlined notranslate text-xs" style={{ fontVariationSettings: '"FILL" 1' }}>star</span> {store.rating}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* 底部导航 */}
                <div className="flex items-center gap-4 pt-4">
                  <button onClick={() => setActiveStep(1)} className="flex-1 py-5 rounded-xl bg-surface-container-high text-on-surface-variant font-black text-lg hover:bg-surface-container-highest transition-colors">上一步</button>
                  <button
                    disabled={!booking.storeId}
                    onClick={() => setActiveStep(3)}
                    className="flex-[2] btn-gradient py-5 rounded-xl text-on-primary font-black text-lg jelly-cta shadow-lg shadow-primary/20 disabled:opacity-30"
                  >
                    确认店铺，下一步
                  </button>
                </div>
              </section>
            )}

            {/* Step 3 内容 */}
            {activeStep === 3 && (
              <section className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-10">
                <h2 className="text-3xl font-extrabold text-on-surface">服务细节配置</h2>

                {/* 配送 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div onClick={() => setBooking({ ...booking, pickup: false })} className={`p-6 rounded-xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer ${!booking.pickup ? 'border-primary bg-surface-container-lowest shadow-sm' : 'bg-surface-container-low border-transparent'}`}>
                    <p className="font-black text-on-surface">亲自送宠入店</p>
                    <p className="text-xs text-on-surface-variant mt-1 font-bold">免费 · 顺便实地考察</p>
                  </div>
                  <div onClick={() => setBooking({ ...booking, pickup: true })} className={`p-6 rounded-xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer ${booking.pickup ? 'border-primary bg-surface-container-lowest shadow-sm' : 'bg-surface-container-low border-transparent'}`}>
                    <div className="flex justify-between items-center">
                      <p className="font-black text-on-surface">专车上门接送</p>
                      <span className="font-black text-primary">+¥40</span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 font-bold">全程温控 · 安全航空箱</p>
                  </div>
                </div>

                {/* 增值 */}
                <div>
                  <h3 className="text-sm font-black text-on-surface-variant uppercase tracking-widest mb-4">顺手买一件</h3>
                  <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
                    {MOCK_SHOP_ITEMS.map(item => (
                      <div key={item.id} className={`w-44 shrink-0 p-5 rounded-xl bg-surface-container-low border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${booking.products.includes(item.id) ? 'border-primary bg-surface-container-lowest' : 'border-transparent'}`}>
                        <div className="text-3xl mb-3">{item.emoji}</div>
                        <p className="font-bold text-on-surface text-sm">{item.name}</p>
                        <p className="font-black text-primary my-2">¥{item.price}</p>
                        <button
                          onClick={() => setBooking(prev => ({
                            ...prev,
                            products: prev.products.includes(item.id) ? prev.products.filter(x => x !== item.id) : [...prev.products, item.id]
                          }))}
                          className={`w-full py-2 rounded-lg text-[10px] font-black transition-all ${booking.products.includes(item.id) ? 'bg-primary text-on-primary btn-gradient' : 'bg-surface-container-highest text-on-surface-variant'
                            }`}
                        >
                          {booking.products.includes(item.id) ? '已添加' : '+ 添加'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 备注 */}
                <div>
                  <h3 className="text-sm font-black text-on-surface-variant uppercase tracking-widest mb-4">补充叮嘱</h3>
                  <textarea
                    className="w-full bg-surface-container-low border-2 border-transparent focus:border-primary-container rounded-xl p-5 text-sm font-bold text-on-surface min-h-[120px] outline-none transition-all"
                    placeholder="例如：主子肠胃脆弱只能吃自带的粮..."
                    value={booking.habit}
                    onChange={e => setBooking({ ...booking, habit: e.target.value })}
                  />
                </div>

                {/* 底部导航 */}
                <div className="flex items-center gap-4">
                  <button onClick={() => setActiveStep(2)} className="flex-1 py-5 rounded-xl bg-surface-container-high text-on-surface-variant font-black text-lg hover:bg-surface-container-highest transition-colors">上一步</button>
                  <div className="flex-[2] text-sm font-bold text-primary flex items-center justify-center gap-2 animate-pulse">
                    请核对右侧账单并付款 <span translate="no" className="material-symbols-outlined notranslate">arrow_forward</span>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* 3. 右侧小票 (仅 Step 2, 3) */}
          {activeStep > 1 && (
            <aside className="lg:col-span-4 sticky top-28 animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-surface-container-low p-8 rounded-xl editorial-shadow border border-surface-variant/30 space-y-8">
                <h2 className="text-2xl font-extrabold text-on-surface border-b border-outline-variant/20 pb-4">订单摘要</h2>

                <div className="space-y-6">
                  <div className="space-y-3">
                    {bill.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-on-surface-variant font-bold">{item.name}</span>
                        <span className="font-black text-on-surface">¥{item.price.toFixed(2)}</span>
                      </div>
                    ))}
                    {bill.insurance > 0 && (
                      <div className="flex justify-between items-center text-sm border-t border-dashed border-outline-variant/30 pt-3 mt-2">
                        <span className="text-secondary font-black flex items-center gap-1">
                          <span translate="no" className="material-symbols-outlined notranslate text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>verified_user</span> 强制意外险
                        </span>
                        <span className="font-black text-on-surface">¥{bill.insurance.toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  {booking.petIds.length > 1 && (
                    <div className="flex justify-between items-center p-3 bg-secondary-container/20 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span translate="no" className="material-symbols-outlined notranslate text-secondary">redeem</span>
                        <span className="text-sm font-bold text-secondary">多宠同行优惠</span>
                      </div>
                      <span className="font-black text-secondary">-¥10.00</span>
                    </div>
                  )}

                  <div className="pt-6 border-t border-outline-variant/30 flex justify-between items-end">
                    <span className="text-lg font-bold text-on-surface">最终总计</span>
                    <span className="text-4xl font-black text-primary tracking-tighter">¥{(bill.total - (booking.petIds.length > 1 ? 10 : 0)).toFixed(2)}</span>
                  </div>

                  <button
                    disabled={activeStep !== 3 || bill.total === 0}
                    onClick={() => {
                      showAlert(`支付成功！您的宝贝假期即将开始。`);
                      setTimeout(() => navigate('/'), 2000);
                    }}
                    className="w-full btn-gradient py-5 rounded-xl text-on-primary font-black text-lg jelly-cta shadow-xl shadow-primary/20"
                  >
                    {activeStep === 3 ? '立即确认支付' : '确认配置后支付'}
                  </button>
                </div>
              </div>

              <div className="mt-6 p-6 bg-surface-container/50 rounded-xl border border-surface-variant/20 flex gap-4">
                <span translate="no" className="material-symbols-outlined notranslate text-primary text-2xl">security</span>
                <p className="text-[11px] text-on-surface-variant font-bold leading-relaxed">
                  资金已开启安全托管。服务正式开始后，资金将由系统自动结算至门店，保障您的权益。
                </p>
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* 日历 Modal (完整渲染) */}
      {showCalendar && (
        <div ref={calendarRef} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-on-surface/30 backdrop-blur-sm" onClick={() => setShowCalendar(false)}>
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant text-xl transition-colors">‹</button>
              <span className="font-extrabold text-lg text-on-surface">{calendarMonth.getFullYear()}年{calendarMonth.getMonth() + 1}月</span>
              <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} className="w-10 h-10 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant text-xl transition-colors">›</button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs text-on-surface-variant mb-3 font-bold">
              <div>日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div>六</div>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {(() => {
                const { firstDay, daysInMonth } = getDaysInMonth(calendarMonth);
                const days = [];
                for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
                const today = new Date();
                for (let d = 1; d <= daysInMonth; d++) {
                  const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), d);
                  const isSelected = isStartOrEnd(date);
                  const isRange = isInRange(date);
                  const isToday = date.toDateString() === today.toDateString();
                  const isPast = date < today && !isToday;

                  days.push(
                    <div
                      key={d}
                      onClick={() => !isPast && handleDayClick(date)}
                      className={`
                          h-10 w-full rounded-full flex items-center justify-center text-sm font-bold cursor-pointer transition-colors select-none
                          ${isSelected ? 'bg-primary text-on-primary shadow-md' : ''}
                          ${isRange && !isSelected ? 'bg-primary-container/20 text-primary' : ''}
                          ${isToday && !isSelected ? 'border-2 border-primary/40 text-primary' : ''}
                          ${isPast && !isSelected ? 'text-outline-variant cursor-not-allowed opacity-50' : (!isSelected && !isRange ? 'text-on-surface hover:bg-surface-container-high' : '')}
                        `}
                    >
                      {d}
                    </div>
                  );
                }
                return days;
              })()}
            </div>

            <div className="text-sm text-center text-on-surface-variant mt-5 font-bold mb-4">
              {selectingCheckOut ? '请选择离店日期' : '请选择入店日期'}
            </div>

            <div className="flex justify-between items-center mt-6 pt-4 border-t border-outline-variant/30">
              <div className="text-xs text-on-surface-variant font-bold flex gap-3">
                {tempCheckIn && <span>入店: <span className="text-primary">{tempCheckIn.getMonth() + 1}/{tempCheckIn.getDate()}</span></span>}
                {tempCheckOut && <span>离店: <span className="text-primary">{tempCheckOut.getMonth() + 1}/{tempCheckOut.getDate()}</span></span>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowCalendar(false)} className="px-5 py-2 font-black text-on-surface-variant text-sm rounded-lg hover:bg-surface-container-high transition-colors">取消</button>
                <button onClick={confirmCalendar} disabled={!tempCheckIn || !tempCheckOut} className="btn-gradient px-6 py-2 rounded-lg text-on-primary font-black text-sm shadow-lg shadow-primary/20 disabled:opacity-50">确定</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};