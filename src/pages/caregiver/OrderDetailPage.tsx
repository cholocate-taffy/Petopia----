import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { orderApi, messageApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface OrderDetailPageProps {
  showAlert: (msg: string) => void;
}

export function CaregiverOrderDetailScreen({
  showAlert
}: OrderDetailPageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orderDetail, setOrderDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  const handleContactEmployer = async () => {
    if (!orderDetail?.ownerId) return;
    try {
      const { conversationId } = await messageApi.getOrCreateConversation(orderDetail.ownerId);
      navigate(`/messages?conv=${conversationId}`);
    } catch (err) {
      showAlert('创建对话失败');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <header className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/caregiver/orders')}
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
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <img
                src={orderDetail.pets?.[0]?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Pet"}
                className="w-16 h-16 rounded-full object-cover"
                alt="pet"
              />
              <div>
                <p className="font-bold text-lg">{orderDetail.petNames?.join(', ') || '宠物服务'}</p>
                <p className="text-sm text-gray-500">{orderDetail.serviceType === 'walk' ? '代遛' : '喂养'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">服务地址</span>
                <p className="font-bold">{orderDetail.address}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">预约时间</span>
                <p className="font-bold">{new Date(orderDetail.scheduledTime).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">服务费用</span>
                <p className="font-bold text-secondary text-lg">¥{orderDetail.totalPrice}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-500">当前状态</span>
                <p className="font-bold">
                  {orderDetail.sopStage === 'pending' && '待接单'}
                  {orderDetail.sopStage === 'confirmed' && '已接单'}
                  {orderDetail.sopStage === 'arriving' && '到达中'}
                  {orderDetail.sopStage === 'pet_verified' && '宠物已核实'}
                  {orderDetail.sopStage === 'service_started' && '服务中'}
                  {orderDetail.sopStage === 'service_completed' && '服务完成'}
                  {orderDetail.sopStage === 'log_submitted' && '等待审核'}
                  {orderDetail.sopStage === 'feedback_sent' && '已完成'}
                  {!['pending', 'confirmed', 'arriving', 'pet_verified', 'service_started', 'service_completed', 'log_submitted', 'feedback_sent'].includes(orderDetail.sopStage) && orderDetail.sopStage}
                </p>
              </div>
            </div>

            {orderDetail.ownerName && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <img
                  src={orderDetail.ownerAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"}
                  className="w-12 h-12 rounded-full"
                  alt="owner"
                />
                <div className="flex-1">
                  <p className="text-sm text-gray-500">雇主</p>
                  <p className="font-bold">{orderDetail.ownerName}</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleContactEmployer}>
                  <MessageCircle size={16} className="mr-1" /> 联系雇主
                </Button>
              </div>
            )}

            {orderDetail.pets && orderDetail.pets.length > 0 && (
              <div>
                <h3 className="font-bold mb-3">宠物信息</h3>
                <div className="space-y-2">
                  {orderDetail.pets.map((pet: any) => (
                    <div key={pet.id} className="p-4 bg-gray-50 rounded-xl flex items-center gap-3">
                      <img src={pet.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pet.name}`} className="w-12 h-12 rounded-full" alt={pet.name} />
                      <div>
                        <p className="font-bold">{pet.name}</p>
                        <p className="text-xs text-gray-500">{pet.type} · {pet.breed}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {orderDetail.serviceLog && (
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-lg">服务日志</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">到达时间:</span> <span className="font-bold">{new Date(orderDetail.serviceLog.arrivalTime).toLocaleString()}</span></div>
                <div><span className="text-gray-500">离开时间:</span> <span className="font-bold">{new Date(orderDetail.serviceLog.departureTime).toLocaleString()}</span></div>
                <div><span className="text-gray-500">宠物状态:</span> <span className="font-bold">{orderDetail.serviceLog.petStatus}</span></div>
              </div>
              <div>
                <span className="text-gray-500 text-sm">行为记录:</span>
                <p className="font-bold">{orderDetail.serviceLog.petBehavior}</p>
              </div>
              {orderDetail.serviceLog.serviceContent?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {orderDetail.serviceLog.serviceContent.map((content: string, idx: number) => (
                    <span key={idx} className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">{content}</span>
                  ))}
                </div>
              )}
              {orderDetail.serviceLog.anomalies && (
                <div>
                  <span className="text-gray-500 text-sm">异常情况:</span>
                  <p className="text-red-500 font-bold">{orderDetail.serviceLog.anomalies}</p>
                </div>
              )}
              {orderDetail.serviceLog.photos?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {orderDetail.serviceLog.photos.map((photo: string, idx: number) => (
                    <img key={idx} src={photo} className="w-20 h-20 object-cover rounded-lg" alt="" />
                  ))}
                </div>
              )}
              {orderDetail.serviceLog.notes && (
                <div>
                  <span className="text-gray-500 text-sm">备注:</span>
                  <p className="font-bold">{orderDetail.serviceLog.notes}</p>
                </div>
              )}
            </Card>
          )}
        </div>
      ) : (
        <Card className="p-6">
          <div className="text-center py-12">
            <p className="text-gray-500">加载失败</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/caregiver/orders')}>
              返回订单列表
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}