import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Heart,
  Leaf,
  LifeBuoy,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Utensils,
  Scissors,
  Hospital,
  Home,
  Sparkles,
  Gift
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface CharityPageProps {
  showAlert?: (msg: string) => void;
}

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface ActivityItem {
  id: string;
  title: string;
  points: string;
  time: string;
  icon: React.ElementType;
  iconColor: string;
  pointsColor: string;
}

const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'fake-1',
    title: '流浪猫饱腹计划',
    points: '-200 能量',
    time: '2026.3.24 14:30',
    icon: Heart,
    iconColor: 'text-primary',
    pointsColor: 'text-primary',
  },
  {
    id: 'fake-2',
    title: '社区绝育支持',
    points: '-150 能量',
    time: '2026.3.22 09:15',
    icon: Heart,
    iconColor: 'text-secondary',
    pointsColor: 'text-secondary',
  },
  {
    id: 'fake-3',
    title: '每日签到奖励',
    points: '+20 能量',
    time: '2026.3.21 08:00',
    icon: CheckCircle2,
    iconColor: 'text-primary-container',
    pointsColor: 'text-primary-container',
  },
];

const STATS = [
  {
    label: '累计捐赠',
    value: '15',
    unit: '次',
    icon: Heart,
    textColor: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/20',
  },
  {
    label: '公益救助',
    value: '3',
    unit: '只',
    icon: LifeBuoy,
    textColor: 'text-secondary',
    bgColor: 'bg-secondary/10',
    borderColor: 'border-secondary/20',
  },
  {
    label: '连续活跃',
    value: '12',
    unit: '天',
    icon: CalendarDays,
    textColor: 'text-tertiary',
    bgColor: 'bg-tertiary/10',
    borderColor: 'border-tertiary/20',
  },
];

const PROJECTS = [
  {
    title: '流浪猫饱腹计划',
    progress: 68,
    participants: '236 位铲屎官参与捐赠',
    icon: Utensils,
    textColor: 'text-primary',
    bgColor: 'bg-primary/10',
    barColor: 'bg-primary',
    donateAmount: 50,
  },
  {
    title: '社区猫咪绝育行动',
    progress: 60,
    participants: '减少流浪，科学救助从绝育开始',
    icon: Scissors,
    textColor: 'text-secondary',
    bgColor: 'bg-secondary/10',
    barColor: 'bg-secondary',
    donateAmount: 50,
  },
  {
    title: '受伤宠物医疗救援',
    progress: 27,
    participants: '每一份积分都是生命的延续',
    icon: Hospital,
    textColor: 'text-tertiary',
    bgColor: 'bg-tertiary/10',
    barColor: 'bg-tertiary',
    donateAmount: 50,
  },
  {
    title: '温馨避难所扩建',
    progress: 56,
    participants: '为毛孩子们打造更宽敞的家',
    icon: Home,
    textColor: 'text-primary',
    bgColor: 'bg-primary/10',
    barColor: 'bg-primary',
    donateAmount: 50,
  },
];

export function CharityPage({ showAlert }: CharityPageProps) {
  const { user } = useAuth();
  const [energy, setEnergy] = useState(3280);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<typeof PROJECTS[0] | null>(null);
  const [donateAmount, setDonateAmount] = useState('');

  const addNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  }, []);

  const handleDonateClick = (project: typeof PROJECTS[0]) => {
    setSelectedProject(project);
    setDonateAmount(String(project.donateAmount));
    setActiveModal('donate');
  };

  const confirmDonate = () => {
    const amount = parseInt(donateAmount);
    if (!amount || amount <= 0) {
      addNotification('请输入有效的积分数量', 'error');
      return;
    }
    if (amount > energy) {
      addNotification('宠能量不足，快去完成任务获取吧！', 'error');
      return;
    }
    setEnergy(prev => prev - amount);
    const today = new Date();
    const dateStr = today.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(/\//g, '.');
    const newActivity: ActivityItem = {
      id: Math.random().toString(36).substring(7),
      title: selectedProject!.title,
      points: `-${amount} 能量`,
      time: dateStr,
      icon: Heart,
      iconColor: 'text-primary',
      pointsColor: 'text-primary',
    };
    setActivities(prev => [newActivity, ...prev]);
    setActiveModal(null);
    addNotification(`成功为"${selectedProject!.title}"捐赠 ${amount} 能量！`);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Notifications */}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={cn(
                'flex items-center gap-3 px-6 py-4 rounded-xl shadow-xl border backdrop-blur-md pointer-events-auto',
                n.type === 'success' ? 'bg-green-500/90 border-green-400 text-white' : 'bg-red-500/90 border-red-400 text-white'
              )}
            >
              {n.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              <span className="font-bold text-sm tracking-tight">{n.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className="relative mb-12 px-6 pt-12">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-secondary/20 text-secondary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                欢迎回来，爱心满满的铲屎官
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tighter text-on-surface mb-3 leading-tight">
              你的宠托邦拥有{' '}
              <motion.span
                key={energy}
                initial={{ scale: 1.2, color: '#f9873e' }}
                animate={{ scale: 1, color: '#a44a00' }}
                className="inline-block"
              >
                {energy.toLocaleString()}
              </motion.span>{' '}
              宠能量
            </h1>
            <div className="flex flex-col gap-1">
              <p className="text-on-surface-variant text-sm font-medium">
                你是第{' '}
                <span className="text-primary font-bold underline decoration-secondary underline-offset-4">108</span>{' '}
                位加入宠托邦的爱宠人士。
              </p>
              <p className="text-primary/60 text-[10px] italic">
                * 能量通过完成订单，签到，互动等任务获得
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, rotate: 10, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 3, scale: 1 }}
            transition={{ type: 'spring', damping: 12 }}
            className="hidden lg:block relative -mb-10 shrink-0"
          >
            <img
              alt="用户头像"
              className="w-56 h-56 rounded-xl object-cover border-[10px] border-surface-container-lowest editorial-shadow"
              src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="px-6 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STATS.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className={cn(
                'bg-surface-container-low p-6 rounded-xl flex flex-col gap-3 border-b-4 border-l-4 transition-transform duration-300',
                stat.borderColor
              )}
            >
              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', stat.bgColor)}>
                <stat.icon size={20} className={cn(stat.textColor)} />
              </div>
              <div>
                <p className="text-on-surface-variant font-bold text-xs uppercase tracking-wider">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-on-surface">
                  {stat.value} <span className="text-base font-medium">{stat.unit}</span>
                </h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="px-6 grid grid-cols-1 lg:grid-cols-3 gap-10 mb-8">
        {/* Project Grid */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">公益进展计划</h2>
            <button className="text-primary font-bold text-xs hover:underline cursor-pointer">查看全部</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PROJECTS.map((project, index) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-surface-container-lowest p-5 rounded-lg editorial-shadow flex flex-col gap-4"
              >
                <div className="flex justify-between items-start">
                  <div className={cn('p-2.5 rounded-xl', project.bgColor)}>
                    <project.icon size={20} className={project.textColor} />
                  </div>
                  <span className={cn('font-bold text-sm', project.textColor)}>{project.progress}%</span>
                </div>
                <div>
                  <h4 className="font-bold text-base mb-1.5 text-on-surface">{project.title}</h4>
                  <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={cn('h-full rounded-full', project.barColor)}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-on-surface-variant flex-1 line-clamp-1">{project.participants}</p>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDonateClick(project)}
                      className={cn(
                        'text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm hover:brightness-110 flex-shrink-0 cursor-pointer transition-all',
                        project.barColor
                      )}
                    >
                      立即捐赠
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">最近动态</h2>
          <div className="bg-surface-container p-6 rounded-xl flex flex-col gap-5 overflow-hidden">
            <div className="flex flex-col gap-5 max-h-[360px] overflow-y-auto no-scrollbar">
              <AnimatePresence initial={false}>
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    layout
                    initial={{ opacity: 0, x: -20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{
                      layout: { type: 'spring', stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                      height: { duration: 0.3 },
                    }}
                    className="flex items-center gap-3 group cursor-pointer shrink-0 overflow-hidden"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <activity.icon size={16} className={activity.iconColor} />
                    </div>
                    <div className="flex-1 border-b border-outline/10 pb-3">
                      <div className="flex justify-between items-center mb-0.5">
                        <h5 className="font-bold text-on-surface text-xs sm:text-sm">{activity.title}</h5>
                        <span className={cn('font-bold text-[10px] sm:text-xs', activity.pointsColor)}>{activity.points}</span>
                      </div>
                      <p className="text-[9px] sm:text-[10px] text-on-surface-variant">{activity.time}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <button className="w-full mt-2 py-2.5 rounded-full border-2 border-primary/20 text-primary font-bold text-xs hover:bg-primary/5 transition-colors cursor-pointer active:scale-95">
              查看历史记录
            </button>
          </div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-tertiary/20 to-primary/10 rounded-xl p-5 flex items-center gap-3 relative overflow-hidden group cursor-pointer"
          >
            <div className="relative z-10">
              <h4 className="font-bold text-on-surface text-sm mb-0.5">升级高级会员</h4>
              <p className="text-[10px] text-on-surface-variant/70">解锁更多爱心成就勋章</p>
            </div>
            <Sparkles size={48} className="text-tertiary absolute -right-1 -bottom-1 opacity-20 rotate-12 group-hover:rotate-45 transition-transform duration-500 fill-current" />
          </motion.div>
        </div>
      </div>

      {/* Donate Modal */}
      <AnimatePresence>
        {activeModal === 'donate' && selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-surface-container-lowest rounded-[2rem] w-full max-w-sm shadow-2xl border border-surface-container-high overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8">
                <h3 className="text-2xl font-black text-on-surface mb-1">捐赠项目</h3>
                <p className="text-sm text-on-surface-variant mb-6">{selectedProject.title}</p>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">捐赠积分</label>
                    <input
                      type="number"
                      value={donateAmount}
                      onChange={e => setDonateAmount(e.target.value)}
                      placeholder="请输入积分数量"
                      className="w-full h-14 px-4 rounded-xl bg-surface-container border-none focus:ring-2 focus:ring-primary/30 outline-none text-lg font-bold text-on-surface"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {[50, 100, 200, 500].map(amount => (
                      <button
                        key={amount}
                        onClick={() => setDonateAmount(String(amount))}
                        className="px-4 py-2 bg-surface-container-high hover:bg-primary hover:text-white rounded-full text-sm font-bold text-on-surface-variant transition-colors"
                      >
                        {amount}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    当前可用：<span className="font-black text-primary">{energy.toLocaleString()}</span> 积分
                  </p>
                </div>
              </div>
              <div className="p-6 border-t border-surface-container-high flex gap-3">
                <button
                  onClick={() => setActiveModal(null)}
                  className="flex-1 py-3.5 bg-surface-container-high text-on-surface-variant font-bold rounded-xl hover:bg-surface-container transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={confirmDonate}
                  className="flex-1 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dim transition-colors jelly-cta"
                >
                  确认捐赠
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
