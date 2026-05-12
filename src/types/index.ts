export interface User {
  id: string;
  phone: string;
  passwordHash: string;
  name: string;
  avatar: string;
  role: 'owner' | 'caregiver' | 'both' | 'admin';
  creditScore: number;
  points: number;
  walletBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  type: '喵星人' | '汪星人' | '其他';
  breed: string;
  gender: string;
  avatar: string;
  vaccineCert: string;
  medical: string;
  personality: string;
  age: string;
  createdAt: string;
  updatedAt: string;
}

export interface Caregiver {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  idCard: string;
  idCardHandheld: string;
  backgroundCheck: boolean;
  backgroundCheckDoc: string;
  vaccineCert: string;
  certified: boolean;
  certifiedAt: string | null;
  rating: number;
  totalOrders: number;
  bio: string;
  distance: string;
  createdAt: string;
  updatedAt: string;
}

export type ServiceType = 'feed' | 'walk' | 'foster';
export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type SOPStage = 
  | 'pending'
  | 'confirmed'
  | 'arriving'
  | 'pet_verified'
  | 'service_started'
  | 'service_completed'
  | 'feedback_sent';

export interface Order {
  id: string;
  ownerId: string;
  caregiverId: string | null;
  petIds: string[];
  petNames: string[];
  serviceType: ServiceType;
  serviceConfig: Record<string, { service: 'feed' | 'walk'; size: 'small' | 'medium' | 'large' }>;
  address: string;
  scheduledTime: string;
  specialNeedType: 'none' | 'medical' | 'other';
  otherNeedDesc: string;
  customTip: number;
  camPrice: number;
  status: OrderStatus;
  sopStage: SOPStage;
  price: number;
  holidaySurcharge: number;
  totalPrice: number;
  isHoliday: boolean;
  riskExceed: boolean;
  videoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Review {
  id: string;
  orderId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'video_verification' | 'guide';
  createdAt: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageAt: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  images: string[];
  type: 'normal' | 'walk_partner' | 'adoption';
  likes: number;
  comments: number;
  createdAt: string;
}

export interface MarketItem {
  id: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  price: number;
  priceType: 'cash' | 'points' | 'exchange';
  tag: 'sale' | 'exchange' | 'free';
  image: string;
  status: 'available' | 'exchanged' | 'sold';
  createdAt: string;
}

export interface Certificate {
  id: string;
  userId: string;
  orderId: string | null;
  type: 'vaccine' | 'id_card' | 'background_check' | 'handheld';
  url: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'recharge' | 'withdraw' | 'order_payment' | 'order_income' | 'deposit_freeze' | 'deposit_release' | 'points_earn' | 'points_spend';
  amount: number;
  balance: number;
  description: string;
  createdAt: string;
}
