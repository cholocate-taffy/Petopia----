const API_BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiError(response.status, error.error || 'Request failed');
  }
  
  return response.json();
}

// Auth API
export const authApi = {
  sendCode: (phone: string) => 
    request<{ success: boolean; code?: string }>('/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  
  phoneLogin: (phone: string, code: string) =>
    request<{ success: boolean; token: string; user: any }>('/auth/phone-login', {
      method: 'POST',
      body: JSON.stringify({ phone, code }),
    }),
  
  wechatLogin: (openid: string) =>
    request<{ success: boolean; token: string; user: any }>('/auth/wechat-login', {
      method: 'POST',
      body: JSON.stringify({ openid }),
    }),
  
  getMe: () =>
    request<any>('/auth/me'),
  
  logout: () =>
    request<{ success: boolean }>('/auth/logout', { method: 'POST' }),
};

// User API
export const userApi = {
  getProfile: (id: string) =>
    request<any>(`/users/${id}`),

  updateProfile: (id: string, data: { name?: string; avatar?: string; role?: string; addresses?: string[] }) =>
    request<any>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateAddresses: (id: string, addresses: string[]) =>
    request<any>(`/users/${id}/addresses`, {
      method: 'PUT',
      body: JSON.stringify({ addresses }),
    }),

  getPets: (id: string) =>
    request<any[]>(`/users/${id}/pets`),

  follow: (id: string) =>
    request<any>(`/users/${id}/follow`, { method: 'POST' }),

  unfollow: (id: string) =>
    request<any>(`/users/${id}/follow`, { method: 'DELETE' }),

  getFollowing: (id: string) =>
    request<any[]>(`/users/${id}/following`),

  getFollowers: (id: string) =>
    request<any[]>(`/users/${id}/followers`),

  isFollowing: (id: string) =>
    request<{ isFollowing: boolean }>(`/users/${id}/is-following`),

  getFollowCounts: (id: string) =>
    request<{ followingCount: number; followersCount: number }>(`/users/${id}/following-count`),
};

// Pet API
export const petApi = {
  getAll: () =>
    request<any[]>('/pets'),
  
  getOne: (id: string) =>
    request<any>(`/pets/${id}`),
  
  create: (data: { 
    name: string; 
    type: string; 
    breed?: string; 
    gender?: string; 
    avatar?: string; 
    medical?: string; 
    personality?: string; 
    age?: string;
  }) =>
    request<any>('/pets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  update: (id: string, data: Partial<any>) =>
    request<any>(`/pets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  delete: (id: string) =>
    request<{ success: boolean }>(`/pets/${id}`, { method: 'DELETE' }),
  
  uploadVaccineCert: (id: string, certificate: string) =>
    request<{ success: boolean }>(`/pets/${id}/vaccine-cert`, {
      method: 'POST',
      body: JSON.stringify({ certificate }),
    }),
};

// Caregiver API
export const caregiverApi = {
  getAll: () =>
    request<any[]>('/caregivers'),
  
  getOne: (id: string) =>
    request<any>(`/caregivers/${id}`),
  
  getReviews: (id: string) =>
    request<any[]>(`/caregivers/${id}/reviews`),
  
  getMyProfile: () =>
    request<any>('/caregivers/me/profile'),
  
  applyCertification: (data: {
    idCard?: string;
    idCardHandheld?: string;
    backgroundCheckDoc?: string;
    vaccineCert?: string;
    bio?: string;
  }) =>
    request<any>('/caregivers/certification', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  approve: (id: string) =>
    request<any>(`/caregivers/${id}/approve`, { method: 'POST' }),
};

// Pet Store API
export const petStoreApi = {
  getAll: () =>
    request<any[]>('/pet-stores'),
  
  getOne: (id: string) =>
    request<any>(`/pet-stores/${id}`),
  
  getProducts: (storeId: string) =>
    request<any[]>(`/pet-stores/${storeId}/products`),
  
  getReviews: (storeId: string) =>
    request<any[]>(`/pet-stores/${storeId}/reviews`),
};

// Order API
export const orderApi = {
  getAll: (role?: string, status?: string) => {
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    if (status) params.append('status', status);
    const query = params.toString();
    return request<any[]>(`/orders${query ? `?${query}` : ''}`);
  },
  
  getOne: (id: string) =>
    request<any>(`/orders/${id}`),
  
  create: (data: {
    petIds: string[];
    petNames: string[];
    serviceConfig: Record<string, { service: 'feed' | 'walk'; size: 'small' | 'medium' | 'large' }>;
    address: string;
    scheduledTime: string;
    specialNeedType: 'none' | 'medical' | 'other';
    otherNeedDesc?: string;
    customTip?: number;
    camPrice?: number;
  }) =>
    request<any>('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  accept: (id: string) =>
    request<any>(`/orders/${id}/accept`, { method: 'POST' }),
  
  updateSOPStage: (id: string, sopStage: string) =>
    request<any>(`/orders/${id}/sop-stage`, {
      method: 'PUT',
      body: JSON.stringify({ sopStage }),
    }),
  
  complete: (id: string) =>
    request<any>(`/orders/${id}/complete`, { method: 'POST' }),
  
  cancel: (id: string) =>
    request<any>(`/orders/${id}/cancel`, { method: 'POST' }),
  
  startStream: (id: string) =>
    request<any>(`/orders/${id}/start-stream`, { method: 'POST' }),
  
  submitServiceLog: (id: string, data: {
    arrivalTime: string;
    departureTime: string;
    petStatus: string;
    petBehavior: string;
    serviceContent: string[];
    anomalies: string;
    photos: string[];
    notes: string;
  }) =>
    request<any>(`/orders/${id}/service-log`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  completeAfterReview: (id: string, reviewData: { rating: number; tags: string[]; dimensionRatings: Record<string, number>; content: string }) =>
    request<any>(`/orders/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),
};

// Message API
export const messageApi = {
  getConversations: () =>
    request<any[]>('/messages/conversations'),
  
  getMessages: (conversationId: string) =>
    request<any[]>(`/messages/conversations/${conversationId}/messages`),
  
  getOrCreateConversation: (receiverId: string) =>
    request<{ conversationId: string }>('/messages/conversation', {
      method: 'POST',
      body: JSON.stringify({ receiverId }),
    }),
  
  send: (receiverId: string, content: string, type: 'text' | 'video_verification' | 'guide' = 'text') =>
    request<any>('/messages', {
      method: 'POST',
      body: JSON.stringify({ receiverId, content, type }),
    }),
};

// Community API
export const communityApi = {
  getPosts: (type?: string) =>
    request<any[]>(`/community/posts${type ? `?type=${type}` : ''}`),

  getPost: (id: string) =>
    request<any>(`/community/posts/${id}`),
  
  createPost: (data: { content: string; images?: string[]; videos?: string[]; tags?: string[]; type?: string }) =>
    request<any>('/community/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  deletePost: (id: string) =>
    request<any>(`/community/posts/${id}`, { method: 'DELETE' }),
  
  likePost: (id: string) =>
    request<any>(`/community/posts/${id}/like`, { method: 'POST' }),
  
  getComments: (postId: string) =>
    request<any[]>(`/community/posts/${postId}/comments`),
  
  addComment: (postId: string, content: string) =>
    request<any>(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  
  deleteComment: (postId: string, commentId: string) =>
    request<any>(`/community/posts/${postId}/comments/${commentId}`, { method: 'DELETE' }),
  
  uploadFile: (data: string, filename: string) =>
    request<any>('/community/upload', {
      method: 'POST',
      body: JSON.stringify({ data, filename }),
    }),
  
  getMarketItems: () =>
    request<any[]>('/community/market'),
  
  createMarketItem: (data: {
    title: string;
    description?: string;
    price?: number;
    priceType?: 'cash' | 'points' | 'exchange';
    tag?: 'sale' | 'exchange' | 'free';
    image?: string;
  }) =>
    request<any>('/community/market', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  exchange: (itemId: string) =>
    request<any>(`/community/market/${itemId}/exchange`, { method: 'POST' }),

  favoritePost: (postId: string) =>
    request<{ success: boolean; isFavorited: boolean; favorites: string[] }>(`/community/posts/${postId}/favorite`, { method: 'POST' }),

  getFavorites: () =>
    request<any[]>('/community/favorites'),
};

// Wallet API
export const walletApi = {
  getInfo: () =>
    request<{ balance: number; points: number; userId: string }>('/wallet'),
  
  getTransactions: () =>
    request<any[]>('/wallet/transactions'),
  
  recharge: (amount: number) =>
    request<any>('/wallet/recharge', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
  
  withdraw: (amount: number) =>
    request<any>('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
};

// Admin API
export const adminApi = {
  getStats: () =>
    request<{
      totalUsers: number;
      totalPosts: number;
      totalOrders: number;
      totalComments: number;
      recentPosts: any[];
      recentUsers: any[];
      postsByType: { type: string; count: number }[];
    }>('/admin/stats'),

  getUsers: (params?: { search?: string; page?: number; limit?: number }) =>
    request<{
      users: any[];
      total: number;
      page: number;
      limit: number;
      pages: number;
    }>(`/admin/users${params?.search ? `?search=${params.search}&page=${params.page || 1}` : `?page=${params.page || 1}`}`),

  getUser: (id: string) =>
    request<any>(`/admin/users/${id}`),

  updateUser: (id: string, data: { name?: string; avatar?: string; role?: string; creditScore?: number; points?: number; walletBalance?: number }) =>
    request<any>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteUser: (id: string) =>
    request<any>(`/admin/users/${id}`, { method: 'DELETE' }),

  getPosts: (params?: { search?: string; type?: string; page?: number; limit?: number }) => {
    let query = '?';
    if (params?.search) query += `search=${params.search}&`;
    if (params?.type && params.type !== 'all') query += `type=${params.type}&`;
    query += `page=${params?.page || 1}`;
    return request<{
      posts: any[];
      total: number;
      page: number;
      limit: number;
      pages: number;
      types: string[];
    }>(`/admin/posts${query}`);
  },

  getPost: (id: string) =>
    request<any>(`/admin/posts/${id}`),

  deletePost: (id: string) =>
    request<any>(`/admin/posts/${id}`, { method: 'DELETE' }),
};

export { ApiError };
