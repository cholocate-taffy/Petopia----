import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, MessageCircle, Send, Video as VideoIcon, FileText } from 'lucide-react';
import { cn } from '../../lib/utils';
import { messageApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui';

export function MessagesPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const convId = params.get('conv');
    if (convId && conversations.length > 0) {
      const conv = conversations.find(c => c.id === convId);
      if (conv) {
        setSelectedConv(conv);
      }
    }
  }, [location.search, conversations]);

  useEffect(() => {
    if (selectedConv) {
      loadMessages(selectedConv.id);
    }
  }, [selectedConv]);

  const loadConversations = async () => {
    try {
      const data = await messageApi.getConversations();
      setConversations(data);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (convId: string) => {
    try {
      const data = await messageApi.getMessages(convId);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConv || !selectedConv.otherUser) return;
    setSending(true);
    try {
      await messageApi.send(selectedConv.otherUser.id, newMessage.trim());
      setNewMessage('');
      loadMessages(selectedConv.id);
      loadConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const getConvTypeLabel = (conv: any) => {
    if (conv.type === 'caregiver_order') return '宠托师';
    if (conv.type === 'post_private') return '私信';
    return '';
  };

  const getConvTypeColor = (conv: any) => {
    if (conv.type === 'caregiver_order') return 'bg-secondary/10 text-secondary';
    if (conv.type === 'post_private') return 'bg-blue-500/10 text-blue-500';
    return '';
  };

  return (
    <div className="max-w-5xl mx-auto flex h-[80vh] bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm border border-outline-variant/20">
      <div className="w-1/3 border-r border-outline-variant/20 flex flex-col">
        <div className="p-4 border-b border-outline-variant/20 bg-surface-container-low">
          <h2 className="text-xl font-bold">消息中心</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-red-500 rounded-full"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 text-center text-on-surface-variant text-sm">暂无消息</div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.id}
                className={cn(
                  "p-4 border-b border-outline-variant/10 flex items-center gap-3 cursor-pointer transition-colors",
                  selectedConv?.id === conv.id ? "bg-secondary/5" : "hover:bg-gray-50"
                )}
                onClick={() => setSelectedConv(conv)}
              >
                {conv.otherUser ? (
                  <>
                    <img src={conv.otherUser.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"} className="w-12 h-12 rounded-full bg-surface-container" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold text-sm truncate">{conv.otherUser.name}</h4>
                        <span className="text-[10px] text-on-surface-variant">
                          {conv.updatedAt && new Date(conv.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-on-surface-variant truncate flex-1">{conv.lastMessage || '暂无消息'}</p>
                        <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0", getConvTypeColor(conv))}>
                          {getConvTypeLabel(conv)}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-secondary">
                      <Bell size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm">系统通知</h4>
                      <p className="text-xs text-on-surface-variant truncate">{conv.lastMessage || '暂无消息'}</p>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="w-2/3 flex flex-col bg-surface">
        {selectedConv ? (
          <>
            <div className="p-4 border-b border-outline-variant/20 bg-surface-container-lowest flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h3 className="font-bold">{selectedConv.otherUser?.name || '系统通知'}</h3>
                {selectedConv.type === 'caregiver_order' && selectedConv.otherUser?.certified && (
                  <span className="text-xs font-bold text-secondary bg-secondary/10 px-2 py-1 rounded">身份已核实</span>
                )}
              </div>
              {selectedConv.type && (
                <span className={cn("text-xs px-2 py-1 rounded font-bold", getConvTypeColor(selectedConv))}>
                  {getConvTypeLabel(selectedConv)}
                </span>
              )}
            </div>

            <div className="flex-1 p-6 flex flex-col gap-2 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-center text-on-surface-variant text-sm py-8">暂无消息，开始聊天吧</div>
              ) : (
                (() => {
                  const groupedMessages: { msg: any; showTime: boolean }[] = [];
                  let lastTime: number | null = null;

                  messages.forEach(msg => {
                    const msgTime = new Date(msg.createdAt).getTime();
                    const showTime = !lastTime || msgTime - lastTime > 5 * 60 * 1000;
                    groupedMessages.push({ msg, showTime });
                    if (showTime) lastTime = msgTime;
                  });

                  return groupedMessages.map(({ msg, showTime }, idx) => {
                    const isSent = msg.senderId === user?.id;
                    const senderAvatar = isSent
                      ? user?.avatar
                      : selectedConv.otherUser?.avatar;
                    const senderName = isSent
                      ? user?.name
                      : selectedConv.otherUser?.name;

                    return (
                      <div key={msg.id}>
                        {showTime && (
                          <div className="flex justify-center my-4">
                            <span className="text-[10px] text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">
                              {new Date(msg.createdAt).toLocaleTimeString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )}
                        <div className={cn("flex items-end gap-2", isSent ? "flex-row-reverse" : "flex-row")}>
                          <img
                            src={senderAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${senderName}`}
                            className="w-8 h-8 rounded-full shrink-0"
                            alt={senderName}
                          />
                          <div
                            className={cn(
                              "max-w-xs text-sm",
                              isSent
                                ? "bg-secondary text-white px-3 py-2 rounded-2xl rounded-tr-sm"
                                : "bg-surface-container-low border border-outline-variant/20 px-3 py-2 rounded-2xl rounded-tl-sm"
                            )}
                          >
                            <p>{msg.content}</p>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()
              )}
            </div>

            <div className="p-4 bg-surface-container-lowest border-t border-outline-variant/20">
              {selectedConv.type === 'caregiver_order' && (
                <div className="flex gap-2 mb-3">
                  <button className="flex items-center gap-1 text-[10px] font-bold text-secondary bg-secondary/10 px-3 py-1.5 rounded-full hover:bg-secondary/20 transition-colors">
                    <VideoIcon size={14} /> 3分钟视频核验
                  </button>
                  <button className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors">
                    <FileText size={14} /> 发送交接指南
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="输入消息..."
                  className="flex-1 bg-surface-container-low border-none rounded-full px-4 py-2 text-sm outline-none"
                />
                <Button
                  size="sm"
                  className="w-10 h-10 rounded-full p-0 flex items-center justify-center"
                  onClick={handleSend}
                  disabled={sending || !newMessage.trim()}
                >
                  <Send size={16} className="-ml-0.5" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-on-surface-variant">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto mb-2 opacity-50" />
              <p>选择对话开始聊天</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
