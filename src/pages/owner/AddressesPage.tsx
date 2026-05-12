import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Map as MapIcon, PlusCircle, LogOut } from 'lucide-react';
import { Button, Card } from '../../components/ui';

interface AddressesPageProps {
  addresses: string[];
  onUpdateAddresses: (addresses: string[]) => void;
  showConfirm: (msg: string, onConfirm: () => void) => void;
  showPrompt: (msg: string, onConfirm: (val: string) => void, def?: string) => void;
}

export const AddressManagementScreen: React.FC<AddressesPageProps> = ({
  addresses,
  onUpdateAddresses,
  showConfirm,
  showPrompt
}) => {
  const navigate = useNavigate();

  const handleAddAddress = () => {
    showPrompt('请输入新地址（如：阳光海岸 5 栋 201）：', (addr) => {
      if (addr) onUpdateAddresses([...addresses, addr]);
    });
  };

  const handleDeleteAddress = (index: number) => {
    showConfirm('确定要删除这个地址吗？', () => {
      onUpdateAddresses(addresses.filter((_, i) => i !== index));
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/profile')}
          className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
        >
          <ChevronRight size={20} className="rotate-180 text-on-surface-variant" />
        </button>
        <h1 className="text-2xl font-bold text-on-surface">服务地址</h1>
      </div>

      <section className="space-y-4 mb-8">
        {addresses.length === 0 ? (
          <Card className="p-8 text-center border border-dashed border-outline-variant">
            <MapIcon size={48} className="mx-auto mb-4 text-on-surface-variant/30" />
            <p className="text-on-surface-variant mb-4">暂无地址档案</p>
            <Button variant="secondary" onClick={handleAddAddress}>
              <PlusCircle size={16} /> 添加第一个地址
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr, i) => (
              <Card key={i} className="p-5 flex items-center justify-between border border-outline-variant/20 hover:border-secondary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                    <MapIcon size={24} className="text-secondary" />
                  </div>
                  <span className="font-bold text-on-surface">{addr}</span>
                </div>
                <button 
                  onClick={() => handleDeleteAddress(i)}
                  className="w-10 h-10 bg-red-50 text-red-500 rounded-full flex items-center justify-center hover:bg-red-100 transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      {addresses.length > 0 && (
        <Button variant="secondary" size="xl" className="w-full" onClick={handleAddAddress}>
          <PlusCircle size={20} /> 新增地址
        </Button>
      )}
    </div>
  );
};
