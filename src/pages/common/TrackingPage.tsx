import React, { useState } from 'react';
import { ChevronRight, Calendar, Video, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button, Card } from '../../components/ui';

interface TrackingPageProps {
  order: any;
  isOwner: boolean;
  onUpdateSOP: (stage: string) => Promise<void>;
  onComplete: () => void;
  onBack: () => void;
  showAlert: (msg: string, title?: string, onClose?: () => void) => void;
}

export const TrackingPage: React.FC<TrackingPageProps> = ({
  order,
  isOwner,
  onUpdateSOP,
  onComplete,
  onBack,
  showAlert
}) => {
  const [loading, setLoading] = useState(false);

  const sopStages = [
    { id: 'confirmed', label: '已接单', description: '宠托师已确认接单' },
    { id: 'arriving', label: '前往中', description: '宠托师正在前往服务地点' },
    { id: 'pet_verified', label: '已核验', description: '已到达并核验宠物状态' },
    { id: 'service_started', label: '服务中', description: '开始提供服务' },
    { id: 'service_completed', label: '已完成', description: '服务已完成' },
    { id: 'feedback_sent', label: '已反馈', description: '已向主人反馈服务结果' },
  ];

  const currentStageIndex = sopStages.findIndex(s => s.id === order?.sopStage);

  const handleAdvanceSOP = async () => {
    if (currentStageIndex < sopStages.length - 1) {
      const nextStage = sopStages[currentStageIndex + 1].id;
      setLoading(true);
      try {
        await onUpdateSOP(nextStage);
        showAlert(`已更新至: ${sopStages[currentStageIndex + 1].label}`);
      } catch (error) {
        showAlert('更新失败，请重试');
      }
      setLoading(false);
    } else {
      onComplete();
    }
  };

  const getButtonLabel = () => {
    if (currentStageIndex === sopStages.length - 1) return '确认完成';
    if (currentStageIndex === -1) return '开始服务';
    return `确认「${sopStages[currentStageIndex + 1]?.label}」`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-surface-container rounded-lg transition-colors">
          <ChevronRight size={24} className="rotate-180" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">订单追踪</h1>
          <p className="text-on-surface-variant text-sm">实时查看服务进度</p>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg">{order?.title || '服务订单'}</h3>
            <p className="text-sm text-on-surface-variant">{order?.address || ''}</p>
          </div>
          <span className="px-3 py-1 bg-secondary/10 text-secondary text-xs font-bold rounded-full">
            {order?.price || '¥0'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Calendar size={14} className="text-on-surface-variant" />
          <span className="text-on-surface-variant">{order?.time || ''}</span>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold mb-6 flex items-center gap-2">
          <Sparkles size={18} className="text-secondary" />
          服务进度
        </h3>

        <div className="space-y-4">
          {sopStages.map((stage, index) => {
            const isCompleted = index < currentStageIndex;
            const isCurrent = index === currentStageIndex;
            const isPending = index > currentStageIndex;

            return (
              <div key={stage.id} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                      isCompleted && "bg-secondary text-white",
                      isCurrent && "bg-secondary/20 text-secondary border-2 border-secondary",
                      isPending && "bg-surface-container text-on-surface-variant"
                    )}
                  >
                    {isCompleted ? <ShieldCheck size={16} /> : index + 1}
                  </div>
                  {index < sopStages.length - 1 && (
                    <div className={cn(
                      "w-0.5 h-8 mt-2",
                      isCompleted ? "bg-secondary" : "bg-surface-container"
                    )} />
                  )}
                </div>
                <div className="flex-1 pb-6">
                  <div className={cn(
                    "font-bold",
                    isCompleted && "text-secondary",
                    isCurrent && "text-on-surface",
                    isPending && "text-on-surface-variant"
                  )}>
                    {stage.label}
                  </div>
                  <div className="text-xs text-on-surface-variant">{stage.description}</div>
                  {isCurrent && order?.sopStage === 'service_started' && (
                    <div className="mt-2 flex items-center gap-2">
                      <Video className="text-primary" size={14} />
                      <span className="text-xs text-primary">实时直播中</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {!isOwner && order?.status !== 'completed' && (
        <div className="flex gap-4">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={handleAdvanceSOP}
            disabled={loading}
          >
            {loading ? '处理中...' : getButtonLabel()}
          </Button>
        </div>
      )}

      {isOwner && order?.status === 'completed' && (
        <div className="flex gap-4">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={onComplete}
          >
            确认服务完成
          </Button>
        </div>
      )}

      <Card className="p-4 bg-primary-container/30 border border-primary/20">
        <div className="flex items-start gap-3">
          <Video className="text-primary mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-sm">全程录像保障</h4>
            <p className="text-xs text-on-surface-variant mt-1">
              本次服务已开启全程录像，录像将保留7天。如有任何问题可随时调取。
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
