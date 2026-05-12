import React, { useState } from 'react';
import { ChevronRight, FileText, PlusCircle, ShieldCheck } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { caregiverApi } from '../../services/api';

interface CertificationPageProps {
  onBack: () => void;
  showAlert: (msg: string) => void;
}

export function CaregiverCertificationScreen({
  onBack,
  showAlert
}: CertificationPageProps) {
  const [idCard, setIdCard] = useState('');
  const [idCardHandheld, setIdCardHandheld] = useState('');
  const [backgroundCheck, setBackgroundCheck] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [certified, setCertified] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await caregiverApi.applyCertification({
        idCard,
        idCardHandheld,
        backgroundCheckDoc: backgroundCheck,
        vaccineCert: '',
        bio
      });
      showAlert('认证材料提交成功！等待平台审核。');
      setCertified(true);
    } catch (error) {
      console.error('Certification failed:', error);
      showAlert('提交失败，请重试');
    }
    setLoading(false);
  };

  const handleImageUpload = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-surface-container rounded-lg transition-colors">
          <ChevronRight size={24} className="rotate-180" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">宠托师认证</h1>
          <p className="text-on-surface-variant text-sm">完成认证获得更多信任</p>
        </div>
      </div>

      {certified && (
        <Card className="p-6 bg-secondary-container/30 border-2 border-secondary/30">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
              <ShieldCheck className="text-secondary" size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">认证已提交</h3>
              <p className="text-sm text-on-surface-variant">平台将在 1-3 个工作日内完成审核</p>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="font-bold mb-6 flex items-center gap-2">
          <FileText size={18} className="text-secondary" />
          身份认证材料
        </h3>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold text-on-surface mb-2 block">身份证正面照片</label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 bg-surface-container rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-outline-variant">
                {idCard ? (
                  <img src={idCard} className="w-full h-full object-cover" alt="ID Card" />
                ) : (
                  <FileText className="text-on-surface-variant/40" size={32} />
                )}
              </div>
              <div className="relative">
                <Button variant="outline" size="sm">
                  <PlusCircle size={14} /> 上传
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload(setIdCard)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-on-surface mb-2 block">手持身份证照片</label>
            <p className="text-xs text-on-surface-variant mb-2">请确保面部和身份证信息清晰可见</p>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 bg-surface-container rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-outline-variant">
                {idCardHandheld ? (
                  <img src={idCardHandheld} className="w-full h-full object-cover" alt="Handheld ID" />
                ) : (
                  <FileText className="text-on-surface-variant/40" size={32} />
                )}
              </div>
              <div className="relative">
                <Button variant="outline" size="sm">
                  <PlusCircle size={14} /> 上传
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload(setIdCardHandheld)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-on-surface mb-2 block">无犯罪记录承诺书</label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 bg-surface-container rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-outline-variant">
                {backgroundCheck ? (
                  <img src={backgroundCheck} className="w-full h-full object-cover" alt="Background Check" />
                ) : (
                  <FileText className="text-on-surface-variant/40" size={32} />
                )}
              </div>
              <div className="relative">
                <Button variant="outline" size="sm">
                  <PlusCircle size={14} /> 上传承诺书
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload(setBackgroundCheck)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-on-surface mb-2 block">个人简介</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="介绍一下自己，如：养宠经验、可服务时间等"
              className="w-full h-24 px-4 py-3 bg-surface-container border-none rounded-lg focus:ring-2 focus:ring-secondary/30 outline-none resize-none"
            />
          </div>
        </div>
      </Card>

      <Card className="p-4 bg-red-50/50 border border-red-100">
        <div className="flex items-start gap-3">
          <ShieldCheck className="text-red-500 mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-sm text-red-600">诚信承诺</h4>
            <p className="text-xs text-red-500/80 mt-1">
              您承诺以上信息真实有效，如存在虚假信息将承担相应法律责任。
              认证通过后即可在平台接受订单。
            </p>
          </div>
        </div>
      </Card>

      <Button
        variant="secondary"
        size="xl"
        className="w-full"
        onClick={handleSubmit}
        disabled={loading || certified}
      >
        {loading ? '提交中...' : certified ? '已提交，等待审核' : '提交认证'}
      </Button>
    </div>
  );
}