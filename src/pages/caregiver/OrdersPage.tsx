import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, MessageCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';
import { orderApi, messageApi, communityApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface OrdersPageProps {
  activeOrder: any;
  onUpdateSOP: (orderId: string, stage: string) => Promise<void>;
  onComplete: () => void;
  showAlert: (msg: string) => void;
}

export function CaregiverOrdersScreen({
  activeOrder,
  onUpdateSOP,
  onComplete,
  showAlert
}: OrdersPageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [showServiceLog, setShowServiceLog] = useState(false);
  const [orderDetail, setOrderDetail] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [completedOrders, setCompletedOrders] = useState<any[]>([]);

  const [arrivalTime, setArrivalTime] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [petStatus, setPetStatus] = useState('良好');
  const [petBehavior, setPetBehavior] = useState('');
  const [serviceContent, setServiceContent] = useState<string[]>([]);
  const [anomalies, setAnomalies] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [logValidationError, setLogValidationError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [accepted, completed] = await Promise.all([
        orderApi.getAll('caregiver', 'accepted'),
        orderApi.getAll('caregiver', 'completed')
      ]);
      setOrders(accepted || []);
      setCompletedOrders(completed || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const sopStages = [
    { key: 'confirmed', label: '已接单', icon: '✓' },
    { key: 'arriving', label: '到达中', icon: '📍' },
    { key: 'service_started', label: '服务中', icon: '🛁' },
    { key: 'completed', label: '已完成', icon: '✅' },
  ];

  const stageToIndex: Record<string, number> = {
    'confirmed': 0,
    'arriving': 1,
    'pet_verified': 1,
    'service_started': 2,
    'service_completed': 3,
    'feedback_sent': 3,
  };

  const nextStageMap: Record<string, string> = {
    'confirmed': 'arriving',
    'arriving': 'service_started',
    'pet_verified': 'service_started',
    'service_started': 'service_completed',
  };

  const buttonLabels: Record<string, string> = {
    'confirmed': '确认到达',
    'arriving': '开始服务',
    'pet_verified': '开始服务',
    'service_started': '完成服务',
  };

  const getStageIndex = (stage: string) => stageToIndex[stage] ?? 0;

  const handleAdvanceStage = async (orderId: string, currentStage: string) => {
    const nextStage = nextStageMap[currentStage];
    if (!nextStage) return;
    try {
      await onUpdateSOP(orderId, nextStage);
      await fetchOrders();
      showAlert(`已更新至: ${sopStages[stageToIndex[nextStage]].label}`);
    } catch (error) {
      showAlert('更新失败，请重试');
    }
  };

  const handleViewOrderDetail = async (order: any) => {
    setSelectedOrder(order);
    setLoadingDetail(true);
    setShowOrderDetail(true);
    try {
      const detail = await orderApi.getOne(order.id);
      setOrderDetail(detail);
    } catch (err) {
      showAlert('加载订单详情失败');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleContactEmployer = async () => {
    if (!orderDetail?.ownerId) return;
    try {
      const { conversationId } = await messageApi.getOrCreateConversation(orderDetail.ownerId);
      setShowOrderDetail(false);
      navigate(`/messages?conv=${conversationId}`);
    } catch (err) {
      showAlert('创建对话失败');
    }
  };

  const handleStartStream = async (order: any) => {
    try {
      await orderApi.startStream(order.id);
      setStreaming(true);
      await fetchOrders();
      showAlert('直播已开始（模拟）');
    } catch (err) {
      showAlert('启动直播失败');
    }
  };

  const handleOpenServiceLog = (order: any) => {
    setSelectedOrder(order);
    const now = new Date();
    const arrival = now.toISOString().slice(0, 16);
    const departure = new Date(now.getTime() + 30 * 60 * 1000).toISOString().slice(0, 16);
    setArrivalTime(arrival);
    setDepartureTime(departure);
    resetServiceLogFormKeepTime();
    setShowServiceLog(true);
  };

  const resetServiceLogFormKeepTime = () => {
    setPetStatus('良好');
    setPetBehavior('');
    setServiceContent([]);
    setAnomalies('');
    setPhotos([]);
    setNotes('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const data = reader.result as string;
        const result = await communityApi.uploadFile(data, file.name);
        setPhotos(prev => [...prev, result.url]);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      showAlert('上传失败');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitServiceLog = async () => {
    if (!selectedOrder) return;
    if (!arrivalTime || !departureTime || !petBehavior) {
      setLogValidationError('请填写必填项（到达时间、离开时间、行为记录）');
      return;
    }
    setLogValidationError('');
    setSubmitting(true);
    try {
      await orderApi.submitServiceLog(selectedOrder.id, {
        arrivalTime,
        departureTime,
        petStatus,
        petBehavior,
        serviceContent,
        anomalies,
        photos,
        notes
      });
      showAlert('服务日志已提交，等待雇主审核');
      setShowServiceLog(false);
      resetServiceLogFormKeepTime();
      await fetchOrders();
    } catch (err) {
      showAlert('提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const resetServiceLogForm = () => {
    setArrivalTime('');
    setDepartureTime('');
    setPetStatus('良好');
    setPetBehavior('');
    setServiceContent([]);
    setAnomalies('');
    setPhotos([]);
    setNotes('');
  };

  const serviceContentOptions = ['喂食', '换水', '清理', '遛狗', '陪玩', '梳理毛发', '检查健康'];

  const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
  const displayOrders = activeTab === 'active' ? activeOrders : completedOrders;

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black text-on-surface tracking-tighter">订单管理</h1>
          <p className="text-lg text-on-surface-variant opacity-80">管理您的服务订单</p>
        </div>
      </header>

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
            {activeTab === 'active' && <p className="text-sm text-on-surface-variant/60 mt-2">快去接单大厅看看新订单吧</p>}
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {displayOrders.map((order) => {
            const stageIndex = getStageIndex(order.sopStage);
            const canAdvance = nextStageMap[order.sopStage];
            const isStreaming = order.sopStage === 'service_started';
            return (
              <Card key={order.id} className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{order.petNames?.join(', ') || '宠物服务'}</h3>
                    <p className="text-sm text-on-surface-variant">
                      {order.serviceType === 'walk' ? '代遛' : '喂养'} · {order.address}
                    </p>
                    {isStreaming && (
                      <span className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                        直播中
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-secondary">¥{order.totalPrice}</span>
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

                <div className="flex gap-3 pt-2" onClick={e => e.stopPropagation()}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/caregiver/order/${order.id}`)}
                  >
                    查看详情
                  </Button>
                  {canAdvance && order.sopStage === 'arriving' && (
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => handleStartStream(order)}
                    >
                      开始直播
                    </Button>
                  )}
                  {canAdvance && order.sopStage === 'confirmed' && (
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => handleAdvanceStage(order.id, order.sopStage)}
                    >
                      {buttonLabels[order.sopStage] || '下一步'}
                    </Button>
                  )}
                  {order.sopStage === 'service_started' && (
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => handleOpenServiceLog(order)}
                    >
                      完成服务
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showOrderDetail && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl flex justify-between items-center">
              <h2 className="text-xl font-bold">订单详情</h2>
              <button onClick={() => setShowOrderDetail(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {loadingDetail ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-secondary border-t-transparent rounded-full"></div>
                </div>
              ) : orderDetail ? (
                <>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <img
                      src={orderDetail.pets?.[0]?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Pet"}
                      className="w-12 h-12 rounded-full object-cover"
                      alt="pet"
                    />
                    <div>
                      <p className="font-bold">{orderDetail.petNames?.join(', ') || '宠物服务'}</p>
                      <p className="text-sm text-gray-500">{orderDetail.serviceType === 'walk' ? '代遛' : '喂养'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">服务地址</span>
                      <p className="font-bold">{orderDetail.address}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">服务费用</span>
                      <p className="font-bold text-secondary">¥{orderDetail.totalPrice}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">预约时间</span>
                      <p className="font-bold">{new Date(orderDetail.scheduledTime).toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">订单状态</span>
                      <p className="font-bold">{orderDetail.sopStage}</p>
                    </div>
                  </div>

                  {orderDetail.ownerName && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <img
                        src={orderDetail.ownerAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"}
                        className="w-10 h-10 rounded-full"
                        alt="owner"
                      />
                      <div>
                        <p className="text-sm text-gray-500">雇主</p>
                        <p className="font-bold">{orderDetail.ownerName}</p>
                      </div>
                    </div>
                  )}

                  {orderDetail.pets && orderDetail.pets.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">宠物信息</p>
                      <div className="space-y-2">
                        {orderDetail.pets.map((pet: any) => (
                          <div key={pet.id} className="p-3 bg-gray-50 rounded-xl flex items-center gap-3">
                            <img src={pet.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pet.name}`} className="w-10 h-10 rounded-full" alt={pet.name} />
                            <div>
                              <p className="font-bold">{pet.name}</p>
                              <p className="text-xs text-gray-500">{pet.type} · {pet.breed}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button variant="primary" className="w-full" onClick={handleContactEmployer}>
                    联系雇主
                  </Button>
                </>
              ) : (
                <p className="text-center text-gray-500 py-8">加载失败</p>
              )}
            </div>
          </div>
        </div>
      )}

      {showServiceLog && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <h2 className="text-xl font-bold">提交服务日志</h2>
              <p className="text-sm text-gray-500 mt-1">为 {selectedOrder.petNames?.join(', ')} 提交服务记录</p>
              <p className="text-xs text-red-500 mt-2">* 为必填项</p>
            </div>
            {logValidationError && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-bold">
                {logValidationError}
              </div>
            )}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">到达时间 *</label>
                  <input
                    type="datetime-local"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">离开时间 *</label>
                  <input
                    type="datetime-local"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">宠物状态</label>
                <select
                  value={petStatus}
                  onChange={(e) => setPetStatus(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm"
                >
                  <option value="良好">良好</option>
                  <option value="一般">一般</option>
                  <option value="不适">不适</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">行为记录 *</label>
                <textarea
                  value={petBehavior}
                  onChange={(e) => setPetBehavior(e.target.value)}
                  placeholder="描述宠物的行为表现..."
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">服务内容</label>
                <div className="flex flex-wrap gap-2">
                  {serviceContentOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => setServiceContent(prev => prev.includes(opt) ? prev.filter(s => s !== opt) : [...prev, opt])}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                        serviceContent.includes(opt)
                          ? "bg-secondary text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">异常情况（选填）</label>
                <input
                  type="text"
                  value={anomalies}
                  onChange={(e) => setAnomalies(e.target.value)}
                  placeholder="无异常则不填"
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">上传照片</label>
                <div className="flex flex-wrap gap-2">
                  {photos.map((photo, idx) => (
                    <div key={idx} className="relative">
                      <img src={photo} className="w-16 h-16 object-cover rounded-lg" alt="" />
                      <button
                        onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs"
                      >✕</button>
                    </div>
                  ))}
                  <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-secondary">
                    {uploadingPhoto ? (
                      <div className="animate-spin w-4 h-4 border-2 border-secondary border-t-transparent rounded-full"></div>
                    ) : (
                      <>
                        <span className="text-gray-400">+</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                      </>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">备注（选填）</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="其他备注信息..."
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm h-16 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="ghost" className="flex-1" onClick={() => setShowServiceLog(false)}>取消</Button>
                <Button variant="primary" className="flex-1" onClick={handleSubmitServiceLog} disabled={submitting}>
                  {submitting ? '提交中...' : '提交日志'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}