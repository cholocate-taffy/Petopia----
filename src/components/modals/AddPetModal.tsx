import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlusCircle, PawPrint as Pets } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface Pet {
  id?: string;
  name: string;
  type: string;
  avatar: string;
  breed?: string;
  gender?: string;
  isNeutered?: string;
  age?: string;
  personality?: string;
  medical?: string;
}

interface AddPetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (pet: Pet, isEdit: boolean, petId?: string) => void;
  existingPets: Pet[];
  editingPet?: Pet;
  onDeletePet?: (petId: string) => void;
}

export const AddPetModal = ({
  isOpen,
  onClose,
  onSave,
  existingPets,
  editingPet,
  onDeletePet
}: AddPetModalProps) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('喵星人');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState('');
  const [isNeutered, setIsNeutered] = useState('');
  const [age, setAge] = useState('');
  const [personality, setPersonality] = useState('');
  const [medical, setMedical] = useState('');
  const [error, setError] = useState('');

  const isEditMode = !!editingPet;

  const systemImages = [
    'https://q.qlogo.cn/g?b=qq&nk=3567759474&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=1172630430&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=939688812&s=100',
    'https://q.qlogo.cn/g?b=qq&nk=2404518035&s=100'
  ];

  React.useEffect(() => {
    if (isOpen) {
      if (editingPet) {
        setName(editingPet.name || '');
        setType(editingPet.type || '喵星人');
        setAvatarUrl(editingPet.avatar || '');
        setBreed(editingPet.breed || '');
        setGender(editingPet.gender || '');
        setIsNeutered(editingPet.isNeutered || '');
        setAge(editingPet.age || '');
        setPersonality(editingPet.personality || '');
        setMedical(editingPet.medical || '');
      } else {
        setName(''); setType('喵星人'); setAvatarUrl(''); setBreed(''); setGender(''); setIsNeutered(''); setAge(''); setPersonality(''); setMedical('');
      }
      setError('');
    }
  }, [isOpen, editingPet]);

  const handleSave = () => {
    if (!name.trim()) { setError('请输入宠物昵称哦'); return; }
    if (!isEditMode && existingPets.some(p => p.name === name.trim())) { setError('这个昵称已经存在啦，换一个专属称呼吧！'); return; }

    const finalAvatar = avatarUrl.trim() || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${name.trim()}&backgroundColor=e5fff7`;

    onSave({
      name: name.trim(),
      type,
      avatar: finalAvatar,
      breed, gender, isNeutered, age, personality, medical
    }, isEditMode, editingPet?.id);
  };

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
            className="bg-surface-container-lowest rounded-[2rem] w-full max-w-2xl shadow-2xl border border-outline-variant/30 my-8 overflow-hidden relative flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-surface-container-low p-6 border-b border-outline-variant/20 flex justify-between items-center shrink-0">
              <h3 className="text-2xl font-black text-on-surface tracking-tight">{isEditMode ? '编辑宠物档案' : '建立宠物档案'}</h3>
              <button onClick={onClose} className="text-on-surface-variant hover:text-secondary transition-colors"><PlusCircle size={24} className="rotate-45" /></button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto flex-1 custom-scrollbar">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-secondary mb-4 flex items-center gap-2"><div className="w-1.5 h-4 bg-secondary rounded-full"></div>基础信息 (必填)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-on-surface-variant">宠物昵称</label>
                    <input type="text" value={name} onChange={e => { setName(e.target.value); setError(''); }} placeholder="平时怎么称呼它们？" className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-secondary/30 outline-none font-bold" />
                    {error && <p className="text-xs text-red-500 font-bold mt-1">{error}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-on-surface-variant">宠物类型</label>
                    <div className="flex gap-2">
                      {['喵星人', '汪星人', '其他'].map(t => (
                        <button key={t} onClick={() => setType(t)} className={cn("flex-1 h-12 rounded-xl font-bold text-sm transition-colors border", type === t ? "bg-secondary text-white border-secondary" : "bg-surface border-outline-variant/30 text-on-surface-variant")}>{t}</button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col md:flex-row md:items-center gap-6 bg-surface p-4 rounded-xl border border-outline-variant/20">
                  <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden border-2 border-dashed border-outline-variant/50 shrink-0">
                    {avatarUrl ? <img src={avatarUrl} className="w-full h-full object-cover" /> : <Pets className="text-outline-variant/50" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-on-surface mb-3">宠物头像</p>

                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-4">
                        <div className="relative overflow-hidden inline-block shrink-0">
                          <Button variant="outline" size="sm" className="relative z-10 pointer-events-none bg-surface-container-lowest">
                            <PlusCircle size={14} /> 本地上传
                          </Button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer z-20"
                            title="点击选择本地图片"
                          />
                        </div>
                        <span className="text-xs text-on-surface-variant font-bold">或选择系统图库:</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {systemImages.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => setAvatarUrl(img)}
                            className={cn("w-10 h-10 rounded-full border-2 overflow-hidden transition-all hover:scale-110", avatarUrl === img ? "border-secondary shadow-md scale-110" : "border-transparent opacity-80 hover:opacity-100")}
                            title={`系统头像 ${idx + 1}`}
                          >
                            <img src={img} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-4 flex items-center gap-2"><div className="w-1.5 h-4 bg-outline-variant/50 rounded-full"></div>健康与偏好档案</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-on-surface-variant">具体品种 <span className="font-normal opacity-70">(选填)</span></label>
                    <input type="text" value={breed} onChange={e => setBreed(e.target.value)} placeholder="如：金毛、英短" className="w-full h-10 px-4 rounded-lg bg-surface border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-on-surface-variant">生日/年龄 <span className="font-normal opacity-70">(选填)</span></label>
                    <input type="text" value={age} onChange={e => setAge(e.target.value)} placeholder="如：2岁半、2021-05-01" className="w-full h-10 px-4 rounded-lg bg-surface border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-on-surface-variant">性别与绝育 <span className="font-normal opacity-70">(选填)</span></label>
                    <select value={gender} onChange={e => setGender(e.target.value)} className="w-full h-10 px-4 rounded-lg bg-surface border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm font-bold text-on-surface-variant">
                      <option value="">未选择</option>
                      <option value="弟弟 (已绝育)">弟弟 (已绝育)</option>
                      <option value="弟弟 (未绝育)">弟弟 (未绝育)</option>
                      <option value="妹妹 (已绝育)">妹妹 (已绝育)</option>
                      <option value="妹妹 (未绝育)">妹妹 (未绝育)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-on-surface-variant">性格标签 <span className="font-normal opacity-70">(选填)</span></label>
                    <input type="text" value={personality} onChange={e => setPersonality(e.target.value)} placeholder="如：粘人、慢热、护食" className="w-full h-10 px-4 rounded-lg bg-surface border-none focus:ring-2 focus:ring-primary/30 outline-none text-sm" />
                  </div>
                  <div className="md:col-span-2 space-y-1 mt-2">
                    <label className="text-xs font-bold uppercase text-red-500 bg-red-50 px-2 py-0.5 rounded inline-block">饮食禁忌 / 过敏史 / 特殊医嘱 <span className="font-normal opacity-70">(选填)</span></label>
                    <input type="text" value={medical} onChange={e => setMedical(e.target.value)} placeholder="如：对牛肉过敏、玻璃胃、有关节炎" className="w-full h-10 px-4 rounded-lg bg-surface border-none focus:ring-2 focus:ring-red-300 outline-none text-sm mt-1" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-6 border-t border-outline-variant/20 flex justify-between items-center shrink-0">
              {isEditMode && editingPet?.id && onDeletePet && (
                <button
                  onClick={() => onDeletePet(editingPet.id!)}
                  className="text-red-500 font-bold hover:text-red-600 transition-colors"
                >
                  删除档案
                </button>
              )}
              <div className="flex gap-3 ml-auto">
                <Button variant="ghost" onClick={onClose}>取消</Button>
                <Button variant="secondary" onClick={handleSave}>保存宠物档案</Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
