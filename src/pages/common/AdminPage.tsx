import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Sparkles, Users, FileText, Search, PlusCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { adminApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui';

interface AdminPageProps {
  showAlert: (msg: string) => void;
}

export function AdminPage({ showAlert }: AdminPageProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'posts'>('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [editUser, setEditUser] = useState<any>(null);
  const [userDetail, setUserDetail] = useState<any>(null);
  const [postDetail, setPostDetail] = useState<any>(null);

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'posts') loadPosts();
  }, [activeTab]);

  const loadStats = async () => {
    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (err) {
      showAlert('加载统计数据失败');
    }
  };

  const loadUsers = async (searchTerm?: string) => {
    setLoading(true);
    try {
      const data = await adminApi.getUsers({ search: searchTerm || search, page: 1 });
      setUsers(data.users);
    } catch (err) {
      showAlert('加载用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (searchTerm?: string) => {
    setLoading(true);
    try {
      const data = await adminApi.getPosts({ search: searchTerm || search });
      setPosts(data.posts);
    } catch (err) {
      showAlert('加载帖子列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'users') loadUsers(search);
    if (activeTab === 'posts') loadPosts(search);
  };

  const handleViewUser = async (id: string) => {
    try {
      const data = await adminApi.getUser(id);
      setUserDetail(data);
    } catch (err) {
      showAlert('加载用户详情失败');
    }
  };

  const handleViewPost = async (id: string) => {
    try {
      const data = await adminApi.getPost(id);
      setPostDetail(data);
    } catch (err) {
      showAlert('加载帖子详情失败');
    }
  };

  const handleSaveUser = async () => {
    if (!editUser) return;
    try {
      await adminApi.updateUser(editUser.id, {
        name: editUser.name,
        avatar: editUser.avatar,
        role: editUser.role,
        creditScore: editUser.creditScore,
        points: editUser.points,
        walletBalance: editUser.walletBalance
      });
      showAlert('用户更新成功');
      setEditUser(null);
      loadUsers();
      loadStats();
    } catch (err) {
      showAlert('更新失败');
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await adminApi.deleteUser(id);
      showAlert('用户已禁用');
      loadUsers();
      loadStats();
    } catch (err) {
      showAlert('操作失败');
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await adminApi.deletePost(id);
      showAlert('帖子已删除');
      setPostDetail(null);
      loadPosts();
      loadStats();
    } catch (err) {
      showAlert('删除失败');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black">管理后台</h1>
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full">
          <ShieldCheck size={18} className="text-secondary" />
          <span className="text-sm font-bold">{user?.name || '管理员'}</span>
        </div>
      </div>

      <div className="flex gap-4 border-b border-outline-variant/30 mb-6">
        {[
          { id: 'dashboard', label: '数据概览', icon: Sparkles },
          { id: 'users', label: '用户管理', icon: Users },
          { id: 'posts', label: '帖子管理', icon: FileText }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 pb-3 text-base font-bold transition-all relative",
              activeTab === tab.id ? "text-secondary" : "text-on-surface-variant/60 hover:text-on-surface"
            )}
          >
            <tab.icon size={18} />
            {tab.label}
            {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-1 bg-secondary rounded-t-full"></div>}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '用户总数', value: stats.totalUsers, color: 'bg-blue-500' },
              { label: '帖子总数', value: stats.totalPosts, color: 'bg-green-500' },
              { label: '订单总数', value: stats.totalOrders, color: 'bg-orange-500' },
              { label: '评论总数', value: stats.totalComments, color: 'bg-purple-500' }
            ].map((stat, i) => (
              <div key={i} className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className={cn("w-3 h-3 rounded-full", stat.color)}></div>
                  <span className="text-sm text-on-surface-variant">{stat.label}</span>
                </div>
                <p className="text-3xl font-black">{stat.value}</p>
              </div>
            ))}
          </div>

          {stats.postsByType.length > 0 && (
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
              <h3 className="font-bold text-lg mb-4">帖子类型分布</h3>
              <div className="flex flex-wrap gap-3">
                {stats.postsByType.map((item: any, i: number) => (
                  <div key={i} className="bg-surface-container px-4 py-2 rounded-full flex items-center gap-2">
                    <span className="text-sm font-medium">{item.type}</span>
                    <span className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
              <h3 className="font-bold text-lg mb-4">最近注册用户</h3>
              <div className="space-y-3">
                {stats.recentUsers.map((u: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-surface-container rounded-xl">
                    <img src={u.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-10 h-10 rounded-full bg-surface" alt="" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{u.name}</p>
                      <p className="text-xs text-on-surface-variant">{u.phone}</p>
                    </div>
                    <span className="text-xs text-on-surface-variant/60">
                      {new Date(u.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20">
              <h3 className="font-bold text-lg mb-4">最新帖子</h3>
              <div className="space-y-3">
                {stats.recentPosts.map((p: any, i: number) => (
                  <div key={i} className="p-3 bg-surface-container rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{p.authorName}</span>
                      <span className="text-xs text-on-surface-variant/60">
                        {new Date(p.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant line-clamp-1">{p.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索用户昵称或手机号..."
                className="w-full h-12 pl-12 pr-4 bg-surface-container-low border-none rounded-full outline-none focus:ring-2 focus:ring-secondary/30"
              />
            </div>
            <Button type="submit" variant="secondary">搜索</Button>
            <Button type="button" variant="ghost" onClick={() => { setSearch(''); loadUsers(); }}>重置</Button>
          </form>

          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface-container">
                  <tr className="text-left text-xs text-on-surface-variant uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">用户</th>
                    <th className="px-6 py-4 font-bold">手机号</th>
                    <th className="px-6 py-4 font-bold">角色</th>
                    <th className="px-6 py-4 font-bold">宠物</th>
                    <th className="px-6 py-4 font-bold">帖子</th>
                    <th className="px-6 py-4 font-bold">积分</th>
                    <th className="px-6 py-4 font-bold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-on-surface-variant">加载中...</td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-on-surface-variant">暂无用户</td>
                    </tr>
                  ) : (
                    users.map((u: any) => (
                      <tr key={u.id} className="hover:bg-surface-container/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={u.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-10 h-10 rounded-full bg-surface object-cover" alt="" />
                            <span className="font-bold">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">{u.phone}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-xs px-2 py-1 rounded-full font-bold",
                            u.role === 'admin' ? "bg-red-100 text-red-600" :
                            u.role === 'caregiver' ? "bg-blue-100 text-blue-600" :
                            "bg-green-100 text-green-600"
                          )}>
                            {u.role === 'admin' ? '管理员' : u.role === 'caregiver' ? '宠托师' : '普通用户'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">{u.petCount}</td>
                        <td className="px-6 py-4 text-sm">{u.postCount}</td>
                        <td className="px-6 py-4 text-sm font-medium">{u.points}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewUser(u.id)}
                              className="text-xs px-3 py-1.5 bg-surface-container rounded-full hover:bg-secondary/20 transition-colors"
                            >
                              详情
                            </button>
                            <button
                              onClick={() => setEditUser(u)}
                              className="text-xs px-3 py-1.5 bg-surface-container rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors"
                            >
                              编辑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索帖子内容或作者..."
                className="w-full h-12 pl-12 pr-4 bg-surface-container-low border-none rounded-full outline-none focus:ring-2 focus:ring-secondary/30"
              />
            </div>
            <Button type="submit" variant="secondary">搜索</Button>
            <Button type="button" variant="ghost" onClick={() => { setSearch(''); loadPosts(); }}>重置</Button>
          </form>

          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface-container">
                  <tr className="text-left text-xs text-on-surface-variant uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">内容预览</th>
                    <th className="px-6 py-4 font-bold">作者</th>
                    <th className="px-6 py-4 font-bold">类型</th>
                    <th className="px-6 py-4 font-bold">图片</th>
                    <th className="px-6 py-4 font-bold">点赞</th>
                    <th className="px-6 py-4 font-bold">评论</th>
                    <th className="px-6 py-4 font-bold">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-on-surface-variant">加载中...</td>
                    </tr>
                  ) : posts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-on-surface-variant">暂无帖子</td>
                    </tr>
                  ) : (
                    posts.map((p: any) => (
                      <tr key={p.id} className="hover:bg-surface-container/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-sm line-clamp-2 max-w-xs">{p.content || '(仅图片)'}</p>
                          <span className="text-xs text-on-surface-variant/60">
                            {new Date(p.createdAt).toLocaleString('zh-CN')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <img src={p.authorAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-8 h-8 rounded-full bg-surface" alt="" />
                            <span className="text-sm font-medium">{p.authorName || '匿名'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs px-2 py-1 bg-secondary/10 text-secondary rounded-full font-medium">
                            {p.type || 'normal'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">{p.images?.length || 0}</td>
                        <td className="px-6 py-4 text-sm">{p.likes || 0}</td>
                        <td className="px-6 py-4 text-sm">{p.commentCount || 0}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewPost(p.id)}
                              className="text-xs px-3 py-1.5 bg-surface-container rounded-full hover:bg-secondary/20 transition-colors"
                            >
                              详情
                            </button>
                            <button
                              onClick={() => handleDeletePost(p.id)}
                              className="text-xs px-3 py-1.5 bg-surface-container rounded-full hover:bg-red-100 hover:text-red-600 transition-colors"
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {editUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          onClick={() => setEditUser(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-surface-container-lowest rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-outline-variant/20">
              <h3 className="text-xl font-black">编辑用户</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">昵称</label>
                <input
                  type="text"
                  value={editUser.name}
                  onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">头像 URL</label>
                <input
                  type="text"
                  value={editUser.avatar}
                  onChange={(e) => setEditUser({ ...editUser, avatar: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">角色</label>
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                  className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                >
                  <option value="owner">普通用户</option>
                  <option value="caregiver">宠托师</option>
                  <option value="admin">管理员</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">积分</label>
                  <input
                    type="number"
                    value={editUser.points}
                    onChange={(e) => setEditUser({ ...editUser, points: Number(e.target.value) })}
                    className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">信用分</label>
                  <input
                    type="number"
                    value={editUser.creditScore}
                    onChange={(e) => setEditUser({ ...editUser, creditScore: Number(e.target.value) })}
                    className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">余额</label>
                  <input
                    type="number"
                    value={editUser.walletBalance}
                    onChange={(e) => setEditUser({ ...editUser, walletBalance: Number(e.target.value) })}
                    className="w-full h-12 px-4 rounded-xl bg-surface-container border-none outline-none focus:ring-2 focus:ring-secondary/30"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-outline-variant/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setEditUser(null)}>取消</Button>
              <Button variant="secondary" onClick={handleSaveUser}>保存</Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {userDetail && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          onClick={() => setUserDetail(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-surface-container-lowest rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-black">用户详情</h3>
              <button onClick={() => setUserDetail(null)} className="text-on-surface-variant hover:text-secondary"><PlusCircle size={24} className="rotate-45" /></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-center gap-4 mb-6">
                <img src={userDetail.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-16 h-16 rounded-full bg-surface object-cover" alt="" />
                <div>
                  <h4 className="text-xl font-bold">{userDetail.name}</h4>
                  <p className="text-sm text-on-surface-variant">{userDetail.phone}</p>
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full font-bold mt-1 inline-block",
                    userDetail.role === 'admin' ? "bg-red-100 text-red-600" :
                    userDetail.role === 'caregiver' ? "bg-blue-100 text-blue-600" :
                    "bg-green-100 text-green-600"
                  )}>
                    {userDetail.role === 'admin' ? '管理员' : userDetail.role === 'caregiver' ? '宠托师' : '普通用户'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-surface-container p-4 rounded-xl text-center">
                  <p className="text-2xl font-black">{userDetail.points}</p>
                  <p className="text-xs text-on-surface-variant">积分</p>
                </div>
                <div className="bg-surface-container p-4 rounded-xl text-center">
                  <p className="text-2xl font-black">{userDetail.creditScore}</p>
                  <p className="text-xs text-on-surface-variant">信用分</p>
                </div>
                <div className="bg-surface-container p-4 rounded-xl text-center">
                  <p className="text-2xl font-black">{userDetail.walletBalance}</p>
                  <p className="text-xs text-on-surface-variant">余额</p>
                </div>
                <div className="bg-surface-container p-4 rounded-xl text-center">
                  <p className="text-2xl font-black">{userDetail.petCount}</p>
                  <p className="text-xs text-on-surface-variant">宠物</p>
                </div>
              </div>

              <div className="mb-6">
                <h5 className="font-bold mb-3">最近帖子</h5>
                {userDetail.recentPosts?.length > 0 ? (
                  <div className="space-y-2">
                    {userDetail.recentPosts.map((p: any) => (
                      <div key={p.id} className="p-3 bg-surface-container rounded-xl">
                        <p className="text-sm line-clamp-1">{p.content || '(仅图片)'}</p>
                        <div className="flex gap-4 mt-1 text-xs text-on-surface-variant">
                          <span>👍 {p.likes}</span>
                          <span>{new Date(p.createdAt).toLocaleDateString('zh-CN')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">暂无帖子</p>
                )}
              </div>

              <div>
                <h5 className="font-bold mb-3">最近订单</h5>
                {userDetail.recentOrders?.length > 0 ? (
                  <div className="space-y-2">
                    {userDetail.recentOrders.map((o: any) => (
                      <div key={o.id} className="p-3 bg-surface-container rounded-xl flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium">{o.serviceType}</p>
                          <p className="text-xs text-on-surface-variant">¥{o.totalPrice}</p>
                        </div>
                        <span className={cn(
                          "text-xs px-2 py-1 rounded-full font-bold",
                          o.status === 'completed' ? "bg-green-100 text-green-600" :
                          o.status === 'pending' ? "bg-yellow-100 text-yellow-600" :
                          "bg-gray-100 text-gray-600"
                        )}>
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">暂无订单</p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {postDetail && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          onClick={() => setPostDetail(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-surface-container-lowest rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-black">帖子详情</h3>
              <button onClick={() => setPostDetail(null)} className="text-on-surface-variant hover:text-secondary"><PlusCircle size={24} className="rotate-45" /></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-center gap-3 mb-4">
                <img src={postDetail.authorAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-12 h-12 rounded-full bg-surface" alt="" />
                <div>
                  <p className="font-bold">{postDetail.authorName || '匿名'}</p>
                  <p className="text-xs text-on-surface-variant">
                    {new Date(postDetail.createdAt).toLocaleString('zh-CN')}
                  </p>
                </div>
              </div>

              {postDetail.type && postDetail.type !== 'normal' && (
                <span className="inline-block px-3 py-1 bg-secondary/10 text-secondary text-sm font-bold rounded-full mb-3">
                  #{postDetail.type}
                </span>
              )}

              <p className="text-base leading-relaxed mb-4 whitespace-pre-wrap">{postDetail.content}</p>

              {postDetail.images?.length > 0 && (
                <div className={cn(
                  "grid gap-2 mb-4",
                  postDetail.images.length === 1 ? "grid-cols-1" :
                  postDetail.images.length === 2 ? "grid-cols-2" :
                  "grid-cols-3"
                )}>
                  {postDetail.images.map((img: string, i: number) => (
                    <img key={i} src={img} className="w-full h-40 object-cover rounded-lg bg-surface" alt="" />
                  ))}
                </div>
              )}

              {postDetail.videos?.length > 0 && (
                <div className="mb-4">
                  {postDetail.videos.map((vid: string, i: number) => (
                    <video key={i} src={vid} controls className="w-full rounded-lg bg-black" />
                  ))}
                </div>
              )}

              <div className="flex gap-4 text-sm text-on-surface-variant mb-6">
                <span>👍 {postDetail.likes} 点赞</span>
                <span>💬 {postDetail.comments?.length || 0} 评论</span>
              </div>

              <div>
                <h5 className="font-bold mb-3">评论 ({postDetail.comments?.length || 0})</h5>
                {postDetail.comments?.length > 0 ? (
                  <div className="space-y-3">
                    {postDetail.comments.map((c: any) => (
                      <div key={c.id} className="flex gap-3">
                        <img src={c.authorAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} className="w-8 h-8 rounded-full bg-surface shrink-0" alt="" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{c.authorName || '匿名'}</span>
                            <span className="text-xs text-on-surface-variant/60">
                              {new Date(c.createdAt).toLocaleString('zh-CN')}
                            </span>
                          </div>
                          <p className="text-sm mt-1">{c.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">暂无评论</p>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-outline-variant/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setPostDetail(null)}>关闭</Button>
              <Button variant="outline" className="!border-red-500 !text-red-500 hover:!bg-red-50" onClick={() => { handleDeletePost(postDetail.id); }}>删除帖子</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
