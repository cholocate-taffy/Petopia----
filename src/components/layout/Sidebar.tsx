import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, ShoppingBag, MessageCircle, User, ChevronDown, LogOut, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const navItems = [
    { id: 'home', label: '首页', icon: Home, path: '/owner' },
    { id: 'community', label: '社区', icon: Users, path: '/owner/community' },
    { id: 'shop', label: '商店', icon: ShoppingBag, path: '/owner/shop' },
    { id: 'messages', label: '消息', icon: MessageCircle, path: '/owner/messages' },
    ...(user?.role === 'admin' ? [{ id: 'admin', label: '管理后台', icon: ShieldCheck, path: '/admin' }] : []),
    { id: 'profile', label: '个人中心', icon: User, path: '/owner/profile' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="hidden md:flex flex-col w-64 fixed left-0 top-0 h-full py-8 px-4 bg-[#FFFCF7] rounded-r-xl z-40">
      {/* Logo / Brand */}
      <div className="mb-8 px-4">
        <h1 className="text-xl font-black text-on-surface font-headline">宠邻</h1>
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-headline">高端宠物护理</p>
      </div>

      {/* Avatar with Dropdown */}
      <div className="relative mb-8 px-4">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-surface-container-low transition-colors"
        >
          <img
            src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
            alt="User"
            className="w-12 h-12 rounded-full border-2 border-secondary-container object-cover bg-surface-container"
          />
          <div className="flex-1 text-left">
            <p className="font-bold text-sm text-on-surface truncate">{user?.name || '用户'}</p>
            <p className="text-xs text-on-surface-variant truncate">{user?.phone || ''}</p>
          </div>
          <ChevronDown size={18} className={cn("text-on-surface-variant transition-transform", showDropdown && "rotate-180")} />
        </button>

        {showDropdown && (
          <div className="absolute top-full left-4 right-4 mt-2 bg-surface-container-low rounded-xl shadow-lg border border-outline-variant/30 overflow-hidden z-50">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-error hover:bg-surface-container transition-colors"
            >
              <LogOut size={18} />
              <span className="font-medium">退出登录</span>
            </button>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={cn(
              'w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all font-headline text-sm',
              isActive(item.path)
                ? 'btn-gradient text-white font-bold'
                : 'text-on-surface-variant/50 hover:bg-white/20'
            )}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
        <button
          onClick={() => navigate('/owner/charity')}
          className={cn(
            'w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all font-headline text-sm',
            isActive('/owner/charity')
              ? 'btn-gradient text-white font-bold'
              : 'text-on-surface-variant/50 hover:bg-white/20'
          )}
        >
          <Heart size={20} className={isActive('/owner/charity') ? 'fill-white' : ''} />
          <span>公益</span>
        </button>
      </nav>
    </aside>
  );
};