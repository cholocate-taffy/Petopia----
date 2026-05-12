import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Send } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ConsultationPageProps {
  onBack: () => void;
}

export function ConsultationPage({ onBack }: ConsultationPageProps) {
  const [messages, setMessages] = useState<{ id: number; text: string; isUser: boolean; time: string }[]>([
    { id: 1, text: '您好！这里是Petopia在线问诊中心，请问有什么可以帮您？', isUser: false, time: '刚刚' },
    { id: 2, text: '我家的猫咪最近食欲不太好，是怎么回事？', isUser: true, time: '刚刚' },
    { id: 3, text: '您好！猫咪食欲下降可能由多种原因引起，比如：\n\n1. 天气变化或环境影响\n2. 消化系统问题\n3. 口腔或牙齿不适\n4. 轻度应激反应\n\n请问猫咪还有其他症状吗？比如呕吐、腹泻或精神萎靡？', isUser: false, time: '刚刚' },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const doctorInfo = {
    name: '张医生',
    title: '宠物内科专家',
    hospital: 'Petopia合作宠物医院',
    avatar: 'https://pic2.zhimg.com/v2-17babe71ec57e67ba74b505ccd2b0f01_r.jpg',
  };

  const quickReplies = [
    '它还吐了',
    '精神还好',
    '最近换了猫粮',
    '需要去检查吗',
  ];

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), text, isUser: true, time: '刚刚' };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const autoReplies = [
        '感谢您的描述。根据您说的情况，建议先观察1-2天。如果症状持续或加重，请及时带猫咪去宠物医院做进一步检查。',
        '您好，根据您描述的情况，这可能是轻微的消化不良。建议近期给它喂一些易消化的食物，并保证饮水充足。',
        '从您的描述来看，情况可能不是很严重。但为了保险起见，建议近期留意猫咪的状态，如有异常请及时就医。',
        '根据您提供的信息，猫咪可能是因为换粮导致的肠胃敏感。建议新旧粮混合过渡，逐步增加新粮比例。',
      ];
      const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      setMessages(prev => [...prev, { id: Date.now() + 1, text: reply, isUser: false, time: '刚刚' }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      <div className="flex items-center gap-4 pb-4 border-b border-surface-container-low">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center transition-colors">
          <ArrowLeft size={20} className="text-on-surface" />
        </button>
        <div className="flex items-center gap-3">
          <img src={doctorInfo.avatar} className="w-12 h-12 rounded-full bg-surface-container" alt={doctorInfo.name} />
          <div>
            <h3 className="font-bold text-on-surface">{doctorInfo.name}</h3>
            <p className="text-xs text-on-surface-variant">{doctorInfo.title} · {doctorInfo.hospital}</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-emerald-500 bg-emerald-50 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold">在线</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={cn('flex', msg.isUser ? 'justify-end' : 'justify-start')}>
            <div className={cn('flex gap-3 max-w-[80%]', msg.isUser ? 'flex-row-reverse' : 'flex-row')}>
              {!msg.isUser && <img src={doctorInfo.avatar} className="w-8 h-8 rounded-full bg-surface-container flex-shrink-0" alt="" />}
              <div className={cn('rounded-2xl px-4 py-3', msg.isUser ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface')}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                <p className={cn('text-[10px] mt-1', msg.isUser ? 'text-white/60' : 'text-on-surface-variant')}>{msg.time}</p>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3">
            <img src={doctorInfo.avatar} className="w-8 h-8 rounded-full bg-surface-container flex-shrink-0" alt="" />
            <div className="bg-surface-container-high rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
        {quickReplies.map((reply, i) => (
          <button key={i} onClick={() => sendMessage(reply)} className="flex-shrink-0 px-4 py-2 bg-surface-container-low text-on-surface-variant text-sm rounded-full hover:bg-surface-container-high transition-colors">
            {reply}
          </button>
        ))}
      </div>

      <div className="flex gap-3 pt-4 border-t border-surface-container-low">
        <input
          type="text"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage(inputText)}
          placeholder="输入您的问题..."
          className="flex-1 bg-surface-container-low rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button onClick={() => sendMessage(inputText)} className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white hover:bg-primary-dim transition-colors">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
