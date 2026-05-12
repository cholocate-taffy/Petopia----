import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Star, ClipboardList, MessageCircle, ChevronRight, Sparkles } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { caregiverApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface ProfilePageProps {
  showAlert: (msg: string) => void;
  showPrompt?: (msg: string, onConfirm: (val: string) => void, def?: string) => void;
  onUpdateUser?: (name: string, avatar: string) => void;
}

export function CaregiverProfileScreen({
  showAlert,
  showPrompt,
  onUpdateUser
}: ProfilePageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [certified, setCertified] = useState(false);
  const [loadingCert, setLoadingCert] = useState(true);
  const [caregiverProfile, setCaregiverProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    const fetchCertificationStatus = async () => {
      try {
        const profile = await caregiverApi.getMyProfile();
        setCertified(profile?.certified || false);
        setCaregiverProfile(profile);
        if (profile?.id) {
          fetchReviews(profile.id);
        }
      } catch (error) {
        console.error('Failed to fetch certification status:', error);
        setCertified(false);
      } finally {
        setLoadingCert(false);
      }
    };
    fetchCertificationStatus();
  }, []);

  const fetchReviews = async (caregiverId: string) => {
    setLoadingReviews(true);
    try {
      const data = await caregiverApi.getReviews(caregiverId);
      setReviews(data || []);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <section className="flex flex-col md:flex-row gap-8 items-start mb-16">
        <div className="relative group">
          <div className="w-32 h-32 md:w-44 md:h-44 rounded-xl overflow-hidden shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500 bg-surface-container">
            <img
              src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"}
              className="w-full h-full object-cover"
              alt="Profile"
            />
          </div>
          {onUpdateUser && showPrompt && (
            <button
              onClick={() => showPrompt('请输入新头像URL：', (url) => { if (url?.trim()) onUpdateUser(user?.name || '', url.trim()); }, user?.avatar || '')}
              className="absolute -bottom-2 -right-2 bg-secondary text-white px-4 py-1 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1 hover:bg-secondary/80"
            >
              <span>✏️</span> 编辑
            </button>
          )}
        </div>
        <div className="flex-grow pt-4 md:pt-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-on-surface mb-2">{user?.name || '宠托师'}</h1>
              {loadingCert ? (
                <span className="bg-surface-container text-on-surface px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                  认证中
                </span>
              ) : certified ? (
                <span className="bg-secondary text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <ShieldCheck size={12} /> 已认证宠托师
                </span>
              ) : (
                <span className="bg-error text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <ShieldCheck size={12} /> 未认证
                </span>
              )}
            </div>
            <p className="text-on-surface-variant text-lg opacity-80 max-w-md italic">"用心对待每一只宠物，提供专业贴心的护理服务。"</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-16">
        <Card className="md:col-span-7 p-8 flex flex-col justify-between min-h-[220px]" hover={false}>
          <div>
            <h3 className="text-on-surface-variant text-[10px] uppercase tracking-[0.2em] mb-4 font-bold">钱包余额</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-on-surface">¥{(user?.walletBalance || 0).toFixed(2)}</span>
              <span className="text-on-surface-variant/60 text-sm">人民币</span>
            </div>
          </div>
          <div className="flex gap-4 mt-8">
            <Button variant="secondary" size="sm" className="bg-secondary-container text-on-secondary-container">充值/提现</Button>
            <Button variant="ghost" size="sm" className="bg-surface-container">流水明细</Button>
          </div>
        </Card>
        <div className="md:col-span-5 bg-primary-container rounded-lg p-8 flex flex-col justify-between min-h-[220px] shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-on-primary-container/70 text-[10px] uppercase tracking-[0.2em] mb-4 font-bold">互助积分</h3>
            <div className="text-5xl font-bold text-on-primary-container">{user?.points || 0}</div>
          </div>
          <div className="mt-8 relative z-10">
            <div className="w-full bg-white/30 h-2 rounded-full mb-2"><div className="w-3/4 bg-primary h-full rounded-full"></div></div>
            <p className="text-on-primary-container text-[10px] font-bold">可用于提现与互助大厅</p>
          </div>
          <Sparkles className="absolute -right-4 -bottom-4 w-32 h-32 text-on-primary-container opacity-10 rotate-12" />
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        <Card className="p-6 text-center" hover={false}>
          <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <Star size={24} className="text-secondary" />
          </div>
          <div className="text-3xl font-bold text-on-surface mb-1">{user?.creditScore || 850}</div>
          <div className="text-on-surface-variant text-sm">信用评分</div>
        </Card>
        <Card className="p-6 text-center" hover={false}>
          <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <ClipboardList size={24} className="text-secondary" />
          </div>
          <div className="text-3xl font-bold text-on-surface mb-1">{caregiverProfile?.totalOrders || 0}</div>
          <div className="text-on-surface-variant text-sm">已完成订单</div>
        </Card>
        <Card className="p-6 text-center" hover={false}>
          <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <Star size={24} className="text-secondary" />
          </div>
          <div className="text-3xl font-bold text-on-surface mb-1">{caregiverProfile?.rating?.toFixed(1) || '0.0'}</div>
          <div className="text-on-surface-variant text-sm">平均评分</div>
        </Card>
        <Card className="p-6 text-center" hover={false}>
          <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <MessageCircle size={24} className="text-secondary" />
          </div>
          <div className="text-3xl font-bold text-on-surface mb-1">{caregiverProfile?.reviewCount || 0}</div>
          <div className="text-on-surface-variant text-sm">评价数</div>
        </Card>
      </section>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <span className="w-2 h-8 bg-secondary rounded-full"></span>用户评价
          </h2>
        </div>
        {loadingReviews ? (
          <Card className="p-6">
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
            </div>
          </Card>
        ) : reviews.length === 0 ? (
          <Card className="p-6">
            <div className="text-center py-8 text-on-surface-variant">
              <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
              <p>暂无评价</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <Card key={review.id} className="p-4">
                <div className="flex items-start gap-3">
                  <img
                    src={review.authorAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"}
                    className="w-10 h-10 rounded-full object-cover"
                    alt="reviewer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm">{review.authorName || '匿名用户'}</span>
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map(star => (
                          <span key={star} className="text-sm">{star <= review.rating ? '⭐' : '☆'}</span>
                        ))}
                      </div>
                    </div>
                    {review.tags && review.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {review.tags.map((tag: string, idx: number) => (
                          <span key={idx} className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                    )}
                    {review.content && (
                      <p className="text-sm text-on-surface-variant">{review.content}</p>
                    )}
                    <p className="text-xs text-on-surface-variant/60 mt-2">
                      {new Date(review.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <span className="w-2 h-8 bg-secondary rounded-full"></span>快速操作
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 cursor-pointer hover:bg-surface-container-high transition-colors border border-outline-variant/20" onClick={() => navigate('/caregiver/orders')}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                <ClipboardList size={24} className="text-secondary" />
              </div>
              <div className="flex-grow">
                <h3 className="font-bold text-on-surface">我的订单</h3>
                <p className="text-on-surface-variant text-sm">查看和管理所有订单</p>
              </div>
              <ChevronRight size={20} className="text-on-surface-variant" />
            </div>
          </Card>
          <Card className="p-5 cursor-pointer hover:bg-surface-container-high transition-colors border border-outline-variant/20" onClick={() => navigate('/caregiver/certification')}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                <ShieldCheck size={24} className="text-secondary" />
              </div>
              <div className="flex-grow">
                <h3 className="font-bold text-on-surface">认证中心</h3>
                <p className="text-on-surface-variant text-sm">查看/更新认证材料</p>
              </div>
              <ChevronRight size={20} className="text-on-surface-variant" />
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}