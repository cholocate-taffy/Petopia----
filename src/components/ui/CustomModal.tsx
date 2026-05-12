import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

const CustomModal = ({
  isOpen,
  title,
  message,
  type,
  inputValue,
  onClose,
  onConfirm,
  zIndex = 100
}: {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'alert' | 'confirm' | 'prompt';
  inputValue?: string;
  onClose: () => void;
  onConfirm?: (val?: string) => void;
  zIndex?: number;
}) => {
  const [value, setValue] = useState(inputValue || '');

  useEffect(() => {
    if (isOpen) setValue(inputValue || '');
  }, [isOpen, inputValue]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ zIndex }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-surface-container-lowest rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-outline-variant/30 overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-secondary/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <h3 className="text-2xl font-black text-on-surface mb-2 tracking-tight">{title}</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{message}</p>

              {type === 'prompt' && (
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-surface-container-low border-none focus:ring-2 focus:ring-secondary/30 outline-none mb-6 font-bold"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (onConfirm) onConfirm(value);
                      onClose();
                    }
                  }}
                />
              )}

              <div className="flex gap-3">
                {(type === 'confirm' || type === 'prompt') && (
                  <Button variant="ghost" className="flex-1" onClick={onClose}>取消</Button>
                )}
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    if (onConfirm) onConfirm(type === 'prompt' ? value : undefined);
                    onClose();
                  }}
                >
                  确定
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export { CustomModal };
