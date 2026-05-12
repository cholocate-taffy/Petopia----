import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  PlusCircle
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { communityApi } from '../../services/api';

interface BookingPageProps {
  onPublish?: (order: any) => void;
  pets: any[];
  addresses?: string[];
  showAlert: (msg: string, title?: string, onClose?: () => void) => void;
  showPrompt?: (msg: string, onConfirm: (val: string) => void, def?: string) => void;
  onOpenAddPet?: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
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
  const formatLocalDateTime = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const getDefaultTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    now.setMinutes(0);
    now.setSeconds(0);
    return formatLocalDateTime(now);
  };

  const [selectedPets, setSelectedPets] = useState<string[]>(pets.length > 0 ? [pets[0]?.name] : []);
  const [selectedAddress, setSelectedAddress] = useState(addresses[0] || '');
  const [selectedTime, setSelectedTime] = useState(getDefaultTime);

  const [petConfigs, setPetConfigs] = useState<Record<string, { service: 'feed' | 'walk', size: 'small' | 'medium' | 'large' }>>(() => {
    if (pets.length > 0) {
      const p = pets[0];
      return { [p.name]: { service: p.type === '汪星人' ? 'walk' : 'feed', size: 'small' } };
    }
    return {};
  });

  const [specialNeedType, setSpecialNeedType] = useState<'none' | 'medical' | 'other'>('none');
  const [otherNeedDesc, setOtherNeedDesc] = useState('');
  const [customTip, setCustomTip] = useState('');
  const [camPrice, setCamPrice] = useState(0);

  const prevPetsLength = React.useRef(pets.length);
  React.useEffect(() => {
    if (pets.length > prevPetsLength.current) {
      const newPet = pets[pets.length - 1];
      if (!selectedPets.includes(newPet.name)) {
        setSelectedPets(prev => [...prev, newPet.name]);
        setPetConfigs(c => ({ ...c, [newPet.name]: { service: newPet.type === '汪星人' ? 'walk' : 'feed', size: 'small' } }));
      }
    }
    prevPetsLength.current = pets.length;
  }, [pets, selectedPets]);

  const togglePet = (name: string) => {
    setSelectedPets(prev => {
      if (prev.includes(name)) return prev.filter(p => p !== name);
      const pet = pets.find(p => p.name === name);
      if (pet && !petConfigs[name]) {
        setPetConfigs(c => ({ ...c, [name]: { service: pet.type === '汪星人' ? 'walk' : 'feed', size: 'small' } }));
      }
      return [...prev, name];
    });
  };

  const updatePetConfig = (name: string, key: 'service' | 'size', value: string) => {
    setPetConfigs(prev => ({ ...prev, [name]: { ...prev[name], [key]: value } }));
  };

  // --- 计价逻辑 ---
  let maxBase = 0; let multiPetFee = 0; let walkMediumLarge = 0; let walkSmall = 0;
  let maxPetName = ''; let maxServiceName = '';

  const activeConfigs = selectedPets.map(name => {
    const pet = pets.find(p => p.name === name);
    const config = petConfigs[name] || { service: pet?.type === '汪星人' ? 'walk' : 'feed', size: 'small' };
    let base = 25; let sName = '上门喂养';
    if (config.service === 'walk') {
      if (config.size === 'small') { base = 35; sName = '小型犬代遛'; }
      if (config.size === 'medium') { base = 45; sName = '中型犬代遛'; }
      if (config.size === 'large') { base = 55; sName = '大型犬代遛'; }
    }
    return { name, isDog: pet?.type === '汪星人', base, service: config.service, size: config.size, sName };
  });

  activeConfigs.sort((a, b) => b.base - a.base);
  if (activeConfigs.length > 0) {
    maxBase = activeConfigs[0].base; maxPetName = activeConfigs[0].name; maxServiceName = activeConfigs[0].sName;
    for (let i = 1; i < activeConfigs.length; i++) { multiPetFee += activeConfigs[i].isDog ? 10 : 5; }
  }

  activeConfigs.forEach(c => {
    if (c.service === 'walk') { if (c.size === 'small') walkSmall++; else walkMediumLarge++; }
  });

  const riskScore = walkMediumLarge * 1.5 + walkSmall * 1;
  const isExceedLimit = riskScore > 3.01;
  const specialCareFee = specialNeedType === 'medical' ? 25 : 0;
  const tipAmount = specialNeedType === 'other' ? (parseFloat(customTip) || 0) : 0;

  let isHoliday = false;
  if (selectedTime) {
    const date = new Date(selectedTime);
    const mmdd = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const statHolidays = ['01-01', '04-04', '05-01', '05-02', '05-03', '06-10', '09-17', '10-01', '10-02', '10-03', '10-04', '10-05', '10-06', '10-07'];
    if (statHolidays.includes(mmdd)) isHoliday = true;
  }

  const subtotal = maxBase + multiPetFee + specialCareFee + camPrice + tipAmount;
  const holidaySurcharge = isHoliday ? subtotal * 0.05 : 0;
  const totalPrice = subtotal + holidaySurcharge;

  const displayTime = selectedTime ? new Date(selectedTime).toLocaleString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '未选择时间';

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col xl:flex-row gap-8 xl:gap-12 text-on-surface">

      {/* ================= 左侧主体内容区 ================= */}
      <div className="flex-1 min-w-0 space-y-12">

        {/* Header 区域 */}
        <section className="relative overflow-hidden">
          <div className="relative z-10 space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface">安全与安心</h1>
            <p className="text-sm md:text-base text-on-surface-variant max-w-xl leading-relaxed">
              您的宠物值得最专业的照看。在 Petopia，每一位服务提供者都经过严格认证，为您和您的毛孩子提供家一般的温馨与全方位的安全保障。
            </p>
          </div>
        </section>

        {/* ================= 🌟 完美复刻：胶囊卡片宠物选择区 ================= */}
        <section className="space-y-6">
          <div className="flex justify-between items-end px-1">
            <h2 className="text-xl font-bold tracking-tight">选择需要服务的宠物</h2>
            <span className="text-xs text-stone-400 font-medium">点击卡片切换选中状态</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pets.map((pet) => {
              const isSelected = selectedPets.includes(pet.name);
              const config = petConfigs[pet.name] || { service: 'feed', size: 'small' };
              const isDog = pet.type === '汪星人';

              return (
                <div
                  key={pet.name}
                  className={`group flex items-center p-3 rounded-[40px] border-[1.5px] transition-all relative cursor-pointer ${isSelected
                    ? "bg-[#FFF9F2] border-primary shadow-sm"
                    : "bg-surface-container border-transparent hover:border-stone-300 opacity-80 hover:opacity-100"
                    }`}
                  onClick={() => togglePet(pet.name)}
                >
                  {/* 选中时的圆角对勾角标 */}
                  {isSelected && (
                    <div
                      className="absolute top-2 right-4 w-5 h-5 bg-primary-container text-white rounded-full flex items-center justify-center cursor-pointer shadow-sm z-10 transition-transform hover:scale-110"
                      onClick={(e) => { e.stopPropagation(); togglePet(pet.name); }}
                      title="取消选择"
                    >
                      <span className="material-symbols-outlined text-[13px] font-bold">&#xe5ca;</span>
                    </div>
                  )}

                  {/* 宠物头像 */}
                  <img
                    className="w-[60px] h-[60px] rounded-full object-cover shrink-0 ml-1 border border-black/5"
                    src={pet.avatar || 'https://via.placeholder.com/80?text=Pet'}
                    alt={pet.name}
                  />

                  {/* 宠物信息与服务标签 */}
                  <div className="ml-3 flex-1 pr-4 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 truncate">{pet.name}</h4>
                    <p className="text-[10px] text-stone-500 mb-1.5 truncate">{pet.type}</p>

                    <div className={`flex flex-wrap gap-1.5 ${!isSelected ? "pointer-events-none opacity-40" : ""}`}>
                      {/* 上门喂养标签按钮 */}
                      <button
                        onClick={(e) => { e.stopPropagation(); updatePetConfig(pet.name, 'service', 'feed'); }}
                        className={`px-2.5 py-[2px] rounded-full text-[10px] font-bold transition-colors ${config.service === 'feed'
                          ? 'bg-primary text-white shadow-sm btn-gradient'
                          : 'bg-stone-200 text-stone-500 hover:bg-stone-300'
                          }`}
                      >
                        上门喂养
                      </button>

                      {/* 上门代遛标签按钮 (仅限狗狗显示) */}
                      {isDog && (
                        <button
                          onClick={(e) => { e.stopPropagation(); updatePetConfig(pet.name, 'service', 'walk'); }}
                          className={`px-2.5 py-[2px] rounded-full text-[10px] font-bold transition-colors ${config.service === 'walk'
? 'bg-primary text-white shadow-sm btn-gradient'
                            : 'bg-stone-200 text-stone-500 hover:bg-stone-300'
                            }`}
                          >
                            上门代遛
                        </button>
                      )}
                    </div>


                    {/* 代遛体型下拉框 */}
                    {isSelected && isDog && config.service === 'walk' && (
                      <select
                        value={config.size}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => { e.stopPropagation(); updatePetConfig(pet.name, 'size', e.target.value); }}
                        className="max-w-full mt-1.5 text-[10px] tracking-tight font-bold bg-[#FFE8D6] text-primary border-none rounded-full pl-1.5 pr-4 py-1 outline-none cursor-pointer focus:ring-2 focus:ring-primary/30 overflow-hidden whitespace-nowrap"
                      >
                        <option value="small">小型犬 (¥35)</option>
                        <option value="medium">中型犬 (¥45)</option>
                        <option value="large">大型犬 (¥55)</option>
                      </select>
                    )}
                  </div>
                </div>
              );
            })}

            {/* 🌟 完美的添加宠物虚线卡片 */}
            <div
              onClick={onOpenAddPet}
              className="flex flex-col items-center justify-center p-3 rounded-[40px] border-[1.5px] border-dashed border-stone-300 bg-transparent cursor-pointer hover:bg-surface-container hover:border-stone-400 transition-colors min-h-[86px]"
            >
              <div className="w-7 h-7 rounded-full border-[1.5px] border-primary text-primary flex items-center justify-center mb-1">
                <span className="material-symbols-outlined text-base">&#xe145;</span>
              </div>
              <span className="text-[11px] font-bold text-gray-700">添加宠物档案</span>
            </div>
          </div>
        </section>

        {/* ================= 服务地址与时间 ================= */}
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

            <div className="space-y-3">
              <div className="flex justify-between items-end px-1">
                <h2 className="text-xl font-bold tracking-tight">服务地址</h2>
                <button
                  onClick={() => showPrompt('请输入新地址：', (addr) => { if (addr) { onUpdateAddresses([...addresses, addr]); setSelectedAddress(addr); } })}
                  className="text-xs text-primary font-bold hover:underline"
                >+ 新地址</button>
              </div>

              <div className="p-5 rounded-3xl bg-surface-container flex items-center gap-4 hover:bg-surface-container-high transition-colors group/addr relative overflow-hidden">
                <span className="material-symbols-outlined text-primary text-2xl shrink-0">&#xe0c8;</span>
                <div className="flex-1 min-w-0 pointer-events-none">
                  <p className="font-bold text-base truncate">{selectedAddress || '请点击选择或添加地址'}</p>
                  <p className="text-xs text-on-surface-variant truncate mt-0.5">{selectedAddress ? '已选择上门地址' : '尚未选择'}</p>
                </div>
                <span className="material-symbols-outlined text-stone-400 group-hover/addr:text-primary transition-colors shrink-0">&#xe5cc;</span>

                <select
                  value={selectedAddress}
                  onChange={(e) => setSelectedAddress(e.target.value)}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10, appearance: 'none' }}
                >
                  <option value="" disabled>请选择上门地址</option>
                  {addresses.map((addr, i) => <option key={i} value={addr}>{addr}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-end px-1">
                <h2 className="text-xl font-bold tracking-tight">预约时间</h2>
                {isHoliday && <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-md flex items-center animate-pulse">节假日溢价</span>}
              </div>

              <div className="p-5 rounded-3xl bg-surface-container flex items-center gap-4 hover:bg-surface-container-high transition-colors group/time relative overflow-hidden">
                <span className="material-symbols-outlined text-primary-dim text-2xl shrink-0">&#xe935;</span>
                <div className="flex-1 min-w-0 pointer-events-none">
                  <p className="font-bold text-base truncate">{displayTime.split(' ')[0]}</p>
                  <p className="text-xs text-on-surface-variant truncate mt-0.5">{displayTime.split(' ')[1] || '点击设置期望时间'}</p>
                </div>
                <span className="material-symbols-outlined text-stone-400 group-hover/time:text-primary transition-colors shrink-0">&#xe3c9;</span>

                <input
                  type="datetime-local"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  onClick={(e) => {
                    // 兼容性处理：点击时强制唤起原生日历面板
                    try {
                      if (typeof e.currentTarget.showPicker === 'function') {
                        e.currentTarget.showPicker();
                      }
                    } catch (err) {
                      console.warn('浏览器不支持 showPicker', err);
                    }
                  }}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }}
                />
              </div>
            </div>

          </div>
        </section>

        {/* ================= 增值服务悬赏区 ================= */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight px-1">增值服务与悬赏</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div
              onClick={() => setSpecialNeedType(specialNeedType === 'medical' ? 'none' : 'medical')}
              className={`p-5 rounded-3xl border-[1.5px] transition-all cursor-pointer flex items-center justify-between ${specialNeedType === 'medical' ? "border-secondary bg-surface-container-lowest shadow-md" : "bg-surface-container-low border-transparent hover:border-stone-200"}`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-secondary-container shrink-0">
                  <span className="material-symbols-outlined text-secondary text-xl">&#xf109;</span>
                </div>
                <div>
                  <h3 className="text-base font-bold">医疗/特殊护理</h3>
                  <p className="text-on-surface-variant text-[10px] mt-0.5">喂药、擦药等遵医嘱操作</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-secondary font-bold text-sm">+¥25.00</span>
                <div className={`w-10 h-5 rounded-full transition-colors relative ${specialNeedType === 'medical' ? "bg-secondary" : "bg-surface-container-highest"}`}>
                  <div className={`absolute top-[2px] left-1 bg-white w-4 h-4 rounded-full transition-transform ${specialNeedType === 'medical' ? "translate-x-4" : ""}`}></div>
                </div>
              </div>
            </div>

            <div
              onClick={() => setSpecialNeedType(specialNeedType === 'other' ? 'none' : 'other')}
              className={`p-5 rounded-3xl border-[1.5px] transition-all cursor-pointer flex items-center justify-between ${specialNeedType === 'other' ? "border-primary bg-surface-container-lowest shadow-md" : "bg-surface-container-low border-transparent hover:border-stone-200"}`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-primary/10 shrink-0">
                  <span className="material-symbols-outlined text-primary text-xl">&#xe53f;</span>
                </div>
                <div>
                  <h3 className="text-base font-bold">其他需求悬赏</h3>
                  <p className="text-on-surface-variant text-[10px] mt-0.5">如代取快递、丢大件垃圾</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-primary font-bold text-sm">自定义</span>
                <div className={`w-10 h-5 rounded-full transition-colors relative ${specialNeedType === 'other' ? "bg-primary" : "bg-surface-container-highest"}`}>
                  <div className={`absolute top-[2px] left-1 bg-white w-4 h-4 rounded-full transition-transform ${specialNeedType === 'other' ? "translate-x-4" : ""}`}></div>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {specialNeedType === 'other' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-5 bg-surface-container-lowest border border-primary/20 rounded-[24px] shadow-sm mt-2 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">需求描述 (必填)</label>
                    <input
                      type="text"
                      placeholder="简单描述您的需求 (如: 顺手丢纸箱)"
                      value={otherNeedDesc}
                      onChange={(e) => setOtherNeedDesc(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-surface-container border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm transition-all"
                    />
                  </div>
                  <div className="w-full sm:w-1/3">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">悬赏金 (¥)</label>
                    <div className="flex items-center gap-2">
                      <div className="bg-surface-container h-11 w-11 rounded-xl flex items-center justify-center text-on-surface-variant font-bold">¥</div>
                      <input
                        type="number"
                        min="0"
                        placeholder="金额"
                        value={customTip}
                        onChange={(e) => setCustomTip(e.target.value)}
                        className="flex-grow min-w-0 w-full h-11 px-4 rounded-xl bg-surface-container border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm font-bold transition-all"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* ================= 右侧结算浮动侧边栏 (固定宽度 380px) ================= */}
      <aside className="w-full xl:w-[320px] shrink-0 relative mt-4 xl:mt-0">
        <div className="sticky top-28 bg-surface-container-lowest p-6 rounded-[32px] shadow-xl shadow-stone-200/50 border border-stone-100 space-y-6">
          <h3 className="text-xl font-bold tracking-tight border-b border-surface-container-high pb-4">订单摘要</h3>

          <div className="space-y-4">
            {activeConfigs.length > 0 ? (
              <>
                <div className="flex justify-between items-start text-on-surface-variant">
                  <div className="flex flex-col">
                    <span className="font-medium text-on-surface">{maxPetName} ({maxServiceName})</span>
                    <span className="text-[10px] uppercase tracking-widest mt-0.5 opacity-70">首宠基础费</span>
                  </div>
                  <span className="font-medium text-on-surface">¥{maxBase.toFixed(2)}</span>
                </div>

                {multiPetFee > 0 && (
                  <div className="flex justify-between items-start text-on-surface-variant">
                    <div className="flex flex-col">
                      <span className="font-medium text-on-surface">多宠同行加收</span>
                      <span className="text-[10px] uppercase tracking-widest mt-0.5 opacity-70">次宠附加费</span>
                    </div>
                    <span className="font-medium text-on-surface">+¥{multiPetFee.toFixed(2)}</span>
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-on-surface-variant text-center py-2">尚未选择宠物</div>
            )}

            {specialNeedType === 'medical' && (
              <div className="flex justify-between items-center text-on-surface-variant pt-3 border-t border-surface-container/50">
                <span>增值项 (医疗护理)</span>
                <span className="font-medium text-secondary">+¥25.00</span>
              </div>
            )}

            {specialNeedType === 'other' && tipAmount > 0 && (
              <div className="flex justify-between items-center text-on-surface-variant pt-3 border-t border-surface-container/50">
                <span className="truncate max-w-[140px]">{otherNeedDesc || '其他悬赏'}</span>
                <span className="font-medium text-primary">+¥{tipAmount.toFixed(2)}</span>
              </div>
            )}

            {isHoliday && (
              <div className="flex justify-between items-center text-red-500 pt-3 border-t border-red-100">
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">&#xef4b;</span> 节假日溢价 (5%)</span>
                <span className="font-medium">+¥{holidaySurcharge.toFixed(2)}</span>
              </div>
            )}
          </div>

          {isExceedLimit && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold border border-red-100 flex items-start gap-2">
              <span className="material-symbols-outlined text-sm shrink-0 mt-0.5">&#xe002;</span>
              <span>单次最多牵引2只中大犬或3只小犬，请修改或拆单。</span>
            </div>
          )}

          <div className="pt-6 border-t border-surface-container-high flex justify-between items-end">
            <span className="text-base font-bold mb-1">合计金额</span>
            <span className="text-4xl font-black text-primary">¥{totalPrice.toFixed(2)}</span>
          </div>

          <div className="space-y-4 pt-2">
            <button
              disabled={isExceedLimit}
              className={`w-full py-4 rounded-full btn-gradient text-base font-bold shadow-lg transition-all flex justify-center items-center gap-2 ${isExceedLimit ? "bg-stone-200 text-stone-500 cursor-not-allowed shadow-none" : "bg-primary text-white shadow-primary/30 hover:scale-[1.02] active:scale-95"}`}
              onClick={() => {
                if (isExceedLimit) return showAlert('订单超出平台安全牵引风控额度，请修改！');
                if (selectedPets.length === 0) return showAlert('请至少选择一只宠物！');
                if (!selectedAddress) return showAlert('请选择或添加上门地址！');
                if (!selectedTime) return showAlert('请选择期望上门时间！');

                if (specialNeedType === 'other') {
                  if (!otherNeedDesc.trim()) return showAlert('选择了其他需求，请简要填写需求描述！');
                  if (tipAmount <= 0) return showAlert('请填写合理的悬赏金额！');
                }

                const orderData = {
                  petIds: selectedPets.map(name => pets.find(p => p.name === name)?.id).filter(Boolean),
                  petNames: selectedPets,
                  serviceConfig: petConfigs,
                  address: selectedAddress,
                  scheduledTime: selectedTime,
                  specialNeedType,
                  otherNeedDesc: otherNeedDesc || '',
                  customTip: tipAmount || 0,
                  camPrice: camPrice || 0,
                };
                onPublish(orderData);
              }}
            >
              {isExceedLimit ? '限额阻断' : '确认支付并发布'}
            </button>
            <p className="text-center text-[10px] text-on-surface-variant leading-relaxed opacity-80">
              点击确认即表示您已阅读并同意 <a className="underline hover:text-primary transition-colors" href="#">服务协议</a> 与 <a className="underline hover:text-primary transition-colors" href="#">退改政策</a>
            </p>
          </div>

          <div className="bg-secondary/10 rounded-2xl p-4 flex gap-3 border border-secondary/20 items-start">
            <span className="material-symbols-outlined text-secondary shrink-0 mt-0.5">&#xe8e8;</span>
            <p className="text-[10px] text-on-surface-variant leading-snug opacity-90">
              <strong>Petopia 守护者协议</strong><br />
              本单由百万级家宠责任险全程承保，让您出门在外无后顾之忧。
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
};