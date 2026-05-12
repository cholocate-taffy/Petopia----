import { useState } from 'react';
import { PawPrint as Pets, PlusCircle, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

interface OnboardingPageProps {
  onComplete: (data?: { name: string; type: string; avatar: string }) => void;
  onSavePet: (pet: { name: string; type: string; avatar: string; breed?: string; gender?: string; medical?: string }) => Promise<boolean>;
}

export function OnboardingPage({ onComplete, onSavePet }: OnboardingPageProps) {
  const [localPetName, setLocalPetName] = useState('');
  const [petType, setPetType] = useState('喵星人');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const systemImages = [
    'https://q.qlogo.cn/g?b=qq&nk=3567759474&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=1172630430&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=939688812&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=2404518035&s=100'
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!localPetName.trim()) {
      alert('请先填写宠物昵称哦！');
      return;
    }
    setLoading(true);
    const finalAvatar = avatarUrl.trim() || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${localPetName.trim()}&backgroundColor=e5fff7`;

    if (onSavePet) {
      await onSavePet({ name: localPetName.trim(), type: petType, avatar: finalAvatar });
    }

    setLoading(false);
    onComplete({ name: localPetName.trim(), type: petType, avatar: finalAvatar });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12">
      <main className="max-w-4xl w-full px-6 flex flex-col md:flex-row gap-12 items-center">
        <div className="w-full md:w-1/2 order-2 md:order-1">
          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-on-surface tracking-tight mb-4 leading-tight">
              添加您的<span className="text-secondary italic">毛孩子</span>，获取精准服务匹配
            </h1>
            <p className="text-on-surface-variant text-lg leading-relaxed max-w-md">
              创建宠物档案可以帮助我们的看护者准确了解您的伙伴需要什么样的照顾。
            </p>
          </header>

          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-on-surface font-semibold text-sm ml-1">宠物昵称</label>
              <input
                type="text"
                placeholder="平时怎么称呼它们？"
                value={localPetName}
                onChange={(e) => setLocalPetName(e.target.value)}
                className="w-full h-14 px-6 rounded-xl bg-surface-container-low border-none focus:ring-2 focus:ring-secondary/30 transition-all outline-none font-bold"
              />
            </div>

            <div className="space-y-3">
              <label className="text-on-surface font-semibold text-sm ml-1">宠物类型</label>
              <div className="grid grid-cols-3 gap-4">
                {['喵星人', '汪星人', '其他'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setPetType(type)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all border-2",
                      petType === type ? "bg-secondary-container border-secondary/50 text-secondary shadow-sm" : "bg-surface-container-lowest border-transparent hover:bg-surface-container-high text-on-surface-variant"
                    )}
                  >
                    <Pets className={cn("w-8 h-8", petType === type ? "text-secondary" : "text-on-surface-variant/60")} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{type}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-8">
              <Button variant="secondary" size="xl" className="w-full" onClick={handleSave} disabled={loading}>
                {loading ? '保存中...' : '保存并进入首页'}
                {!loading && <ArrowRight size={20} />}
              </Button>
              <button onClick={() => onComplete()} className="text-on-surface-variant/60 font-bold text-sm hover:text-on-surface-variant py-2 transition-colors">
                先跳过
              </button>
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 order-1 md:order-2 flex justify-center">
          <div className="relative w-full max-w-sm aspect-square">
            <div className="absolute inset-0 bg-surface-container-high rounded-xl rotate-6 translate-x-4"></div>
            <div className="absolute inset-0 bg-surface-container-lowest rounded-xl shadow-2xl flex flex-col items-center justify-center border-4 border-surface-container">
              <div className="relative w-48 h-48 mb-6">
                <div className="absolute inset-0 rounded-full bg-surface-container-low border-dashed border-2 border-outline-variant/30 flex items-center justify-center overflow-hidden">
                  {avatarUrl ? <img src={avatarUrl} className="w-full h-full object-cover" /> : <Pets size={40} className="text-outline-variant/40" />}
                </div>
                <label className="absolute bottom-2 right-2 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg">
                  <PlusCircle size={24} />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              <div className="text-center px-8 w-full">
                <p className="font-bold text-sm text-on-surface mb-2">本地上传 或 选择系统头像</p>
                <div className="flex items-center justify-center gap-2">
                  {systemImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setAvatarUrl(img)}
                      className={cn("w-10 h-10 rounded-full border-2 overflow-hidden transition-all hover:scale-110", avatarUrl === img ? "border-secondary shadow-md scale-110" : "border-transparent opacity-80 hover:opacity-100")}
                    >
                      <img src={img} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}