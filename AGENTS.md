# Petopia - Agent Instructions

## Quick Start

### 启动服务器（后端 + 前端）

Petopia 需要同时运行后端服务器（port 3001）和前端开发服务器（port 3000）。

```powershell
# 1. 检查并关闭现有进程
$existing3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($existing3000) { Stop-Process -Id $existing3000 -Force }

$existing3001 = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($existing3001) { Stop-Process -Id $existing3001 -Force }

# 2. 启动后端服务器 (port 3001)
$backendProc = Start-Process -FilePath "node" -ArgumentList "server/index.js" -WorkingDirectory "C:\Users\Fencer\Desktop\作业\tff\创新创业实践\Petopia" -PassThru -WindowStyle Hidden
$backendPid = $backendProc.Id
Write-Host "Backend PID: $backendPid"

# 3. 验证后端启动
Start-Sleep -Seconds 2
Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing -TimeoutSec 5 | Select-Object StatusCode

# 4. 启动前端开发服务器 (port 3000)
$frontendProc = Start-Process -FilePath "npm" -ArgumentList "run","dev" -WorkingDirectory "C:\Users\Fencer\Desktop\作业\tff\创新创业实践\Petopia" -PassThru -WindowStyle Hidden
$frontendPid = $frontendProc.Id
Write-Host "Frontend PID: $frontendPid"

# 5. 验证前端启动
Start-Sleep -Seconds 3
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5 | Select-Object StatusCode
```

### 关闭服务器

```powershell
# 按 PID 关闭
Stop-Process -Id <BackendPID> -Force
Stop-Process -Id <FrontendPID> -Force

# 或按端口关闭
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue).OwningProcess -Force
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue).OwningProcess -Force
```

### 检查服务器状态

```powershell
# 后端 (port 3001)
Get-NetTCPConnection -LocalPort 3001
Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing -TimeoutSec 5 | Select-Object StatusCode

# 前端 (port 3000)
Get-NetTCPConnection -LocalPort 3000
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5 | Select-Object StatusCode
```

### 当前运行中的服务器

- **后端**: node server/index.js (PID varies)
- **前端**: npm run dev (PID varies)
- **端口**: 3000 (前端), 3001 (后端 API)

## Project Structure
- **Frontend**: React 19 + Vite 6 + TailwindCSS v4 (port 3000)
- **Backend**: Express.js (port 3001)
- **Database**: SQLite (`server/db/petopia.db`) - WAL mode enabled
- **All UI components**: `src/App.tsx`
- **API services**: `src/services/api.ts`

## Key Conventions

### Database
- SQLite with `better-sqlite3` (synchronous API)
- Backup: `server/db/database.json.bak`
- Tables: users, pets, caregivers, orders, transactions, conversations, messages, posts, market, reviews
- Use `generateId(prefix)` and `parseJson(str)` helpers from `server/db/index.js`

### Time Handling
- ALWAYS use local time for display/user input
- `toISOString()` returns UTC - DO NOT use for user-facing dates
- Helper: `formatLocalDateTime(date)` returns `YYYY-MM-DDTHH:mm`

### Modal Alerts
- `showAlert(msg, title, onCloseCallback)` - callback fires after user dismisses
- Use callback for success actions that need navigation after dismiss

### API Proxy
- Vite proxies `/api` → `http://localhost:3001`

## Server Management (Windows/PowerShell)
```powershell
# Kill by port
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue).OwningProcess -Force
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue).OwningProcess -Force

# Health check
Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing
```

## Test Account
- Phone: `13800138001`, Code: `123456`
- Default new user: `walletBalance: 0`, `points: 100`, `addresses: []`

## Role-Based Access
- Owner routes: `/`, `/profile`, `/orders`, `/booking`, `/certification`
- Caregiver routes: `/caregiver/*`
- Route guards prevent cross-access
- `mode` stored in `localStorage.petopia_mode`

## Common Bugs
- `if (status)` treats `status=all` as truthy - use `if (status && status !== 'all')`
- `toISOString()` returns UTC - always use local time formatting
