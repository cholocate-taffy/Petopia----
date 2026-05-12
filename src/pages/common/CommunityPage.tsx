import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { PawPrint as Pets, PlusCircle, FileText, Heart, Video as VideoIcon, MessageCircle, Send, Star, ChevronRight, X, MapPin, BadgeCheck, MessageSquare } from 'lucide-react';
import { cn } from '../../lib/utils';
import { communityApi, messageApi, userApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const STATIC_MARKET_ITEMS = [
  {
    id: 1,
    title: '智能自动猫砂盆',
    description: '极米二代，用了半年，清理干净了。传感器灵敏，猫咪很喜欢，因为换了全屋智能系统忍痛割爱。',
    price: 399,
    originalPrice: 699,
    condition: '九成新',
    conditionColor: 'bg-primary',
    location: '雁塔区',
    distance: '2.5km',
    wants: 128,
    rating: 4.9,
    sellerType: '个人',
    image: 'https://picx.zhimg.com/v2-2fbd84d4f8f6c0a1fe1d58ac8c42cf17_r.jpg?source=2c26e567',
  },
  {
    id: 6,
    title: '出清一筐宠物玩具',
    description: '搬家彻底出清，各种毛绒玩具。不嫌弃的领走，仅限同城自提。',
    price: 0,
    originalPrice: 0,
    condition: '免费赠送',
    conditionColor: 'bg-tertiary',
    location: '碑林区',
    distance: '3.1km',
    wants: 210,
    sellerType: '公益',
    image: 'https://t13.baidu.com/it/u=2788689108,1359016185&fm=224&app=112&f=JPEG?w=462&h=500',
  },
  {
    id: 3,
    title: '实木三层猫爬架',
    description: '定制款，全实木非常稳，猫咪只玩过几次。因为要搬家带不走，低价自提。',
    price: 140,
    originalPrice: 650,
    condition: '八成新',
    conditionColor: 'bg-primary',
    location: '新城区',
    distance: '1.2km',
    wants: 32,
    rating: 5.0,
    sellerType: '个人',
    image: 'https://img0.baidu.com/it/u=4129678495,3057128265&fm=253&app=138&f=JPEG?w=500&h=667',
  },
  {
    id: 4,
    title: '桌面微景观鱼缸',
    description: '全套带过滤、静音泵和造景。买回去直接加水就能养，非常省心。',
    price: 19,
    originalPrice: 50,
    condition: '九五新',
    conditionColor: 'bg-primary',
    location: '雁塔区',
    distance: '4.0km',
    wants: 15,
    rating: 4.8,
    sellerType: '个人',
    image: 'https://img.alicdn.com/i2/2206477355761/TB1w79YvPMZ7e4jSZFOXXX7epXa?_%21%210-item_pic.jpg',
  },
  {
    id: 5,
    title: '临期进口猫粮(三文鱼)',
    description: '保质期到下个月，家里主子突然换口味不吃了，囤货太多清仓处理。顶配美士三文鱼。',
    price: 89,
    originalPrice: 280,
    condition: '全新未开封',
    conditionColor: 'bg-secondary',
    location: '高新区',
    distance: '5.8km',
    wants: 45,
    sellerType: '商家',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDNqYLbgplkWUjf0Bfm8jeSMqfP46hsCv9XeLutPQjqyqvolV6BLpG31jzRKWxK8iF7Y-rUo8Q3H539lG7Skz_qczSe5t42oM0sniomdFp24lXltV5N4wtHWSawx71xi_OUJa4lT4sfZwE-vbGRxUaLU_-IYOB7S5trXmZTkrUhzv69RPrFRtrFxGLL8FkjjmGYDJUWaA1t3OsAf4wfymj7r_nG87cpT76ayWXC8TqiYJNhYv7rNvJGkVmG57GuOb3fMijPFYiiQRc',
  },
  {
    id: 2,
    title: '宠物手推车（极简白）',
    description: '仅推过一次出门，车轮很顺滑，可折叠。白色颜值非常高，拍照出片。',
    price: 350,
    originalPrice: 799,
    condition: '九九新',
    conditionColor: 'bg-primary',
    location: '碑林区',
    distance: '0.5km',
    wants: 89,
    rating: 5.0,
    sellerType: '个人',
    image: 'https://img0.baidu.com/it/u=2663448310,4178570380&fm=253&app=138&f=JPEG?w=800&h=1067',
  },
];

const MarketItemCard = ({ item }: { item: typeof STATIC_MARKET_ITEMS[0] }) => {
  const isFree = item.price === 0;
  const isMerchant = item.sellerType === '商家';
  const isCharity = item.sellerType === '公益';

  return (
    <div className="bg-surface-container-low rounded-xl overflow-hidden group flex flex-col hover:shadow-[0_12px_32px_rgba(164,74,0,0.08)] transition-all active:scale-[0.98]">
      <div className="relative h-64 overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className={`absolute top-4 left-4 ${item.conditionColor} text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full`}>
          {item.condition}
        </span>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-on-surface group-hover:text-primary transition-colors leading-tight">
            {item.title}
          </h3>
          {isMerchant ? (
            <span className="text-secondary text-xs font-bold flex items-center gap-1 shrink-0 ml-2">
              <BadgeCheck size={14} style={{ fill: 'currentColor' }} />
              商家
            </span>
          ) : isCharity ? (
            <span className="text-tertiary text-xs font-bold flex items-center gap-1 shrink-0 ml-2">
              <Heart size={14} fill="currentColor" />
              公益
            </span>
          ) : (
            <span className="text-on-surface-variant text-xs font-bold flex items-center gap-1 shrink-0 ml-2">
              <Star size={14} className="text-primary-container" fill="#f9873e" />
              {item.rating}
            </span>
          )}
        </div>
        <p className="text-on-surface-variant text-sm line-clamp-2 mb-4 leading-relaxed">
          {item.description}
        </p>
        <div className="flex items-center gap-2 mb-4">
          {isFree ? (
            <span className="text-tertiary text-2xl font-black">免费</span>
          ) : (
            <>
              <span className="text-primary text-2xl font-black">¥{item.price}</span>
              <span className="text-outline text-sm line-through">¥{item.originalPrice}</span>
            </>
          )}
        </div>
        <div className="flex items-center justify-between text-[11px] font-bold text-on-surface-variant mt-auto pt-4">
          <span className="flex items-center gap-1">
            <MapPin size={12} />
            {item.distance} · {item.location}
          </span>
          <span>{item.wants} 人想要</span>
        </div>
        <button
          className={`mt-6 w-full py-3 font-bold rounded-xl jelly-cta transition-all flex items-center justify-center gap-2
            ${isFree
              ? 'bg-tertiary text-white'
              : 'bg-surface-container text-primary hover:bg-primary hover:text-white'
            }`}
        >
          <MessageSquare size={18} />
          {isFree ? '立即申领' : '立即私聊'}
        </button>
      </div>
    </div>
  );
};

const MasonryPostCard = ({
  post,
  currentUserId,
  onLike,
  onClick
}: {
  post: any;
  currentUserId: string;
  onLike: () => void;
  onClick: () => void;
}) => {
  const isLiked = post.likedBy?.includes(currentUserId);
  const hasImage = post.images && post.images.length > 0;
  const imageCount = post.images?.length || 0;

  return (
    <div
      onClick={onClick}
      className="bg-surface-container-low rounded-xl overflow-hidden mb-3 cursor-pointer break-inside-avoid border-2 border-transparent hover:border-outline transition-all active:scale-[0.98]"
    >
      {hasImage && (
        <div className="relative bg-surface-container-highest">
          <img
            src={post.images[0]}
            className="w-full object-cover"
            style={{ maxHeight: imageCount > 1 ? '280px' : '320px' }}
            alt=""
          />
          {isLiked && (
            <div className="absolute top-2 right-2">
              <Heart size={20} className="text-primary" fill="currentColor" />
            </div>
          )}
          {imageCount > 1 && (
            <div className="absolute top-2 left-2 bg-[#383835]/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm">
              <span>{imageCount}</span>
              <VideoIcon size={12} />
            </div>
          )}
        </div>
      )}
      {post.type && post.type !== 'normal' && (
        <div className="px-3 pt-2">
          <span className="inline-block px-3 py-1 bg-surface-container text-primary text-xs font-bold rounded-full">
            #{post.type}
          </span>
        </div>
      )}
      <div className="p-4">
        {post.content && (
          <p className="text-sm text-on-surface line-clamp-2 mb-3 leading-relaxed">{post.content}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={post.author?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
              className="w-6 h-6 rounded-lg object-cover bg-surface-container-highest"
              alt=""
            />
            <span className="text-xs text-on-surface-variant truncate max-w-[80px]">{post.author?.name || '匿名'}</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onLike(); }}
            className={cn(
              "flex items-center gap-1 text-xs transition-colors",
              isLiked ? "text-primary" : "text-on-surface-variant hover:text-primary"
            )}
          >
            <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
            <span>{post.likes || 0}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const PostDetailView = ({
  post,
  currentUserId,
  onClose,
  onLike,
  onAddComment,
  onDeleteComment,
  onDelete,
  onFavorite,
  isFavorited,
  onFollow,
  isFollowing,
  onMessage,
  comments,
  loadingComments
}: {
  post: any;
  currentUserId: string;
  onClose: () => void;
  onLike: () => void;
  onAddComment: (content: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onDelete: () => void;
  onFavorite: () => void;
  isFavorited: boolean;
  onFollow: () => void;
  isFollowing: boolean;
  onMessage: () => void;
  comments: any[];
  loadingComments: boolean;
}) => {
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [showAuthorPopup, setShowAuthorPopup] = useState(false);
  const isLiked = post.likedBy?.includes(currentUserId);
  const isOwner = post.authorId === currentUserId;

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await onAddComment(newComment.trim());
      setNewComment('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background z-[200] flex flex-col"
    >
      <div className="flex items-center justify-between px-4 py-4 bg-surface-container-low/95 backdrop-blur-md sticky top-0 z-10">
        <button onClick={onClose} className="p-2 -ml-2 hover:bg-surface-container rounded-full transition-colors">
          <ChevronRight size={24} className="rotate-180 text-on-surface" />
        </button>
        <div className="flex items-center gap-2">
          {isOwner && (
            <button
              onClick={onDelete}
              className="text-xs px-4 py-2 bg-surface-container text-error rounded-full hover:bg-surface-container-high transition-colors font-bold"
            >
              删除
            </button>
          )}
        </div>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        {post.images && post.images.length > 0 && (
          <div className="relative bg-surface-container-highest">
            <img
              src={post.images[imageIndex]}
              className="w-full max-h-[50vh] object-contain"
              alt=""
            />
            {post.images.length > 1 && (
              <>
                <button
                  onClick={() => setImageIndex(i => Math.max(0, i - 1))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#383835]/60 text-white rounded-full flex items-center justify-center hover:bg-[#383835]/80 backdrop-blur-sm transition-colors"
                  style={{ display: imageIndex > 0 ? 'flex' : 'none' }}
                >
                  <ChevronRight size={20} className="rotate-180" />
                </button>
                <button
                  onClick={() => setImageIndex(i => Math.min(post.images.length - 1, i + 1))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#383835]/60 text-white rounded-full flex items-center justify-center hover:bg-[#383835]/80 backdrop-blur-sm transition-colors"
                  style={{ display: imageIndex < post.images.length - 1 ? 'flex' : 'none' }}
                >
                  <ChevronRight size={20} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                  {post.images.map((_: any, i: number) => (
                    <div
                      key={i}
                      className={cn("w-2 h-2 rounded-full transition-colors", i === imageIndex ? "bg-primary" : "bg-white/50")}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {post.videos && post.videos.length > 0 && (
          <div className="bg-[#0e0e0c]">
            <video
              src={post.videos[0]}
              controls
              className="w-full max-h-[50vh] object-contain"
            />
          </div>
        )}

        <div className="flex items-center gap-4 px-6 py-5">
          <img
            src={post.author?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
            className="w-14 h-14 rounded-xl object-cover bg-surface-container-highest cursor-pointer hover:opacity-80 transition-opacity"
            alt=""
            onClick={() => setShowAuthorPopup(true)}
          />
          <div className="flex-1">
            <h3 className="font-bold text-base text-on-surface">{post.author?.name || '匿名用户'}</h3>
            <p className="text-xs text-on-surface-variant">
              {post.createdAt && new Date(post.createdAt).toLocaleString('zh-CN')}
            </p>
          </div>
          {!isOwner && (
            <button
              onClick={onFollow}
              className={cn(
                "px-5 py-2 text-sm font-bold rounded-full transition-all",
                isFollowing
                  ? "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                  : "bg-gradient-to-r from-primary to-primary-container text-white jelly-cta"
              )}
            >
              {isFollowing ? '已关注' : '+ 关注'}
            </button>
          )}
        </div>

        {showAuthorPopup && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[300] flex items-center justify-center" onClick={() => setShowAuthorPopup(false)}>
            <div className="bg-surface-container-low rounded-2xl p-8 w-80 flex flex-col items-center shadow-2xl" onClick={e => e.stopPropagation()}>
              <img
                src={post.author?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                className="w-20 h-20 rounded-xl object-cover bg-surface-container-highest mb-4"
                alt=""
              />
              <h3 className="font-bold text-lg text-on-surface mb-6">{post.author?.name || '匿名用户'}</h3>
              <div className="flex gap-3 w-full">
                {!isOwner && (
                  <button
                    onClick={() => { onFollow(); setShowAuthorPopup(false); }}
                    className={cn(
                      "flex-1 py-3 text-sm font-bold rounded-xl transition-all",
                      isFollowing
                        ? "bg-surface-container text-on-surface-variant"
                        : "bg-gradient-to-r from-primary to-primary-container text-white jelly-cta"
                    )}
                  >
                    {isFollowing ? '已关注' : '+ 关注'}
                  </button>
                )}
                <button
                  onClick={() => { onMessage(); setShowAuthorPopup(false); }}
                  className="flex-1 py-3 text-sm font-bold rounded-xl bg-secondary text-white hover:bg-secondary-dim transition-colors"
                >
                  发私信
                </button>
              </div>
              <button
                onClick={() => setShowAuthorPopup(false)}
                className="mt-5 text-sm text-on-surface-variant hover:text-on-surface transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        )}

        <div className="px-6 pb-5">
          {post.type && post.type !== 'normal' && (
            <span className="inline-block px-4 py-1.5 bg-surface-container text-primary text-xs font-bold rounded-full mb-4">
              #{post.type}
            </span>
          )}
          <p className="text-base leading-relaxed text-on-surface whitespace-pre-wrap">{post.content}</p>
        </div>

        <div className="flex items-center justify-around py-5 mx-6 bg-surface-container-low rounded-xl">
          <button
            onClick={onLike}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-full transition-all",
              isLiked ? "text-primary bg-primary-light" : "text-on-surface-variant hover:bg-surface-container"
            )}
          >
            <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
            <span className="font-medium">{post.likes || 0}</span>
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <MessageCircle size={22} />
            <span className="font-medium">{comments.length}</span>
          </button>
          <button
            onClick={onFavorite}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-full transition-all",
              isFavorited ? "text-tertiary bg-tertiary-container/20" : "text-on-surface-variant hover:bg-surface-container"
            )}
          >
            <Star size={22} fill={isFavorited ? "currentColor" : "none"} />
            <span className="font-medium">收藏</span>
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <Send size={22} />
            <span className="font-medium">分享</span>
          </button>
        </div>

        <div className="px-6 py-5">
          <h4 className="font-bold text-base text-on-surface mb-5">评论 ({comments.length})</h4>
          {loadingComments ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-2 border-surface-container-high border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-10 text-on-surface-variant">
              <MessageCircle size={40} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm">还没有评论，快来抢沙发吧~</p>
            </div>
          ) : (
            <div className="space-y-5">
              {comments.map(comment => (
                <div key={comment.id} className="flex gap-4">
                  <img
                    src={comment.authorAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                    className="w-10 h-10 rounded-xl object-cover bg-surface-container-highest shrink-0"
                    alt=""
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-on-surface">{comment.authorName || '匿名'}</span>
                      {comment.authorId === currentUserId && (
                        <button
                          onClick={() => onDeleteComment(comment.id)}
                          className="text-xs text-on-surface-variant hover:text-error transition-colors"
                        >
                          删除
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-on-surface mt-1.5 leading-relaxed">{comment.content}</p>
                    <span className="text-xs text-on-surface-variant mt-2 block">
                      {new Date(comment.createdAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-surface-container-low/95 backdrop-blur-md px-5 py-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="写评论..."
            className="flex-1 h-12 px-5 bg-surface-container rounded-full text-sm outline-none text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary/20 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
          />
          <button
            onClick={handleSubmitComment}
            disabled={submitting || !newComment.trim()}
            className={cn(
              "px-6 py-3 rounded-full font-bold text-sm transition-all jelly-cta",
              newComment.trim() ? "bg-gradient-to-r from-primary to-primary-container text-white shadow-lg shadow-primary/20" : "bg-surface-container-high text-on-surface-variant"
            )}
          >
            发送
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const XiaohongshuCreatePostModal = ({
  isOpen,
  onClose,
  onPost,
  onSaveDraft,
  draft
}: {
  isOpen: boolean;
  onClose: () => void;
  onPost: (data: { content: string; images: string[]; videos: string[]; tags: string[]; type: string }) => Promise<void>;
  onSaveDraft?: (data: { content: string; images: string[]; videos: string[]; tags: string[]; type: string }) => void;
  draft?: { content: string; images: string[]; videos: string[]; tags: string[]; type: string };
}) => {
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState('萌宠秀秀');
  const [loading, setLoading] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);

  const types = ['萌宠秀秀', '遛狗搭子', '宠物交友', '经验分享', '求助问答'];

  useEffect(() => {
    if (isOpen && draft) {
      setContent(draft.content || '');
      setImages(draft.images || []);
      setVideos(draft.videos || []);
      setSelectedType(draft.type || '萌宠秀秀');
    } else if (isOpen) {
      setContent('');
      setImages([]);
      setVideos([]);
      setSelectedType('萌宠秀秀');
    }
  }, [isOpen, draft]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 9 - images.length;
    const filesToUpload = Array.from(files).slice(0, remainingSlots);

    for (const file of filesToUpload) {
      setUploadingCount(prev => prev + 1);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const result = await communityApi.uploadFile(base64, file.name);
          if (result.url) {
            setImages(prev => [...prev, result.url]);
          }
        } catch (err) {
          console.error('Upload failed:', err);
        }
        setUploadingCount(prev => Math.max(0, prev - 1));
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || videos.length >= 1) return;

    setUploadingCount(1);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        const result = await communityApi.uploadFile(base64, file.name);
        if (result.url) {
          setVideos(prev => [...prev, result.url]);
        }
      } catch (err) {
        console.error('Upload failed:', err);
      }
      setUploadingCount(0);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handlePost = async () => {
    if (!content.trim() && images.length === 0 && videos.length === 0) return;
    setLoading(true);
    try {
      await onPost({ content: content.trim(), images, videos, tags: [], type: selectedType });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (onSaveDraft) {
      onSaveDraft({ content, images, videos, tags: [], type: selectedType });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[150] flex flex-col"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-surface-container-low rounded-t-3xl mt-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <button onClick={onClose} className="text-on-surface-variant font-medium hover:text-on-surface transition-colors">取消</button>
          <h3 className="font-bold text-base text-on-surface">发布笔记</h3>
          <button
            onClick={handlePost}
            disabled={loading || (!content.trim() && images.length === 0 && videos.length === 0)}
            className={cn(
              "px-5 py-2 rounded-full font-bold text-sm transition-all jelly-cta",
              loading || (!content.trim() && images.length === 0 && videos.length === 0)
                ? "bg-surface-container-high text-on-surface-variant"
                : "bg-gradient-to-r from-primary to-primary-container text-white shadow-lg shadow-primary/20"
            )}
          >
            {loading ? '发布中...' : '发布'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
            {types.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                  selectedType === type
                    ? "bg-primary text-white"
                    : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                )}
              >
                #{type}
              </button>
            ))}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[120px] text-base resize-none outline-none placeholder:text-on-surface-variant text-on-surface"
            placeholder="分享你的宠物生活..."
            autoFocus
          />

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mb-5">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-surface-container-highest">
                  <img src={img} className="w-full h-full object-cover" alt="" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-[#383835]/60 text-white rounded-full text-xs flex items-center justify-center hover:bg-[#383835]/80 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {images.length < 9 && videos.length === 0 && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-outline flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary-light/30 transition-all">
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                  <span className="text-2xl text-on-surface-variant">+</span>
                </label>
              )}
            </div>
          )}

          {videos.length > 0 && (
            <div className="mb-5">
              {videos.map((vid, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden bg-surface-container-highest">
                  <video src={vid} className="w-full h-48 object-cover" />
                  <button
                    onClick={() => removeVideo(i)}
                    className="absolute top-2 right-2 w-7 h-7 bg-[#383835]/60 text-white rounded-full text-sm flex items-center justify-center hover:bg-[#383835]/80 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length === 0 && videos.length === 0 && (
            <div className="flex gap-3">
              <label className="flex-1 h-20 rounded-xl border-2 border-dashed border-outline flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary-light/30 transition-all">
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                <VideoIcon size={24} className="text-on-surface-variant mb-1" />
                <span className="text-xs text-on-surface-variant">图片/视频</span>
              </label>
            </div>
          )}

          {uploadingCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-on-surface-variant mt-3">
              <div className="w-5 h-5 border-2 border-surface-container-high border-t-primary rounded-full animate-spin"></div>
              上传中...
            </div>
          )}
        </div>

        <div className="px-5 py-4 flex items-center justify-between bg-surface-container-low">
          <div className="flex gap-5">
            <label className="flex flex-col items-center gap-1 cursor-pointer">
              <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={images.length >= 9} />
              <VideoIcon size={24} className={cn("transition-colors", images.length < 9 ? "text-on-surface-variant" : "text-outline")} />
            </label>
            <label className="flex flex-col items-center gap-1 cursor-pointer">
              <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" disabled={videos.length >= 1} />
              <VideoIcon size={24} className={cn("transition-colors", videos.length < 1 ? "text-on-surface-variant" : "text-outline")} />
            </label>
            {onSaveDraft && (
              <button onClick={handleSaveDraft} className="flex flex-col items-center gap-1">
                <FileText size={24} className="text-on-surface-variant" />
              </button>
            )}
          </div>
          <span className="text-xs text-on-surface-variant">{images.length}/9</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

interface CommunityPageProps {
  showAlert: (msg: string) => void;
}

export function CommunityPage({ showAlert }: CommunityPageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'social' | 'market'>('social');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [postComments, setPostComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [draft, setDraft] = useState<any>(null);
  const [draftCount, setDraftCount] = useState(0);
  const [userFavorites, setUserFavorites] = useState<string[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState('推荐');

  const tagList = ['推荐', '萌宠秀秀', '遛狗搭子', '宠物交友', '经验分享', '求助问答'];

  useEffect(() => {
    loadPosts();
    loadDraftCount();
    loadUserFavorites();
  }, []);

  useEffect(() => {
    if (activeTab === 'social') {
      loadPosts();
    }
  }, [selectedTag]);

  useEffect(() => {
    if (user?.id) {
      userApi.getFollowing(user.id).then(data => {
        const ids = data.map((u: any) => u.id);
        setFollowingIds(ids);
      }).catch(err => console.error('Failed to load following:', err));
    }
  }, [user?.id]);

  const loadDraftCount = () => {
    try {
      const drafts = JSON.parse(localStorage.getItem('petopia_drafts') || '[]');
      setDraftCount(drafts.length);
    } catch {
      setDraftCount(0);
    }
  };

  const loadUserFavorites = async () => {
    try {
      const data = await communityApi.getFavorites();
      const favoriteIds = data.map((p: any) => p.id);
      setUserFavorites(favoriteIds);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    }
  };

  const loadPosts = async () => {
    setLoading(true);
    try {
      const type = selectedTag === '推荐' ? undefined : selectedTag;
      const data = await communityApi.getPosts(type);
      setPosts(data.filter((p: any) => !p.deleted));
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (data: { content: string; images: string[]; videos: string[]; tags: string[]; type: string }) => {
    try {
      await communityApi.createPost(data);
      await loadPosts();
      clearDraft();
      showAlert('发布成功！');
    } catch (err) {
      showAlert('发布失败，请重试');
    }
  };

  const handleSaveDraft = (data: { content: string; images: string[]; videos: string[]; tags: string[]; type: string }) => {
    try {
      const drafts = JSON.parse(localStorage.getItem('petopia_drafts') || '[]');
      drafts.push({ ...data, savedAt: new Date().toISOString() });
      localStorage.setItem('petopia_drafts', JSON.stringify(drafts));
      loadDraftCount();
      showAlert('已存为草稿');
    } catch {
      showAlert('保存草稿失败');
    }
  };

  const clearDraft = () => {
    try {
      const drafts = JSON.parse(localStorage.getItem('petopia_drafts') || '[]');
      if (drafts.length > 0) {
        drafts.shift();
        localStorage.setItem('petopia_drafts', JSON.stringify(drafts));
        loadDraftCount();
      }
    } catch {}
  };

  const handleLike = async (postId: string) => {
    try {
      await communityApi.likePost(postId);
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          const likedBy = p.likedBy || [];
          const userId = user?.id || '';
          const isLiked = likedBy.includes(userId);
          return {
            ...p,
            likes: isLiked ? Math.max(0, (p.likes || 1) - 1) : (p.likes || 0) + 1,
            likedBy: isLiked ? likedBy.filter((id: string) => id !== userId) : [...likedBy, userId]
          };
        }
        return p;
      }));
      if (selectedPost?.id === postId) {
        const post = posts.find(p => p.id === postId);
        if (post) {
          const likedBy = post.likedBy || [];
          const userId = user?.id || '';
          const isLiked = likedBy.includes(userId);
          setSelectedPost({
            ...post,
            likes: isLiked ? Math.max(0, (post.likes || 1) - 1) : (post.likes || 0) + 1,
            likedBy: isLiked ? likedBy.filter((id: string) => id !== userId) : [...likedBy, userId]
          });
        }
      }
    } catch (err) {
      showAlert('操作失败，请重试');
    }
  };

  const handleOpenPostDetail = async (post: any) => {
    setSelectedPost(post);
    setLoadingComments(true);
    try {
      const comments = await communityApi.getComments(post.id);
      setPostComments(comments);
    } catch (err) {
      showAlert('加载评论失败');
    } finally {
      setLoadingComments(false);
    }
  };

  const handleClosePostDetail = () => {
    setSelectedPost(null);
    setPostComments([]);
  };

  const handleFollow = async (authorId: string) => {
    try {
      if (followingIds.includes(authorId)) {
        await userApi.unfollow(authorId);
        setFollowingIds(prev => prev.filter(id => id !== authorId));
      } else {
        await userApi.follow(authorId);
        setFollowingIds(prev => [...prev, authorId]);
      }
    } catch (err) {
      showAlert('操作失败，请重试');
    }
  };

  const handleMessage = async () => {
    if (!selectedPost?.authorId) return;
    try {
      const { conversationId } = await messageApi.getOrCreateConversation(selectedPost.authorId);
      setSelectedPost(null);
      setPostComments([]);
      navigate(`/owner/messages?conv=${conversationId}`);
    } catch (err) {
      showAlert('创建对话失败');
    }
  };

  const handleAddComment = async (content: string) => {
    if (!selectedPost) return;
    try {
      await communityApi.addComment(selectedPost.id, content);
      const comments = await communityApi.getComments(selectedPost.id);
      setPostComments(comments);
      setPosts(prev => prev.map(p => {
        if (p.id === selectedPost.id) {
          return { ...p, comments: comments };
        }
        return p;
      }));
      setSelectedPost(prev => prev ? { ...prev, comments: comments } : null);
    } catch (err) {
      showAlert('评论失败');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!selectedPost) return;
    try {
      await communityApi.deleteComment(selectedPost.id, commentId);
      const comments = await communityApi.getComments(selectedPost.id);
      setPostComments(comments);
      setPosts(prev => prev.map(p => {
        if (p.id === selectedPost.id) {
          return { ...p, comments: comments };
        }
        return p;
      }));
      setSelectedPost(prev => prev ? { ...prev, comments: comments } : null);
    } catch (err) {
      showAlert('删除失败');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await communityApi.deletePost(postId);
      setPosts(prev => prev.filter(p => p.id !== postId));
      handleClosePostDetail();
      showAlert('删除成功');
    } catch (err) {
      showAlert('删除失败');
    }
  };

  const handleFavorite = async (postId: string) => {
    try {
      const result = await communityApi.favoritePost(postId);
      setUserFavorites(result.favorites);
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, likedBy: result.favorites };
        }
        return p;
      }));
      if (selectedPost?.id === postId) {
        setSelectedPost(prev => prev ? { ...prev, likedBy: result.favorites } : null);
      }
    } catch (err) {
      showAlert('操作失败，请重试');
    }
  };

  const handleOpenDraft = () => {
    try {
      const drafts = JSON.parse(localStorage.getItem('petopia_drafts') || '[]');
      if (drafts.length > 0) {
        setDraft(drafts[0]);
        setIsCreateModalOpen(true);
      } else {
        setDraft(null);
        setIsCreateModalOpen(true);
      }
    } catch {
      setDraft(null);
      setIsCreateModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 bg-surface-container-low/95 backdrop-blur-md z-30">
        <div className="max-w-5xl mx-auto flex">
          <button
            onClick={() => setActiveTab('social')}
            className={cn(
              "flex-1 py-4 text-base font-bold text-center transition-colors relative",
              activeTab === 'social' ? "text-primary" : "text-on-surface-variant"
            )}
          >
            宠友圈
            {activeTab === 'social' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('market')}
            className={cn(
              "flex-1 py-4 text-base font-bold text-center transition-colors relative",
              activeTab === 'market' ? "text-primary" : "text-on-surface-variant"
            )}
          >
            闲置市集
            {activeTab === 'market' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-full"></div>
            )}
          </button>
        </div>

        {activeTab === 'social' && (
          <div className="max-w-5xl mx-auto px-5 py-3 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
            {tagList.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all shrink-0",
                  selectedTag === tag
                    ? "bg-primary text-white"
                    : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'social' ? (
        loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-2 border-surface-container-high border-t-primary rounded-full animate-spin"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-5">
              <Pets size={44} className="text-outline" />
            </div>
            <p className="text-on-surface-variant mb-5">还没有帖子，快来发布第一篇吧</p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-8 py-3 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-full hover:brightness-110 transition-all jelly-cta shadow-lg shadow-primary/20"
            >
              发布笔记
            </button>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto px-3 py-5">
            <div className="columns-2 md:columns-3 gap-3">
              {posts.map(post => (
                <MasonryPostCard
                  key={post.id}
                  post={post}
                  currentUserId={user?.id || ''}
                  onLike={() => handleLike(post.id)}
                  onClick={() => handleOpenPostDetail(post)}
                />
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="max-w-5xl mx-auto px-4 pt-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {STATIC_MARKET_ITEMS.map(item => (
              <MarketItemCard key={item.id} item={item} />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <button className="px-12 py-4 bg-surface-container hover:bg-surface-container-high text-on-surface font-bold rounded-full transition-all flex items-center gap-2 jelly-cta">
              查看更多精彩闲置
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      <div className="fixed bottom-28 right-5 md:bottom-12 md:right-12 z-40 flex flex-col gap-3">
        {draftCount > 0 && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={handleOpenDraft}
            className="w-12 h-12 bg-surface-container-low shadow-lg shadow-primary/10 rounded-full flex items-center justify-center relative hover:bg-surface-container transition-colors"
          >
            <FileText size={22} className="text-on-surface-variant" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
              {draftCount}
            </span>
          </motion.button>
        )}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { setDraft(null); setIsCreateModalOpen(true); }}
          className="w-14 h-14 btn-gradient text-white rounded-full shadow-lg shadow-primary/30 flex items-center justify-center"
        >
          <PlusCircle size={28} />
        </motion.button>
      </div>

      <XiaohongshuCreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => { setIsCreateModalOpen(false); setDraft(null); }}
        onPost={handleCreatePost}
        onSaveDraft={handleSaveDraft}
        draft={draft}
      />

      <AnimatePresence>
        {selectedPost && (
          <PostDetailView
            post={selectedPost}
            currentUserId={user?.id || ''}
            onClose={handleClosePostDetail}
            onLike={() => handleLike(selectedPost.id)}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onDelete={() => handleDeletePost(selectedPost.id)}
            onFavorite={() => handleFavorite(selectedPost.id)}
            isFavorited={userFavorites.includes(selectedPost.id)}
            onFollow={() => handleFollow(selectedPost.authorId)}
            isFollowing={followingIds.includes(selectedPost.authorId)}
            onMessage={handleMessage}
            comments={postComments}
            loadingComments={loadingComments}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
