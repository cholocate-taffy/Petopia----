import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlusCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface RechargeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecharge: (amount: number) => void;
  currentBalance: number;
}

export const RechargeModal = ({
  isOpen,
  onClose,
  onRecharge,
  currentBalance
}: RechargeModalProps) => {
  const [selectedAmount, setSelectedAmount] = useState<number>(0);

  const amounts = [10, 50, 100, 200, 500];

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
              <h3 className="text-2xl font-black text-on-surface tracking-tight">充值钱包</h3>
              <button onClick={onClose} className="text-on-surface-variant hover:text-secondary transition-colors"><PlusCircle size={24} className="rotate-45" /></button>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-center">
                <p className="text-on-surface-variant text-sm mb-2">当前余额</p>
                <p className="text-3xl font-bold text-on-surface">¥{currentBalance.toFixed(2)}</p>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant block mb-3">选择充值金额</label>
                <div className="grid grid-cols-3 gap-3">
                  {amounts.map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setSelectedAmount(amount)}
                      className={cn(
                        "py-3 rounded-xl font-bold text-lg transition-colors border",
                        selectedAmount === amount
                          ? "bg-secondary text-white border-secondary"
                          : "bg-surface border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high"
                      )}
                    >
                      ¥{amount}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-center text-sm text-on-surface-variant">
                <p>点击支付即代表您同意充值服务条款</p>
                <p className="mt-1 text-xs opacity-70">* 演示环境：不验证实际支付</p>
              </div>
            </div>

            <div className="bg-surface-container-low p-6 border-t border-outline-variant/20 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>取消</Button>
              <Button variant="secondary" onClick={() => selectedAmount > 0 && onRecharge(selectedAmount)} disabled={selectedAmount === 0}>
                支付 ¥{selectedAmount}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
