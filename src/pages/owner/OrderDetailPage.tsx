import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Video as VideoIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { orderApi, messageApi } from '../../services/api';

interface OwnerOrderDetailScreenProps {
  showAlert: (msg: string) => void;
}

export const OwnerOrderDetailScreen: React.FC<OwnerOrderDetailScreenProps> = ({
  showAlert
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orderDetail, setOrderDetail] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [showStreamFullscreen, setShowStreamFullscreen] = React.useState(false);
  const [showReviewModal, setShowReviewModal] = React.useState(false);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [dimensionRatings, setDimensionRatings] = React.useState<Record<string, number>>({
    punctuality: 5,
    carefulness: 5,
    communication: 5
  });
  const [reviewTags, setReviewTags] = React.useState<string[]>([]);
  const [reviewContent, setReviewContent] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    const orderId = window.location.pathname.split('/').pop();
    if (orderId) {
      loadOrderDetail(orderId);
    }
  }, []);

  const loadOrderDetail = async (orderId: string) => {
    setLoading(true);
    try {
      const detail = await orderApi.getOne(orderId);
      setOrderDetail(detail);
    } catch (err) {
      showAlert('加载订单详情失败');
    } finally {
      setLoading(false);
    }
  };

  const handleContactCaregiver = async () => {
    if (!orderDetail?.caregiverId) return;
    try {
      const { conversationId } = await messageApi.getOrCreateConversation(orderDetail.caregiverId);
      navigate(`/messages?conv=${conversationId}`);
    } catch (err) {
      showAlert('创建对话失败');
    }
  };

  const handleOpenReview = () => {
    setReviewRating(5);
    setDimensionRatings({ punctuality: 5, carefulness: 5, communication: 5 });
    setReviewTags([]);
    setReviewContent('');
    setShowReviewModal(true);
  };

  const handleSubmitReview = async () => {
    if (!orderDetail) return;
    setSubmitting(true);
    try {
      await orderApi.completeAfterReview(orderDetail.id, {
        rating: reviewRating,
        tags: reviewTags,
        dimensionRatings,
        content: reviewContent
      });
      showAlert('评价成功，订单已完成！');
      setShowReviewModal(false);
      loadOrderDetail(orderDetail.id);
    } catch (err) {
      showAlert('评价失败');
    } finally {
      setSubmitting(false);
    }
  };

  const getSOPLabel = (stage: string) => {
    const labels: Record<string, string> = {
      'pending': '等待接单',
      'confirmed': '已接单',
      'arriving': '已到达',
      'pet_verified': '已到达',
      'service_started': '服务中',
      'service_completed': '服务完成',
      'log_submitted': '等待审核',
      'feedback_sent': '已完成'
    };
    return labels[stage] || stage;
  };

  const sopTimeline = [
    { key: 'confirmed', label: '已接单', time: orderDetail?.confirmedAt },
    { key: 'pet_verified', label: '已到达', time: orderDetail?.petVerifiedAt },
    { key: 'service_started', label: '开始服务', time: orderDetail?.serviceStartedAt },
    { key: 'service_completed', label: '服务完成', time: orderDetail?.serviceCompletedAt },
  ];

  const currentStageIndex = sopTimeline.findIndex(s => s.key === orderDetail?.sopStage);

  return (
    <div className="max-w-5xl mx-auto">
      <header className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/orders')}
          className="p-2 hover:bg-surface-container rounded-lg transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-3xl font-bold text-on-surface">订单详情</h1>
      </header>

      {loading ? (
        <Card className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
            <span className="ml-4 text-on-surface-variant">加载中...</span>
          </div>
        </Card>
      ) : orderDetail ? (
        <div className="space-y-6">
          {orderDetail.sopStage === 'service_started' && (
            <Card className="overflow-hidden">
              <div className="relative aspect-video bg-black">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="w-16 h-16 mx-auto mb-4 bg-red-500/20 rounded-full flex items-center justify-center">
                      <VideoIcon size={32} className="text-red-500" />
                    </div>
                    <p className="font-bold text-lg">直播进行中</p>
                    <p className="text-sm opacity-75">点击下方按钮全屏查看</p>
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex justify-center">
                  <button 
                    onClick={() => setShowStreamFullscreen(true)}
                    className="px-4 py-2 bg-white/20 backdrop-blur rounded-full text-white text-sm font-bold hover:bg-white/30 transition-colors"
                  >
                    全屏查看
                  </button>
                </div>
              </div>
            </Card>
          )}

          {showStreamFullscreen && (
            <div 
              className="fixed inset-0 bg-black z-[400] flex items-center justify-center cursor-pointer"
              onClick={() => setShowStreamFullscreen(false)}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <VideoIcon size={80} className="mx-auto mb-4 animate-pulse" />
                  <p className="text-2xl font-bold">直播画面（模拟）</p>
                  <p className="text-sm mt-2 opacity-75">点击任意处关闭</p>
                </div>
              </div>
            </div>
          )}

          {orderDetail.caregiver && (
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <img 
                  src={orderDetail.caregiver.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${orderDetail.caregiver.name}`}
                  className="w-16 h-16 rounded-full object-cover"
                  alt={orderDetail.caregiver.name}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg">{orderDetail.caregiver.name}</h3>
                    {orderDetail.caregiver.certified && (
                      <span className="text-xs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded">已认证</span>
                    )}
                  </div>
                  <p className="text-sm text-on-surface-variant">
                    {orderDetail.caregiver.rating?.toFixed(1) || '5.0'} ⭐ · {orderDetail.caregiver.totalOrders || 0} 单
                  </p>
                </div>
                <Button variant="outline" onClick={handleContactCaregiver}>
                  <MessageCircle size={16} className="mr-1" /> 联系宠托师
                </Button>
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">服务进度</h3>
            <div className="space-y-4">
              {sopTimeline.map((stage, idx) => {
                const isCompleted = idx <= currentStageIndex;
                const isCurrent = stage.key === orderDetail?.sopStage;
                return (
                  <div key={stage.key} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                        isCompleted ? "bg-secondary text-white" : "bg-surface-container text-on-surface-variant"
                      )}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      {idx < sopTimeline.length - 1 && (
                        <div className={cn(
                          "w-0.5 h-8 mt-1",
                          idx < currentStageIndex ? "bg-secondary" : "bg-surface-container"
                        )} />
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <p className={cn("font-bold", isCurrent ? "text-secondary" : "")}>{stage.label}</p>
                      {stage.time && (
                        <p className="text-xs text-on-surface-variant">
                          {new Date(stage.time).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-lg">订单信息</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">服务类型</span>
                <p className="font-bold">{orderDetail.serviceType === 'walk' ? '代遛' : '喂养'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">服务地址</span>
                <p className="font-bold">{orderDetail.address}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">预约时间</span>
                <p className="font-bold">{new Date(orderDetail.scheduledTime).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">订单状态</span>
                <p className="font-bold text-secondary">{getSOPLabel(orderDetail.sopStage)}</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <span className="text-sm text-gray-500">服务费用</span>
              <p className="text-2xl font-bold text-secondary">¥{orderDetail.totalPrice}</p>
              {orderDetail.isHoliday && (
                <span className="text-xs text-red-500">节假日加价</span>
              )}
            </div>
          </Card>

          {orderDetail.pets && orderDetail.pets.length > 0 && (
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">宠物信息</h3>
              <div className="space-y-3">
                {orderDetail.pets.map((pet: any) => (
                  <div key={pet.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <img 
                      src={pet.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pet.name}`}
                      className="w-12 h-12 rounded-full object-cover"
                      alt={pet.name}
                    />
                    <div>
                      <p className="font-bold">{pet.name}</p>
                      <p className="text-xs text-gray-500">{pet.type} · {pet.breed}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {orderDetail.serviceLog && (
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">服务日志</h3>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div><span className="text-gray-500">到达时间:</span> <span className="font-bold">{new Date(orderDetail.serviceLog.arrivalTime).toLocaleString()}</span></div>
                  <div><span className="text-gray-500">离开时间:</span> <span className="font-bold">{new Date(orderDetail.serviceLog.departureTime).toLocaleString()}</span></div>
                  <div><span className="text-gray-500">宠物状态:</span> <span className="font-bold">{orderDetail.serviceLog.petStatus}</span></div>
                </div>
                <div>
                  <span className="text-gray-500">行为记录:</span>
                  <p className="font-bold">{orderDetail.serviceLog.petBehavior}</p>
                </div>
                {orderDetail.serviceLog.serviceContent?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {orderDetail.serviceLog.serviceContent.map((c: string, idx: number) => (
                      <span key={idx} className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">{c}</span>
                    ))}
                  </div>
                )}
                {orderDetail.serviceLog.anomalies && (
                  <div>
                    <span className="text-gray-500">异常情况:</span>
                    <p className="text-red-500 font-bold">{orderDetail.serviceLog.anomalies}</p>
                  </div>
                )}
                {orderDetail.serviceLog.notes && (
                  <div>
                    <span className="text-gray-500">备注:</span>
                    <p className="font-bold">{orderDetail.serviceLog.notes}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {orderDetail.status === 'pending_review' && (
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">服务已完成</h3>
                  <p className="text-sm text-on-surface-variant">宠托师已提交服务日志，请审核并评价</p>
                </div>
                <Button variant="primary" onClick={handleOpenReview}>
                  去评价
                </Button>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <Card className="p-6">
          <div className="text-center py-12">
            <p className="text-gray-500">加载失败</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/orders')}>
              返回订单列表
            </Button>
          </div>
        </Card>
      )}

      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <h2 className="text-xl font-bold">服务评价</h2>
              <p className="text-sm text-gray-500 mt-1">为 {orderDetail?.caregiver?.name || '宠托师'} 的服务打分</p>
            </div>
            <div className="p-6 space-y-4">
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
