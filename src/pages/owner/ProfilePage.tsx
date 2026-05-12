import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ClipboardList, Map as MapIcon, MessageCircle, UserMinus, PlusCircle, Star, LogOut, PawPrint as Pets } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { communityApi, userApi, messageApi } from '../../services/api';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, avatar: string) => void;
  initialName: string;
  initialAvatar: string;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialName,
  initialAvatar
}) => {
  const [name, setName] = React.useState(initialName);
  const [avatar, setAvatar] = React.useState(initialAvatar);

  React.useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setAvatar(initialAvatar);
    }
  }, [isOpen, initialName, initialAvatar]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-surface-container-lowest rounded-[2rem] w-full max-w-md shadow-2xl border border-outline-variant/30 overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-surface-container-low p-6 border-b border-outline-variant/20 flex justify-between items-center">
              <h3 className="text-2xl font-black text-on-surface tracking-tight">编辑个人资料</h3>
              <button onClick={onClose} className="text-on-surface-variant hover:text-secondary transition-colors"><PlusCircle size={24} className="rotate-45" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">昵称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-secondary/30 outline-none text-sm font-bold"
                  placeholder="请输入昵称"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">头像 URL</label>
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-secondary/30 outline-none text-sm font-bold"
                  placeholder="请输入图片URL"
                />
              </div>
              {avatar && (
                <div className="flex justify-center">
                  <img src={avatar} className="w-20 h-20 rounded-full object-cover border-2 border-secondary" alt="Preview" onError={(e) => e.currentTarget.style.display = 'none'} />
                </div>
              )}
            </div>

            <div className="bg-surface-container-low p-6 border-t border-outline-variant/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>取消</Button>
              <Button variant="secondary" onClick={() => { onSave(name, avatar); onClose(); }}>保存</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface OwnerProfileScreenProps {
  pets: any[];
  addresses: string[];
  showConfirm: (msg: string, onConfirm: () => void) => void;
  showPrompt: (msg: string, onConfirm: (val: string) => void, def?: string) => void;
  onOpenAddPet: () => void;
  onEditPet: (pet: any) => void;
  user: any;
  onRecharge: () => void;
  onUpdateUser: (name: string, avatar: string) => void;
  isEditProfileModalOpen: boolean;
  onOpenEditProfileModal: () => void;
  onCloseEditProfileModal: () => void;
  navigateToMessages?: (conversationId: string) => void;
}

export const OwnerProfileScreen: React.FC<OwnerProfileScreenProps> = ({ 
  pets, 
  addresses, 
  showConfirm, 
  showPrompt, 
  onOpenAddPet, 
  onEditPet, 
  user, 
  onRecharge, 
  onUpdateUser, 
  isEditProfileModalOpen, 
  onOpenEditProfileModal, 
  onCloseEditProfileModal, 
  navigateToMessages 
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = React.useState<any[]>([]);
  const [loadingFavorites, setLoadingFavorites] = React.useState(false);
  const [followingUsers, setFollowingUsers] = React.useState<any[]>([]);
  const [loadingFollowing, setLoadingFollowing] = React.useState(false);
  const [showFollowingModal, setShowFollowingModal] = React.useState(false);
  const [followingSearch, setFollowingSearch] = React.useState('');

  React.useEffect(() => {
    if (user?.id) {
      loadFavorites();
      loadFollowing();
    }
  }, [user?.id]);

  const loadFavorites = async () => {
    setLoadingFavorites(true);
    try {
      const data = await communityApi.getFavorites();
      setFavorites(data);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setLoadingFavorites(false);
    }
  };

  const loadFollowing = async () => {
    setLoadingFollowing(true);
    try {
      const data = await userApi.getFollowing(user.id);
      setFollowingUsers(data);
    } catch (err) {
      console.error('Failed to load following:', err);
    } finally {
      setLoadingFollowing(false);
    }
  };

  const handleUnfollow = async (targetUserId: string) => {
    try {
      await userApi.unfollow(targetUserId);
      setFollowingUsers(prev => prev.filter(u => u.id !== targetUserId));
    } catch (err) {
      console.error('Failed to unfollow:', err);
    }
  };

  const handleMessage = async (targetUserId: string) => {
    try {
      const { conversationId } = await messageApi.getOrCreateConversation(targetUserId);
      setShowFollowingModal(false);
      if (navigateToMessages) {
        navigateToMessages(conversationId);
      }
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
  };

  const filteredFollowing = followingUsers.filter(u => 
    u.name?.toLowerCase().includes(followingSearch.toLowerCase())
  );

  const handleDeletePet = (index: number) => {
    showConfirm('确定要删除这个宠物档案吗？相关数据可能丢失。', () => {
      pets.splice(index, 1);
    });
  };

  const handleAddAddress = () => {
    showPrompt('请输入新地址（如：阳光海岸 5 栋 201）：', (addr) => {
      if (addr) addresses.push(addr);
    });
  };

  const handleDeleteAddress = (index: number) => {
    showConfirm('确定要删除这个地址吗？', () => {
      addresses.splice(index, 1);
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <section className="flex flex-col md:flex-row gap-8 items-start mb-16">
        <div className="relative group">
          <div className="w-32 h-32 md:w-44 md:h-44 rounded-xl overflow-hidden shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500 bg-surface-container">
            <img src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"} className="w-full h-full object-cover" alt="Profile" />
          </div>
          <button 
            onClick={onOpenEditProfileModal}
            className="absolute -bottom-2 -right-2 w-8 h-8 bg-secondary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-secondary/90 transition-colors"
          >
            <span className="text-xs">✏️</span>
          </button>
        </div>
        <div className="flex-grow pt-4 md:pt-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-on-surface mb-2">{user?.name || '用户'}</h1>
              <p className="text-on-surface-variant text-lg opacity-80 max-w-md italic">"每只宠物都值得拥有一个充满阳光和关爱的故事。"</p>
              <button 
                onClick={() => setShowFollowingModal(true)}
                className="flex items-center gap-2 hover:bg-surface-container-high px-3 py-1.5 rounded-lg transition-colors mt-3"
              >
                <span className="text-sm text-on-surface-variant">我的关注</span>
                <span className="text-lg font-bold text-secondary">{followingUsers.length}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3 mb-10">
        <div 
          onClick={onRecharge}
          className="bg-gradient-to-br from-secondary/5 to-secondary/10 rounded-2xl p-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all border border-secondary/10 relative flex flex-col items-center justify-center"
        >
          <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center mb-3">
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-sm font-bold text-on-surface text-center">钱包余额</p>
          <ChevronRight size={18} className="absolute bottom-4 right-4 text-on-surface-variant" />
        </div>

        <div 
          onClick={() => navigate('/owner/orders')}
          className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all border border-primary/10 relative flex flex-col items-center justify-center"
        >
          <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-3">
            <ClipboardList size={24} className="text-primary" />
          </div>
          <p className="text-sm font-bold text-on-surface text-center">我的订单</p>
          <ChevronRight size={18} className="absolute bottom-4 right-4 text-on-surface-variant" />
        </div>

        <div 
          onClick={() => navigate('/owner/addresses')}
          className="bg-gradient-to-br from-tertiary/5 to-tertiary/10 rounded-2xl p-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all border border-tertiary/10 relative flex flex-col items-center justify-center"
        >
          <div className="w-12 h-12 bg-tertiary/20 rounded-xl flex items-center justify-center mb-3">
            <MapIcon size={24} className="text-tertiary" />
          </div>
          <p className="text-sm font-bold text-on-surface text-center">我的地址</p>
          <ChevronRight size={18} className="absolute bottom-4 right-4 text-on-surface-variant" />
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={onCloseEditProfileModal}
        onSave={(name, avatar) => onUpdateUser(name, avatar)}
        initialName={user?.name || ''}
        initialAvatar={user?.avatar || ''}
      />

      {showFollowingModal && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-xl font-bold">我的关注</h2>
                <button onClick={() => setShowFollowingModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>
              <input
                type="text"
                placeholder="搜索关注的人..."
                value={followingSearch}
                onChange={(e) => setFollowingSearch(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {loadingFollowing ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
                </div>
              ) : filteredFollowing.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {followingSearch ? '未找到匹配的关注' : '暂无关注的人'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFollowing.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`}
                        className="w-12 h-12 rounded-full object-cover"
                        alt={u.name}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold truncate">{u.name}</p>
                        <p className="text-xs text-gray-500 truncate">{u.bio || '暂无简介'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleMessage(u.id)}
                          className="p-2 bg-secondary/20 text-secondary rounded-full hover:bg-secondary/30 transition-colors"
                          title="发私信"
                        >
                          <MessageCircle size={16} />
                        </button>
                        <button
                          onClick={() => handleUnfollow(u.id)}
                          className="p-2 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors"
                          title="取消关注"
                        >
                          <UserMinus size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <section className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-2 h-6 bg-secondary rounded-full"></span>我的宠物档案
          </h2>
          <Button variant="outline" size="sm" onClick={onOpenAddPet}><PlusCircle size={14} /> 添加</Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-3">
          {pets.length === 0 && (
            <Card className="min-w-[200px] p-6 text-center border border-dashed border-outline-variant">
              <Pets size={32} className="mx-auto mb-2 text-on-surface-variant/30" />
              <p className="text-sm text-on-surface-variant">暂无宠物档案</p>
            </Card>
          )}
          {pets.map((pet, i) => (
            <Card key={i} className="min-w-[180px] p-4 border border-outline-variant/20 hover:border-secondary/50 transition-colors relative group">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden border border-outline-variant/30 mb-3">
                  {pet.avatar ? <img src={pet.avatar} className="w-full h-full object-cover" /> : <Pets className="text-secondary opacity-60" />}
                </div>
                <h4 className="font-bold text-on-surface">{pet.name}</h4>
                <span className="text-xs text-on-surface-variant mt-1">{pet.type}</span>
              </div>
              <div className="flex gap-1 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEditPet(pet)} className="w-6 h-6 bg-secondary/20 text-secondary rounded text-xs font-bold">✏️</button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
          <span className="w-2 h-6 bg-yellow-500 rounded-full"></span>我的收藏
        </h2>
        {loadingFavorites ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full"></div>
          </div>
        ) : favorites.length === 0 ? (
          <Card className="p-8 text-center border border-yellow-200 bg-yellow-50/50">
            <Star size={32} className="mx-auto mb-2 text-yellow-400 opacity-50" />
            <p className="text-on-surface-variant">暂无收藏</p>
          </Card>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {favorites.slice(0, 8).map((post) => (
              <div key={post.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-outline-variant/20">
                {post.images && post.images.length > 0 && (
                  <div className="aspect-square bg-gray-100">
                    <img src={post.images[0]} className="w-full h-full object-cover" alt="" />
                  </div>
                )}
                <div className="p-2">
                  <p className="text-xs line-clamp-2 text-on-surface">{post.content || '(仅图片)'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex justify-center">
        <button
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
          className="px-12 py-4 bg-white text-red-500 font-bold rounded-full hover:bg-red-50 transition-colors shadow-sm"
        >
          退出登录
        </button>
      </div>
    </div>
  );
};
