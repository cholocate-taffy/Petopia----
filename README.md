# Petopia - 社区宠物短时互助服务平台

<div align="center">
  <img width="200" height="200" alt="Petopia Logo" src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400" />
</div>

> 社区 1 公里内、即时响应、高信任的 C2C 宠物短时互助服务平台

## 项目简介

Petopia 是一个面向城市大型社区的宠物短时互助服务平台，连接有临时外出需求的宠物主与社区内的宠托师，提供上门喂养、代遛、临时寄养等服务。

|![](Profile-app-preview.png)|![](homepage-app-preview.png)|![](Shop-app-preview.png)|
|---|---|---|
|首页|主页|商店|

### 核心功能

- **上门服务**：宠托师上门喂养/代遛，全程录像监控
- **临时寄养**：宠物店寄养预约，查看档期与评价
- **在线问诊**：合作医院云诊室，实时咨询宠物健康问题
- **宠友社区**：小红书风格的内容分享与互动，含闲置市集
- **即时通讯**：宠物主与宠托师实时沟通
- **宠托邦公益**：积分捐赠公益项目，回馈社区

## 技术栈

### 前端
- **React 19** + **Vite 6**
- **TypeScript**
- **TailwindCSS v4** + CSS 自定义语义化变量
- **React Router v7**
- **Framer Motion** (Jelly 动效)
- **Lucide React** (图标)

### 后端
- **Express.js**
- **SQLite** + **better-sqlite3**
- 原生 Node.js Session 管理

## 快速开始

### 环境要求
- Node.js 18+
- npm

### 安装与启动

```bash
# 安装依赖
npm install

# 启动后端 (端口 3001)
npm run dev:server

# 启动前端 (端口 3000)
npm run dev
```

### 测试账号
- 手机号：`13800138001`
- 验证码：`123456`

## 项目结构

```
Petopia/
├── src/
│   ├── App.tsx              # 主应用入口
│   ├── main.tsx             # 入口文件
│   ├── index.css            # 全局样式 + 语义化颜色变量
│   │
│   ├── routes/             # 路由配置
│   │   └── index.tsx       # 嵌套路由 + Layout 组件
│   │
│   ├── pages/              # 页面组件（按角色分组）
│   │   ├── auth/           # 认证相关
│   │   │   ├── LoginPage.tsx
│   │   │   ├── OnboardingPage.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── owner/          # 宠物主端
│   │   │   ├── HomePage.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   ├── OrderDetailPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── AddressesPage.tsx
│   │   │   ├── CertificationPage.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── caregiver/      # 宠托师端
│   │   │   ├── HomePage.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   ├── OrderDetailPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── CertificationPage.tsx
│   │   │   └── index.ts
│   │   │
│   │   └── common/         # 公共页面（两种角色均可访问）
│   │       ├── BookingPage.tsx      # 上门预约
│   │       ├── SavingPage.tsx        # 临时寄养
│   │       ├── ConsultationPage.tsx  # 在线问诊
│   │       ├── CommunityPage.tsx     # 宠友社区 + 闲置市集
│   │       ├── ShopPage.tsx         # 宠邻星球商城（Bento 风格）
│   │       ├── CharityPage.tsx      # 宠托邦公益
│   │       ├── AdminPage.tsx
│   │       ├── MessagesPage.tsx
│   │       ├── TrackingPage.tsx
│   │       └── index.ts
│   │
│   ├── components/         # 可复用组件
│   │   ├── ui/             # 基础 UI 组件
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── CustomModal.tsx
│   │   │   └── index.ts
│   │   ├── layout/         # 布局组件
│   │   │   ├── Sidebar.tsx           # 宠物主侧边栏（含公益入口）
│   │   │   ├── CaregiverSidebar.tsx # 宠托师侧边栏
│   │   │   └── index.ts
│   │   └── modals/         # 模态框组件
│   │       ├── AddPetModal.tsx
│   │       ├── RechargeModal.tsx
│   │       ├── EditProfileModal.tsx
│   │       └── index.ts
│   │
│   ├── contexts/            # React Context
│   │   ├── AuthContext.tsx        # 认证状态管理
│   │   └── AppStateContext.tsx    # 应用全局状态管理
│   │
│   ├── services/            # API 服务封装
│   │   └── api.ts
│   │
│   └── lib/                 # 工具函数
│       └── utils.ts
│
├── server/
│   ├── index.js             # Express 服务入口
│   ├── db/
│   │   ├── index.js         # SQLite 数据库初始化 + Seed 数据
│   │   └── petopia.db       # 数据库文件
│   └── routes/              # API 路由
│       ├── auth.js          # 认证
│       ├── pets.js          # 宠物管理
│       ├── caregivers.js    # 宠托师
│       ├── orders.js        # 订单
│       ├── messages.js       # 消息
│       ├── community.js     # 社区
│       ├── wallet.js        # 钱包
│       ├── pet_stores.js    # 宠物店
│       └── admin.js         # 管理后台
│
├── groupbuy_products.json  # 社区拼团商品数据
└── local_services.json     # 附近服务门店数据
```

## 路由结构

### 认证路由

| 路径 | 组件 | 说明 |
|------|------|------|
| `/login` | `LoginPage` | 登录页（支持雇主/宠托师切换） |
| `/onboarding` | `OnboardingPage` | 首次登录引导（添加宠物档案） |

### 宠物主端（Owner） - 嵌套在 `OwnerLayout`

| 路径 | 组件 | 说明 |
|------|------|------|
| `/owner` | `OwnerHomeScreen` | 首页（服务入口 + 活跃订单 + 宠托师列表） |
| `/owner/orders` | `OwnerOrdersScreen` | 订单列表 |
| `/owner/order/:id` | `OwnerOrderDetailScreen` | 订单详情 |
| `/owner/profile` | `OwnerProfileScreen` | 个人中心 |
| `/owner/addresses` | `AddressManagementScreen` | 地址管理 |
| `/owner/certification` | `OwnerCertificationScreen` | 认证中心 |
| `/owner/booking` | `BookingPage` | 上门预约 |
| `/owner/saving` | `SavingPage` | 临时寄养预约 |
| `/owner/consultation` | `ConsultationPage` | 在线问诊 |
| `/owner/community` | `CommunityPage` | 宠友社区 + 闲置市集 |
| `/owner/charity` | `CharityPage` | 宠托邦公益 |
| `/owner/shop` | `ShopPage` | 宠邻星球商城 |
| `/owner/messages` | `MessagesPage` | 消息中心 |

### 宠托师端（Caregiver） - 嵌套在 `CaregiverLayout`

| 路径 | 组件 | 说明 |
|------|------|------|
| `/caregiver` | `CaregiverHomeScreen` | 接单大厅首页 |
| `/caregiver/orders` | `CaregiverOrdersScreen` | 订单列表 |
| `/caregiver/order/:id` | `CaregiverOrderDetailScreen` | 订单详情 |
| `/caregiver/profile` | `CaregiverProfileScreen` | 个人中心 |
| `/caregiver/certification` | `CaregiverCertificationScreen` | 认证中心 |
| `/caregiver/messages` | `MessagesPage` | 消息中心 |
| `/caregiver/tracking` | `TrackingPage` | 服务追踪（SOP 打卡） |

### 公共路由

| 路径 | 组件 | 说明 |
|------|------|------|
| `/admin` | `AdminPage` | 管理后台（需 admin 角色） |

### 路由守卫

- **`AuthGuard`**：验证用户登录状态，未登录跳转 `/login`
- **`RoleGuard`**：验证用户角色，宠物主不能访问宠托师路由，反之亦然

## 功能模块

### 角色一：宠物主（Owner）

| 功能 | 说明 |
|------|------|
| 首页 | 快速入口：上门服务/临时寄养/在线问诊 |
| 上门预约 | 选择宠物、地址、时间、服务类型，混合计价 |
| 寄养预约 | 三步流程：查空位→挑店铺→确认支付 |
| 我的订单 | 订单列表与详情，实时追踪服务进度 |
| 地址管理 | 常用地址维护 |
| 社区 | 小红书风格宠友圈 + 闲置市集（商品卡片） |
| 在线问诊 | 与宠物医生实时对话 |
| 宠托邦公益 | 积分捐赠公益项目，参考蚂蚁森林风格 |
| 宠邻星球商城 | Bento Grid 风格，含拼团、附近服务、SOS 等模块 |

### 角色二：宠托师（Caregiver）

| 功能 | 说明 |
|------|------|
| 认证中心 | 上传身份证、犯罪记录、疫苗证明 |
| 接单大厅 | 查看并接受订单 |
| 订单管理 | SOP 打卡流程（核验→服务→完成） |
| 钱包 | 收益查看与提现 |

### 管理员

| 功能 | 说明 |
|------|------|
| 用户管理 | 查看/禁用用户 |
| 订单监控 | 所有订单状态概览 |
| 宠托师管理 | 认证审批 |

## 代码分割

Vite 构建时使用 `manualChunks` 进行代码分割，生成以下 bundle：

| Chunk | 内容 | 大小（gzip） |
|-------|------|------------|
| `vendor` | react, react-dom, react-router-dom | ~17 KB |
| `icons` | lucide-react | ~4 KB |
| `ui` | Button, Card, CustomModal | ~51 KB |
| `layouts` | Sidebar, CaregiverSidebar | ~1 KB |
| `contexts` | AuthContext, AppStateContext | ~3 KB |
| `index` | 其余所有代码 | ~122 KB |

## 数据库

- SQLite WAL 模式，支持高并发读
- 备份：`server/db/database.json.bak`
- 核心表：`users`, `pets`, `caregivers`, `orders`, `conversations`, `messages`, `posts`, `comments`, `market`, `reviews`, `pet_stores`, `store_products`
- Seed 数据：4 名认证宠托师（含距离、评分）、5 家宠物店

## 设计规范

### 色彩系统（语义化 CSS 变量）

| 变量名 | 色值 | 用途 |
|--------|------|------|
| `--color-primary` | `#a44a00` | 主色（土橘橙） |
| `--color-primary-dim` | `#914100` | 主色深色 |
| `--color-primary-container` | `#f9873e` | 主色容器/浅色 |
| `--color-secondary` | `#007260` | 次要色（森林绿） |
| `--color-tertiary` | `#7f4cb2` | 第三色（深紫） |
| `--color-background` | `#fffcf7` | 页面背景 |
| `--color-surface-container-low` | `#fcf9f4` | 卡片/面板背景 |
| `--color-surface-container` | `#f6f3ee` | 容器背景 |
| `--color-surface-container-high` | `#f0eee8` | 高层级容器 |
| `--color-on-surface` | `#383835` | 主文字 |
| `--color-on-surface-variant` | `#656461` | 次要文字 |
| `--color-outline-variant` | `#bbb9b4` | 边框/分割线 |

所有页面统一使用语义化变量，禁止硬编码十六进制颜色值。

### 动效规范
- **Jelly 动效**：主 CTA 按钮使用 `jelly-cta` 类
- **editorial-shadow**：柔和弥散阴影
- **btn-gradient**：`#a44a00 → #f9873e` 渐变背景

### 响应式设计
- 桌面端：左侧边栏导航 + 右侧内容区
- 移动端：底部 Tab 导航 + 全屏页面

## API 代理

Vite 开发服务器配置了 `/api` 代理到 `http://localhost:3001`

## 注意事项

1. 所有时间显示使用本地时间（`toISOString()` 返回 UTC，勿直接用于用户界面）
2. `status=all` 时需用 `if (status && status !== 'all')` 判断
3. 新增宠托师会自动分配随机卡通头像
4. 路由路径已更新：公共路由移入 OwnerLayout/CaregiverLayout
5. 所有页面颜色统一使用语义化 CSS 变量，不再硬编码十六进制颜色
6. 宠托邦公益按钮已集成到侧边栏底部

## License

Private Project - All Rights Reserved
