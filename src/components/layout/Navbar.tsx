import { useNavigate } from 'react-router-dom';
import { Search, Bell } from 'lucide-react';

export const Navbar = () => {
  const navigate = useNavigate();
  return (
    <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-6 py-4 glass md:pl-72">
      <div className="flex items-center gap-4">
        <span className="md:hidden text-xl font-bold text-on-surface font-headline">The Sanctuary</span>
        <div className="hidden md:flex items-center bg-surface-container-low px-4 py-2 rounded-full">
          <Search size={18} className="text-on-surface-variant/60" />
          <input
            type="text"
            placeholder="搜索优质宠物服务"
            className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-64"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative cursor-pointer">
          <Bell size={20} className="text-on-surface-variant" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
        </div>
        <img
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
          alt="User"
          className="w-10 h-10 rounded-full border-2 border-secondary-container object-cover bg-surface-container"
        />
      </div>
    </nav>
  );
};