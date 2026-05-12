# Petopia 开发手册

## 项目概述

Petopia 是一个社区 1 公里内、即时响应、高信任的 C2C 宠物短时互助服务平台。

- **前端**: React 19 + Vite 6 + TailwindCSS v4 + TypeScript
- **后端**: Express.js (port 3001)
- **前端**: Vite dev server (port 3000, proxy `/api` → 3001)
- **数据库**: SQLite (`server/db/petopia.db`) + JSON备份 (`server/db/database.json.bak`)
- **测试账号**: 手机号 `13800138001`，验证码 `123456`

## 核心架构

### 路由结构
- 雇主路由: `/`, `/profile`, `/orders`, `/booking`, `/onboarding`, `/certification`
- 宠托师路由: `/caregiver/*` (独立访问控制)
- 所有组件定义在 `src/App.tsx`（单文件应用）

### 关键状态管理
- `AuthContext`: 用户认证、宠物列表、刷新用户
- `mode`: 角色状态 (`owner`/`caregiver`)，持久化到 `localStorage.petopia_mode`
- `currentTrackingOrder`: 当前追踪的订单

## 服务器管理

```powershell
# 启动后端 (port 3001)
node server/index.js

# 启动前端 (port 3000)
npm run dev

# TypeScript 检查
npx tsc --noEmit

# 按端口关闭
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue).OwningProcess -Force
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue).OwningProcess -Force
```

## 功能清单

### P0 已完成
- [x] 项目初始化 (Vite + React + Express + TailwindCSS v4)
- [x] 手机号+验证码登录/注册
- [x] 微信登录（模拟）
- [x] JWT 认证中间件
- [x] 宠物档案 CRUD（创建、编辑、删除）
- [x] 服务发布（上门喂养/代遛，动态计价，节假日溢价5%）
- [x] 订单 SOP 流程（pending → confirmed → arriving → pet_verified → service_started → service_completed → feedback_sent）
- [x] 宠托师认证（身份证+无犯罪记录+手持照+个人简介）
- [x] 宠托师接单功能（需认证后才能接单）
- [x] 消息中心
- [x] 社区功能（宠友圈、闲置市集）
- [x] 钱包充值/提现
- [x] 个人中心（宠物管理、地址管理、钱包、积分）
- [x] 角色访问隔离（宠托师/雇主路由守卫）
- [x] 订单时间选择器（默认1小时后，快捷按钮）
- [x] 操作成功等待确认再跳转

### P1 待完善
- [ ] 实时监控功能（WebRTC/视频服务）
- [ ] 押金池与保险系统
- [ ] 商城功能
- [ ] 纠纷处理

## API 端点

### 认证 `/api/auth`
- `POST /auth/send-code` - 发送验证码
- `POST /auth/phone-login` - 手机号登录/注册
- `POST /auth/wechat-login` - 微信登录
- `GET /auth/me` - 获取当前用户

### 宠物 `/api/pets`
- `POST /pets` - 创建宠物
- `PUT /pets/:id` - 更新宠物
- `GET /users/:id/pets` - 获取用户宠物

### 订单 `/api/orders`
- `GET /orders?role=owner&status=all` - 获取订单（支持 role/status 筛选）
- `POST /orders` - 创建订单
- `POST /orders/:id/accept` - 接单
- `PUT /orders/:id/sop-stage` - 更新 SOP 阶段
- `POST /orders/:id/complete` - 完成订单

### 宠托师 `/api/caregivers`
- `GET /caregivers` - 获取已认证宠托师列表
- `GET /caregivers/me/profile` - 获取当前用户宠托师档案
- `POST /caregivers/certification` - 提交认证材料

### 钱包 `/api/wallet`
- `GET /wallet` - 获取钱包信息
- `POST /wallet/recharge` - 充值（模拟支付）
- `POST /wallet/withdraw` - 提现

## 关键实现细节

### 时间处理
- 使用本地时间，不用 `toISOString()`（返回 UTC）
- 示例: `formatLocalDateTime(now)` 返回 `YYYY-MM-DDTHH:mm`

### 弹窗提示
- `showAlert(msg, title, onCloseCallback)` 用于需要跳转的成功提示
- 用户点击确定后才执行 `onClose` 回调

### 新用户初始化
- `walletBalance: 0`
- `points: 100`
- `addresses: []`（空地址，需要用户手动添加）

### 订单状态筛选 Bug
- `GET /orders?role=owner&status=all` 会错误过滤
- 修复: `if (status && status !== 'all')` 而非 `if (status)`

## 开发约定

1. 所有 UI 组件写在 `src/App.tsx`
2. API 服务在 `src/services/api.ts`
3. 认证状态在 `src/contexts/AuthContext.tsx`
4. 路由使用 React Router v7
5. 样式使用 TailwindCSS v4