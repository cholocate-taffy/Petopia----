import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlusCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, avatar: string) => void;
  initialName: string;
  initialAvatar: string;
}

export const EditProfileModal = ({
  isOpen,
  onClose,
  onSave,
  initialName,
  initialAvatar
}: EditProfileModalProps) => {
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState(initialAvatar);

  React.useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setAvatar(initialAvatar);
    }
  }, [isOpen, initialName, initialAvatar]);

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
            className="bg-surface-container-lowest rounded-[2rem] w-full max-w-md shadow-2xl border border-outline-variant/30 overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-surface-container-low p-6 border-b border-outline-variant/20 flex justify-between items-center">
              <h3 className="text-2xl font-black text-on-surface tracking-tight">编辑个人资料</h3>
              <button onClick={onClose} className="text-on-surface-variant hover:text-secondary transition-colors"><PlusCircle size={24} className="rotate-45" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">昵称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-secondary/30 outline-none text-sm font-bold"
                  placeholder="请输入昵称"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-2">头像 URL</label>
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full h-12 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-secondary/30 outline-none text-sm font-bold"
                  placeholder="请输入图片URL"
                />
              </div>
              {avatar && (
                <div className="flex justify-center">
                  <img src={avatar} className="w-20 h-20 rounded-full object-cover border-2 border-secondary" alt="Preview" onError={(e) => e.currentTarget.style.display = 'none'} />
                </div>
              )}
            </div>

            <div className="bg-surface-container-low p-6 border-t border-outline-variant/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>取消</Button>
              <Button variant="secondary" onClick={() => { onSave(name, avatar); onClose(); }}>保存</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
