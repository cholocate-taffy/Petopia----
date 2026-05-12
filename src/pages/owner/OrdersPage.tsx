import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { orderApi } from '../../services/api';

interface OwnerOrdersScreenProps {
  showAlert: (msg: string) => void;
}

export const OwnerOrdersScreen: React.FC<OwnerOrdersScreenProps> = ({
  showAlert
}) => {
  const navigate = useNavigate();
  const [orders, setOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'active' | 'completed'>('active');
  const [showReviewModal, setShowReviewModal] = React.useState(false);
  const [reviewingOrder, setReviewingOrder] = React.useState<any>(null);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [dimensionRatings, setDimensionRatings] = React.useState<Record<string, number>>({
    punctuality: 5,
    carefulness: 5,
    communication: 5
  });
  const [reviewTags, setReviewTags] = React.useState<string[]>([]);
  const [reviewContent, setReviewContent] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await orderApi.getAll('owner', 'all');
      setOrders(data || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenReview = (order: any) => {
    setReviewingOrder(order);
    setReviewRating(5);
    setDimensionRatings({ punctuality: 5, carefulness: 5, communication: 5 });
    setReviewTags([]);
    setReviewContent('');
    setShowReviewModal(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewingOrder) return;
    setSubmitting(true);
    try {
      await orderApi.completeAfterReview(reviewingOrder.id, {
        rating: reviewRating,
        tags: reviewTags,
        dimensionRatings,
        content: reviewContent
      });
      showAlert('评价成功，订单已完成！');
      setShowReviewModal(false);
      setReviewingOrder(null);
      fetchOrders();
    } catch (err) {
      showAlert('评价失败');
    } finally {
      setSubmitting(false);
    }
  };

  const sopStages = [
    { key: 'pending', label: '待接单', icon: '⏳' },
    { key: 'in_progress', label: '服务中', icon: '🛁' },
    { key: 'completed', label: '已完成', icon: '✅' },
    { key: 'feedback_sent', label: '已评价', icon: '⭐' },
  ];

  const getDisplayStage = (order: any) => {
    if (order.sopStage === 'pending') return 0;
    if (order.sopStage === 'feedback_sent') return 3;
    if (order.sopStage === 'service_completed') return 2;
    if (order.sopStage === 'service_started' || order.sopStage === 'pet_verified' || order.sopStage === 'arriving' || order.sopStage === 'confirmed') return 1;
    return 0;
  };

  const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'cancelled');
  const displayOrders = activeTab === 'active' ? activeOrders : completedOrders;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/profile')}
          className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
        >
          <ChevronRight size={20} className="rotate-180 text-on-surface-variant" />
        </button>
        <h1 className="text-2xl font-bold text-on-surface">我的订单</h1>
      </div>

      <div className="flex gap-2 mb-8 border-b border-outline-variant">
        <button
          onClick={() => setActiveTab('active')}
          className={cn(
            "px-6 py-3 font-bold text-sm transition-colors border-b-2 -mb-px",
            activeTab === 'active' 
              ? "text-secondary border-secondary" 
              : "text-on-surface-variant border-transparent hover:text-on-surface"
          )}
        >
          进行中
          {activeOrders.length > 0 && (
            <span className="ml-2 bg-secondary/20 text-secondary text-xs px-2 py-0.5 rounded-full">
              {activeOrders.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={cn(
            "px-6 py-3 font-bold text-sm transition-colors border-b-2 -mb-px",
            activeTab === 'completed' 
              ? "text-secondary border-secondary" 
              : "text-on-surface-variant border-transparent hover:text-on-surface"
          )}
        >
          已完成
        </button>
      </div>

      {loading ? (
        <Card className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
            <span className="ml-4 text-on-surface-variant">加载中...</span>
          </div>
        </Card>
      ) : displayOrders.length === 0 ? (
        <Card className="p-6">
          <div className="text-center py-12">
            <ClipboardList size={48} className="mx-auto text-outline-variant/30 mb-4" />
            <p className="text-on-surface-variant">暂无{activeTab === 'active' ? '进行中' : '已完成'}订单</p>
            <p className="text-sm text-on-surface-variant/60 mt-2">快去发布一个服务需求吧</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {displayOrders.map((order) => {
            const stageIndex = getDisplayStage(order);
            return (
              <Card key={order.id} className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{order.petNames?.join(', ') || '宠物服务'}</h3>
                    <p className="text-sm text-on-surface-variant">
                      {order.serviceType === 'walk' ? '代遛' : '喂养'} · {order.address}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      期望时间: {new Date(order.scheduledTime).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-secondary text-lg">¥{order.totalPrice}</span>
                    <p className="text-xs text-on-surface-variant">{order.isHoliday ? '节假日' : '常规'}</p>
                  </div>
                </div>

                <div className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    {sopStages.map((stage, idx) => (
                      <div key={stage.key} className="flex flex-col items-center flex-1">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-colors",
                          idx <= stageIndex ? "bg-secondary text-on-secondary" : "bg-surface-container text-on-surface-variant"
                        )}>
                          {stage.icon}
                        </div>
                        <span className="text-xs mt-2 text-center text-on-surface-variant">{stage.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="h-1.5 bg-surface-container rounded-full mt-3">
                    <div 
                      className="h-full bg-secondary rounded-full transition-all duration-300"
                      style={{ width: `${(stageIndex / (sopStages.length - 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      order.status === 'pending' ? 'bg-yellow-400' :
                      order.status === 'accepted' ? 'bg-green-400' :
                      order.status === 'pending_review' ? 'bg-blue-400' :
                      order.status === 'completed' ? 'bg-blue-400' : 'bg-gray-400'
                    )} />
                    <span className="text-sm text-on-surface-variant">
                      {order.status === 'pending' && '等待宠托师接单'}
                      {order.status === 'accepted' && `宠托师: ${order.caregiverName || '已接单'}`}
                      {order.status === 'pending_review' && '服务已完成，等待您审核评价'}
                      {order.status === 'completed' && '服务已完成'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/owner/order/${order.id}`)}>
                      查看详情
                    </Button>
                    {order.status === 'pending_review' && (
                      <Button variant="primary" size="sm" onClick={() => handleOpenReview(order)}>
                        审核评价
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showReviewModal && reviewingOrder && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <h2 className="text-xl font-bold">审核服务日志</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-500">为宠物 <span className="font-bold">{reviewingOrder.petNames?.join(', ')}</span> 的服务</p>

              {reviewingOrder.serviceLog && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">到达时间:</span> <span className="font-bold">{new Date(reviewingOrder.serviceLog.arrivalTime).toLocaleString()}</span></div>
                    <div><span className="text-gray-500">离开时间:</span> <span className="font-bold">{new Date(reviewingOrder.serviceLog.departureTime).toLocaleString()}</span></div>
                    <div><span className="text-gray-500">宠物状态:</span> <span className="font-bold">{reviewingOrder.serviceLog.petStatus}</span></div>
                  </div>
                  
                  <div>
                    <span className="text-gray-500 text-sm">行为记录:</span>
                    <p className="font-bold">{reviewingOrder.serviceLog.petBehavior}</p>
                  </div>

                  {reviewingOrder.serviceLog.serviceContent?.length > 0 && (
                    <div>
                      <span className="text-gray-500 text-sm">服务内容:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {reviewingOrder.serviceLog.serviceContent.map((content: string, idx: number) => (
                          <span key={idx} className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">{content}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {reviewingOrder.serviceLog.anomalies && (
                    <div>
                      <span className="text-gray-500 text-sm">异常情况:</span>
                      <p className="text-red-500 font-bold">{reviewingOrder.serviceLog.anomalies}</p>
                    </div>
                  )}

                  {reviewingOrder.serviceLog.photos?.length > 0 && (
                    <div>
                      <span className="text-gray-500 text-sm">照片:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {reviewingOrder.serviceLog.photos.map((photo: string, idx: number) => (
                          <img key={idx} src={photo} className="w-20 h-20 object-cover rounded-lg" />
                        ))}
                      </div>
                    </div>
                  )}

                  {reviewingOrder.serviceLog.notes && (
                    <div>
                      <span className="text-gray-500 text-sm">备注:</span>
                      <p className="font-bold">{reviewingOrder.serviceLog.notes}</p>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold mb-2">综合评分</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button key={star} type="button" onClick={() => setReviewRating(star)} className="text-3xl">
                      {star <= reviewRating ? '⭐' : '☆'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold">分项评分</label>
                {[
                  { key: 'punctuality', label: '准时性' },
                  { key: 'carefulness', label: '细心程度' },
                  { key: 'communication', label: '沟通态度' }
                ].map(dim => (
                  <div key={dim.key} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{dim.label}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          type="button" 
                          onClick={() => setDimensionRatings(prev => ({ ...prev, [dim.key]: star }))}
                          className="text-xl"
                        >
                          {star <= (dimensionRatings[dim.key] || 5) ? '⭐' : '☆'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">社区口碑标签</label>
                <div className="flex flex-wrap gap-2">
                  {['非常有爱心', '很懂猫', '很懂狗', '准时达人', '非常细心', '沟通顺畅', '服务专业', '值得推荐'].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setReviewTags(prev => 
                        prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                      )}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                        reviewTags.includes(tag) 
                          ? "bg-secondary text-white" 
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">评价内容（选填）</label>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="分享您的服务体验..."
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm h-20 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="ghost" className="flex-1" onClick={() => setShowReviewModal(false)}>取消</Button>
                <Button variant="primary" className="flex-1" onClick={handleSubmitReview} disabled={submitting}>
                  {submitting ? '提交中...' : '确认完成'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
