import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  AlertTriangle,
  Search,
  ChevronRight,
  MapPin,
  Heart,
  Store,
  ChevronLeft,
  ArrowLeft,
  ShoppingBasket,
  Star,
  ShieldCheck,
  Zap
} from 'lucide-react';

const mallProducts = [
  { id: 1, store: '毛孩子严选小店', name: '【阳光限定】猫咪逗猫棒套装（5件套）', price: '¥39.90', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDndmNuan4lOogaX1gfgB6EGefmGjL_DUz8DaM7uuMQa738lJb78CHoLc5kCllUqKGbLVLJwkOwr_vGyf3psK6YVDn8cuH-h6ZIBLObFvO6guMsaSBPuf_sQ74E17AUc3Ar1PQ1OGs6De4MRUqdkgWsUmvkEyz2Dl0twIaIydfrtxUydI0KaXUb2X_H_d3Xn73_zj-QCQx1rcnsiQ5dxXuPbeRv6Sctv2K8dj3hWG6VbjUzQ2lpvRk_j3taKnH1I8sK0FaJNz8UrPI=s400' },
  { id: 2, store: '爪爪精选宠物馆', name: '天然豆腐猫砂 6L 除臭型', price: '¥58.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBC-PREjL_YqTQovJ6U7uooFJO5Rs8Cekat-nI5fu6bY9fihQb15iT624AZ1eGh1AgT48ziqTQNVD1jVrWYols3T19VThv9X3J6zuJBwkMnwDo7sYVZDhOE3KM4HOlrswCKVOquBovdN8AVlgSNIaEiZWzkXGg1OyvyFNzvOsv4lLG2yLU1pX4ydn7mB8zcGjc91C16pHDru5LgS9d__nfeXeNULzWxSe9zkLnaGvQtLBgZMK-sPaQM4mQKHQtW-4yiqnGtpzoySeQ=s400' },
  { id: 3, store: '爱宠之家生活馆', name: '宠物自动饮水机（不锈钢滤芯版）', price: '¥129.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGx8S9UucQHDM5PhWPo06tIJQHg5fRjvNkecOmyzPyW8dsIOqZP_1vEYu4rmaHvieC9sV-0pAy5afFV9c1-E_cwyBNXeZGnUDff5gP-DiqZOPkm1ZfWShu0gL1kxN7rEkK8_nPKtLkSmqDJNmzl1AwBMHvYkFIk9PLnGj297Dl7o8i-8ZvH8nk5jF3Pu1a13D-xelrjm-iT2PaAj8OkNYkvrg_NXRzBfbf8OU4l3zXbgvjbUObFUebtgCXao5Y0IdsQumh1eTNFe8=s400' },
  { id: 4, store: '阳光宠物直营', name: '进口渴望鸡肉味成猫粮 5.4kg', price: '¥458.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4oqLM1MzU70cikGKt5VQ-AdrWE6iilDJlxTUhLNtQcfkFeJkR9Otg69ktuxWVItBsP1apZs6p1xI_XWUPUMJve-kMGYsORTGpZn-ezvrrGWLeBjJI1CGjXpjC4UCNWs6Ec1M8JV-Qhu7erizfMDfmrUWXobeTwFXTILMycRHZxiL7hg5HhOv4m8IxSefNUVtnVo_Le0cVoI-x7cPKX4RTWAy1_7g057mZxrvSXRjsXUVuU5b5woKKAffDSX4JOjjwDVhHvNIakJs=s400' },
  { id: 5, store: '毛孩子严选小店', name: '狗狗牵引绳 防爆冲 M码（送拾便袋）', price: '¥45.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBBs4RBjUM-zK2NOJNHs4mOgqaFgROnyx7ghFrlY5EEW3dyU1qPiB2hgY15ywB_-s53eEuwPX9Vc_Qg5nETZ6kMCKftvHSCxjH-C_iiZ5NmYoYVP1kdt3l5EUV_44OKOFoV5oe9vfD-_CXLsdvH__gP81QtGXbh0a5tkbElJB22U7QoedvUn-5DiDHGS7ugAb0LFLWHDcT4bJ8KhpePJvvHwn7BS3qV2XfnoWyiZZXSU7aEaQkFZpXHAaEbNrfFL61L9yGg7i4dzJ4=s400' },
  { id: 6, store: '爪爪精选宠物馆', name: '宠物外出便携包 透气款', price: '¥89.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAeIUEhKQg-iCpPlevLIqUQ3XOwejfx-eB2W08bsixOrOBB3awFqivg12MdHEiNBCsGpa5zH5d0xPyGYc94msU1u9FN6UzwC3bsx5ZVSzNQ4pnSiXFpKY-Uyadi7VqgUoox2wd1dPVx-TH_FKTrhHj--ECuZvviSmd-5cWmpNeVhqjQrPWL4X5BaET_ywkvL9C29eLGhJWZsKAJ7kMxn92YU06WqmHKyTOmV39JXQjlMwO8E5IBJ-3INRdd0apwg_rBEY6L-E_VmRk=s400' },
  { id: 7, store: '爱宠之家生活馆', name: '猫咪喂食器 定时定量款（APP可控）', price: '¥199.00', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBbveoKPGsyhgPLQ30LmP-3OC5Mj4536S0AdaR3aDq8Grr7o_qqj4reDAKRPe_yy8PImMTZSTS6qrT-j2WKV8msR_4OQAFrwmqbL8gGOkB605KhAe35L7XO6o81b2P47944qBGXkNtprmiAiu0ozgDtlPblTuUh0OsVGdByIpqXNskva8OjTRlvBZt66SD0jzhubyeMQpcnm7F3siObTi1cyF8KoeI0aD6NquF4R4yhMIYERERHomTonCwJIdUMUL2f5rfTFiEC31s=s400' },
  { id: 8, store: '阳光宠物直营', name: '宠物湿巾 杀菌率99.9% 80抽装', price: '¥28.80', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDoY7ZeQV-BqWXH1yhrsEAnPEdD4qVsu3IeqJzitaBR6XyuVmbsDwqD2vz1v0nOKx2_Q0O0APtNwrZ98sLVXm_R3c_utqoG83B0HY0ftVIEBNgTIizDfz1fCuI5KvLiTpNMjgygkdEOYQHmI4u5oAHk4w1TLxN-lssNKkXh8OL_NubxMJXHUn_yYPNk1KRt-IoONsYvDDLWlibamp8DmOCiiJr6FQWuAjtRiWfS0YeWS5Rcd5ZQsUIya62rYYn2iVLtVM2VT3IOW3w=s400' },
];

const groupBuyProducts = [
  { id: 1, name: 'PIDAN 豆腐混合猫砂 6L*4包', description: '快速结团低粉尘，除臭效果持久，适合多猫家庭', originalPrice: 148, price: 89, tag: '即将成团', stock: 12, target: 16, image: '/uploads/PIDAN 豆腐混合猫砂 6L4包.png' },
  { id: 2, name: '渴望鸡肉味成猫粮 5.4kg', description: '北美原装进口，粗蛋白含量40%以上，增强免疫力', originalPrice: 598, price: 458, tag: '低价抢购', stock: 9, target: 10, image: '/uploads/渴望鸡肉味成猫粮 5.4kg.png' },
  { id: 3, name: '王小芬手作宠物鲜食 500g', description: '当日现做，零添加防腐剂，人用级别食材，猫咪超爱', originalPrice: 35, price: 22, tag: '人气推荐', stock: 4, target: 10, image: '/uploads/王小芬手作宠物鲜食 500g.png' },
  { id: 4, name: '霍曼三代宠物智能饮水机', description: '循环活水，宽电压全球适用，2.5L大容量', originalPrice: 259, price: 179, tag: '拼团特惠', stock: 6, target: 8, image: '/uploads/霍曼三代宠物智能饮水机.png' },
  { id: 5, name: '纽顿 T11 无谷全猫粮 2kg', description: '加拿大原装进口，无谷配方，呵护肠胃，适合全年龄段', originalPrice: 320, price: 218, tag: '热门拼团', stock: 11, target: 15, image: '/uploads/纽顿 T11 无谷全猫粮 2kg.png' },
  { id: 6, name: '派旺全自动宠物喂食器', description: 'APP远程控制，定时定量，双供电模式，断网不断粮', originalPrice: 399, price: 268, tag: '限时拼团', stock: 5, target: 10, image: '/uploads/派旺全自动宠物喂食器.png' },
];

const localServices = [
  { id: 1, name: '爱宠之家美容馆（阳光南门店）', tags: ['5年店', '猫狗双修'], distance: '450m', score: 4.9, services: [{ name: '精致洗护', price: 88 }, { name: '造型精修', price: 158 }], image: '/uploads/爱宠之家美容馆（阳光南门店）.png' },
  { id: 2, name: '瑞鹏宠物医院（朝阳北路）', tags: ['连锁认证', '24h急诊'], distance: '1.2km', score: 4.8, services: [{ name: '狂犬疫苗', price: 58 }, { name: '猫三联疫苗', price: 198 }], image: '/uploads/瑞鹏宠物医院（朝阳北路）.png' },
  { id: 3, name: '毛孩子SPA馆', tags: ['药浴专家', '进口设备'], distance: '800m', score: 4.7, services: [{ name: '碳酸泉SPA', price: 128 }, { name: '洁耳护爪套餐', price: 38 }], image: '/uploads/毛孩子SPA馆.png' },
  { id: 4, name: '阳光宠物诊所（城东分店）', tags: ['社区老店', '义诊服务'], distance: '650m', score: 4.6, services: [{ name: '基础体检', price: 68 }, { name: '体内驱虫', price: 45 }], image: '/uploads/阳光宠物诊所（城东分店）.png' },
  { id: 5, name: '爪爪宠物生活馆（阳光总店）', tags: ['金牌店铺', '猫咪专属'], distance: '1.5km', score: 4.9, services: [{ name: '日式精洗', price: 168 }, { name: '宠物摄影套餐', price: 299 }], image: '/uploads/爪爪宠物生活馆（阳光总店）.png' },
  { id: 6, name: '萌兽宠物酒店（24h托管）', tags: ['24h托管', '全程监控'], distance: '2.1km', score: 4.8, services: [{ name: '单日托管', price: 128 }, { name: '周卡套餐（7天）', price: 756 }], image: '/uploads/萌兽宠物酒店（24h托管）.png' },
];

interface ShopPageProps {
  showAlert?: (msg: string) => void;
}

const Overlay = ({
  isOpen,
  onClose,
  children,
  title
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 180 }}
        className="fixed inset-0 z-[100] bg-background"
      >
        <div className="max-w-6xl mx-auto px-8 py-12 h-full flex flex-col">
          <header className="flex items-center gap-8 mb-12 pb-8 border-b border-surface-container-high">
            <button
              onClick={onClose}
              className="group flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-surface-container transition-colors"
            >
              <ArrowLeft size={24} className="text-on-surface group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold text-sm text-on-surface">返回</span>
            </button>
            <div className="h-8 w-[2px] bg-surface-container-high" />
            <h2 className="text-3xl font-black italic tracking-tighter uppercase text-primary">
              {title}
            </h2>
          </header>
          <div className="flex-1 overflow-y-auto pr-4">
            {children}
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

const GroupBuyCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % groupBuyProducts.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const item = groupBuyProducts[currentIndex];

  return (
    <div className="relative h-full overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex-1 flex gap-6 items-center"
        >
          <div className="w-1/2 h-44 rounded-xl overflow-hidden relative shadow-sm">
            <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute top-2 left-2 px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-full shadow-lg">
              {item.tag}
            </div>
          </div>
          <div className="flex-1 space-y-3">
            <h4 className="text-xl font-bold leading-tight text-on-surface">{item.name}</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-primary">¥{item.price}</span>
              <span className="text-xs text-on-surface/30 line-through tracking-wider">¥{item.originalPrice}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter opacity-60">
                <span>火热拼团中 {item.stock} / {item.target}</span>
                <span className="text-primary">省 ¥{item.originalPrice - item.price}</span>
              </div>
              <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.stock / item.target) * 100}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-0 right-0 flex gap-1">
        <button onClick={() => setCurrentIndex((prev) => (prev - 1 + groupBuyProducts.length) % groupBuyProducts.length)} className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high hover:bg-primary hover:text-white transition-colors text-on-surface"><ChevronLeft size={16} /></button>
        <button onClick={() => setCurrentIndex((prev) => (prev + 1) % groupBuyProducts.length)} className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high hover:bg-primary hover:text-white transition-colors text-on-surface"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
};

export function ShopPage({ showAlert }: ShopPageProps) {
  const [activeOverlay, setActiveOverlay] = useState<string | null>(null);

  return (
    <div className="min-h-screen p-8 max-w-[1300px] mx-auto space-y-6">


      {/* Bento Grid */}
      <section className="grid grid-cols-12 gap-5 min-h-[600px]">
        {/* Carousel Group Buy */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setActiveOverlay('groupbuy')}
          className="col-span-8 bg-gradient-to-br from-surface-container-low to-primary/5 rounded-2xl p-6 cursor-pointer border border-surface-container-high hover:shadow-xl hover:shadow-primary/10 transition-all"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="text-primary" size={20} />
              <h3 className="text-xl font-bold italic tracking-tight text-on-surface">热点拼团 · 邻里拼拼</h3>
            </div>
            <ChevronRight className="text-primary opacity-20" size={20} />
          </div>
          <GroupBuyCarousel />
        </motion.div>

        {/* Mall Entry */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setActiveOverlay('mall')}
          className="col-span-4 bg-tertiary/5 rounded-2xl p-6 justify-center items-center text-center space-y-4 cursor-pointer border border-surface-container-high hover:shadow-xl hover:shadow-tertiary/10 transition-all"
        >
          <div className="w-16 h-16 bg-tertiary text-white rounded-2xl flex items-center justify-center shadow-lg mx-auto">
            <ShoppingBasket size={32} />
          </div>
          <div>
            <h4 className="text-2xl font-black italic tracking-tighter uppercase text-on-surface">精选商城</h4>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Pet Planet Mall</p>
          </div>
          <div className="flex gap-2 justify-center">
            <span className="text-[9px] font-black px-2 py-0.5 bg-tertiary/10 text-tertiary rounded">正品保障</span>
            <span className="text-[9px] font-black px-2 py-0.5 bg-tertiary/10 text-tertiary rounded">闪电送达</span>
          </div>
        </motion.div>

        {/* Local Services */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setActiveOverlay('services')}
          className="col-span-8 bg-secondary/5 rounded-2xl p-6 cursor-pointer border border-surface-container-high hover:shadow-xl hover:shadow-secondary/10 transition-all"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold tracking-tight text-on-surface">附近宠物服务 · 阳光站</h3>
              <p className="text-[10px] text-secondary font-black uppercase tracking-[0.2em] opacity-50">Local Care & Grooming</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <img key={i} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=PetStore${i}`} className="w-8 h-8 rounded-full border-2 border-white" />
                ))}
              </div>
              <span className="text-[10px] font-black opacity-30">+42 店</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {localServices.slice(0, 2).map((store, i) => (
              <div key={i} className="bg-white/40 p-4 rounded-xl flex gap-4 hover:bg-white transition-colors cursor-pointer">
                <img src={store.image} className="w-20 h-20 rounded-lg object-cover shrink-0" referrerPolicy="no-referrer" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-sm font-bold text-on-surface leading-tight">{store.name}</h4>
                    <Zap size={14} className="text-secondary shrink-0" />
                  </div>
                  <p className="text-[10px] opacity-40 mt-0.5">{store.distance} · {store.tags[0]}</p>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-xs font-black text-secondary">¥{store.services[0].price} 起</span>
                    <span className="text-[9px] opacity-30 font-bold uppercase">已售 1.2k</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Ad Banner */}
        <motion.div
          whileHover={{ y: -4 }}
          className="col-span-4 bg-secondary/10 rounded-2xl overflow-hidden group p-0 relative border border-surface-container-high"
        >
          <div className="absolute inset-0 z-0">
            <img src="https://images.unsplash.com/photo-1548191265-22041ee4422e?q=80&w=600&auto=format&fit=crop" className="w-full h-full object-cover opacity-10" referrerPolicy="no-referrer" />
          </div>
          <div className="relative z-10 flex flex-col justify-between h-full p-6">
            <div className="flex justify-between items-start">
              <span className="text-[8px] font-black uppercase text-secondary/40 tracking-[0.3em]">Commercial</span>
              <ChevronRight size={14} className="text-secondary opacity-0 group-hover:opacity-40 transition-opacity" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-secondary leading-tight italic">皇家皇家幼猫粮<br />限量拼拼卷免费领</h4>
              <p className="text-[9px] font-medium opacity-50">点击前往领券入口</p>
            </div>
          </div>
        </motion.div>

        {/* SOS */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => setActiveOverlay('emergency')}
          className="col-span-6 bg-gradient-to-r from-primary to-primary-container rounded-2xl p-5 cursor-pointer shadow-lg shadow-primary/20"
        >
          <div className="flex items-center gap-5 h-full">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center text-white">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black italic tracking-tighter text-white uppercase">物资告急中心</h3>
              <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest mt-0.5">Community SOS Hub</p>
            </div>
            <ChevronRight className="text-white ml-auto opacity-50" size={18} />
          </div>
        </motion.div>

        {/* Merchant */}
        <motion.div
          whileHover={{ y: -4 }}
          className="col-span-6 bg-[#383835] text-white rounded-2xl p-5 cursor-default border border-[#383835]/10"
        >
          <div className="flex items-center gap-5 h-full relative">
            <div className="w-12 h-12 bg-secondary/10 backdrop-blur-md rounded-lg flex items-center justify-center text-secondary border border-secondary/20">
              <Store size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-white">商户零成本入驻</h3>
              <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest mt-0.5">Merchant Ecosystem</p>
            </div>
            <button className="ml-auto text-[9px] font-black uppercase tracking-widest bg-secondary text-white px-5 py-2 rounded-lg hover:shadow-lg transition-all">
              合作达成
            </button>
          </div>
        </motion.div>
      </section>

      {/* Overlays */}
      <Overlay isOpen={activeOverlay === 'groupbuy'} onClose={() => setActiveOverlay(null)} title="社区好物拼团">
        <div className="grid grid-cols-3 gap-6 pb-20">
          {groupBuyProducts.map(item => (
            <div key={item.id} className="bg-surface-container-low/50 border border-surface-container-high rounded-2xl p-6 space-y-4 hover:bg-white hover:shadow-xl hover:shadow-primary/10 transition-all cursor-pointer">
              <div className="h-44 bg-surface-container-high rounded-xl overflow-hidden relative">
                <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute top-2 right-2 bg-primary text-white text-[9px] font-black px-2 py-0.5 rounded">省 ¥{item.originalPrice - item.price}</div>
              </div>
              <h5 className="font-bold text-lg leading-tight tracking-tight text-on-surface">{item.name}</h5>
              <p className="text-xs text-on-surface-variant line-clamp-2">{item.description}</p>
              <div className="flex justify-between items-baseline">
                <div className="flex flex-col">
                  <span className="text-xs opacity-30 line-through">¥{item.originalPrice}</span>
                  <span className="text-2xl font-black text-primary italic">¥{item.price}</span>
                </div>
                <button className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-black tracking-widest italic hover:bg-primary-dim transition-colors jelly-cta">立即参团</button>
              </div>
            </div>
          ))}
        </div>
      </Overlay>

      <Overlay isOpen={activeOverlay === 'services'} onClose={() => setActiveOverlay(null)} title="阳光小区附近服务">
        <div className="space-y-6 pb-20">
          <div className="flex gap-4 mb-8 overflow-x-auto pb-4">
            {['全部服务', '洗护美容', '疫苗接种', '日常体检', '上门救急'].map(cat => (
              <button key={cat} className="whitespace-nowrap px-6 py-2 rounded-full border border-surface-container-high text-xs font-bold text-on-surface hover:bg-secondary hover:text-white hover:border-secondary transition-all">
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {localServices.map((store, i) => (
              <div key={i} className="flex gap-5 bg-surface-container-low/50 border border-surface-container-high p-5 rounded-2xl hover:bg-white hover:shadow-xl transition-all cursor-pointer">
                <div className="w-36 h-28 rounded-xl overflow-hidden shadow-sm relative shrink-0">
                  <img src={store.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute bottom-2 right-2 bg-white/90 px-2.5 py-1 rounded-full flex items-center gap-1 text-[10px] font-black shadow-sm">
                    <Star size={10} fill="#f9873e" stroke="none" className="text-primary-container" /> {store.score}
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h5 className="text-base font-bold tracking-tight text-on-surface leading-tight">{store.name}</h5>
                    <button className="px-4 py-1.5 bg-secondary text-white rounded-lg text-xs font-bold shrink-0 hover:bg-secondary-dim transition-colors jelly-cta">去预约</button>
                  </div>
                  <p className="text-[10px] opacity-40 font-bold uppercase tracking-widest flex items-center gap-1">
                    <MapPin size={10} /> {store.distance} · {store.tags.join(' · ')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {store.services.map(service => (
                      <div key={service.name} className="flex justify-between items-center px-3 py-2 bg-white/60 rounded-lg border border-surface-container-high/30">
                        <span className="text-xs font-medium opacity-70 text-on-surface">{service.name}</span>
                        <span className="text-xs font-black text-secondary">¥{service.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Overlay>

      <Overlay isOpen={activeOverlay === 'emergency'} onClose={() => setActiveOverlay(null)} title="SOS 自救广场">
        <div className="max-w-4xl mx-auto space-y-12 py-10">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none text-on-surface">Emergency Hub</h3>
            <p className="text-on-surface/40 font-medium">断粮、断药、急需接应？邻居与官方门店随时待命</p>
          </div>

          <div className="grid grid-cols-2 gap-8 px-4">
            <div className="bg-primary/5 p-10 rounded-2xl border border-primary/10 text-center space-y-6 hover:bg-primary/10 transition-colors cursor-pointer group">
              <Store size={48} className="text-primary mx-auto group-hover:scale-110 transition-transform" />
              <div>
                <h6 className="text-xl font-bold text-on-surface">商家应急白名单</h6>
                <p className="text-[10px] opacity-50 uppercase font-black tracking-widest mt-1">Merchant Fast-Pass</p>
              </div>
              <p className="text-xs opacity-60 px-4">匹配本小区周边优先配送店，最快 15 分钟送达。</p>
              <button className="w-full py-3 bg-primary text-white rounded-xl font-black text-sm jelly-cta hover:bg-primary-dim transition-colors" onClick={() => showAlert?.('正在呼叫白名单商户...')}>立刻呼叫白名单商户</button>
            </div>
            <div className="bg-tertiary/5 p-10 rounded-2xl border border-tertiary/10 text-center space-y-6 hover:bg-tertiary/10 transition-colors cursor-pointer group">
              <Heart size={48} className="text-tertiary mx-auto group-hover:scale-110 transition-transform" />
              <div>
                <h6 className="text-xl font-bold text-on-surface">邻里借粮/公益互助</h6>
                <p className="text-[10px] opacity-50 uppercase font-black tracking-widest mt-1">Citizen Assistance</p>
              </div>
              <p className="text-xs opacity-60 px-4">向阳光小区发布信息。诚信互助，回报积分。</p>
              <button className="w-full py-3 bg-tertiary text-white rounded-xl font-black text-sm jelly-cta hover:bg-[#5e3691] transition-colors" onClick={() => showAlert?.('发布互助广播...')}>发布互助广播</button>
            </div>
          </div>
        </div>
      </Overlay>

      <Overlay isOpen={activeOverlay === 'mall'} onClose={() => setActiveOverlay(null)} title="宠邻星球精选商城">
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-primary/50" size={18} />
            <input
              type="text"
              placeholder="搜索商品..."
              className="w-full pl-14 pr-6 py-4 rounded-2xl text-sm text-on-surface placeholder:text-on-surface-variant outline-none border-2 border-primary-container/20 bg-background focus:border-primary-container/50 transition-colors"
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-6 pb-20">
          {mallProducts.map((product) => (
            <div key={product.id} className="group cursor-pointer">
              <div className="aspect-square bg-surface-container-low rounded-xl overflow-hidden relative mb-3">
                <img
                  src={product.image || `https://picsum.photos/seed/${product.id}/300/300`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                  alt={product.name}
                />
              </div>
              <p className="text-[10px] text-on-surface-variant mb-1">{product.store}</p>
              <h5 className="font-bold text-sm text-on-surface line-clamp-2">{product.name}</h5>
              <div className="flex justify-between items-center mt-2">
                <span className="text-lg font-black text-tertiary italic">{product.price}</span>
                <ShoppingBasket size={18} className="text-on-surface/20 group-hover:text-tertiary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </Overlay>
    </div>
  );
}
