import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { PawPrint as Pets, ShieldCheck, Smartphone } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../services/api';

interface LoginPageProps {
  onLogin: (phone: string, code: string) => Promise<void>;
  onWechatLogin: (openid: string) => Promise<void>;
  onRoleSelected: (role: 'owner' | 'caregiver') => void;
  isLoading: boolean;
  petsLength: number;
}

export function LoginPage({ onLogin, onWechatLogin, onRoleSelected, isLoading, petsLength }: LoginPageProps) {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [role, setRole] = useState<'owner' | 'caregiver'>('owner');

  const handleSendCode = async () => {
    if (!phone) {
      setError('请输入手机号');
      return;
    }
    try {
      await authApi.sendCode(phone);
      setSent(true);
      setError('');
    } catch (e: any) {
      setError(e.message || '发送失败');
    }
  };

  const handleLogin = async () => {
    if (!agreed) {
      setError('请先阅读并同意用户协议和隐私政策');
      return;
    }
    if (!phone) {
      setError('请输入手机号');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onLogin(phone, code || '123456');
      if (isLoading) return;
      onRoleSelected(role);
      if (role === 'caregiver') {
        navigate('/caregiver', { replace: true });
      } else {
        navigate(petsLength > 0 ? '/' : '/onboarding', { replace: true });
      }
    } catch (e: any) {
      setError(e.message || '登录失败，请检查验证码');
    } finally {
      setLoading(false);
    }
  };

  const handleWechatLogin = async () => {
    if (!agreed) {
      setError('请先阅读并同意用户协议和隐私政策');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onWechatLogin('wechat_demo_openid');
      if (isLoading) return;
      onRoleSelected(role);
      if (role === 'caregiver') {
        navigate('/caregiver', { replace: true });
      } else {
        navigate(petsLength > 0 ? '/' : '/onboarding', { replace: true });
      }
    } catch (e: any) {
      setError(e.message || '微信登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4 py-12">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-surface-container rounded-full blur-[120px] opacity-60"></div>
        <div className="absolute bottom-[-15%] right-[-5%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px] opacity-40"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-lowest/90 backdrop-blur-xl rounded-2xl p-8 shadow-2xl"
        >
          <div className="flex bg-surface-container-low rounded-full p-1 mb-8">
            <button
              onClick={() => setRole('owner')}
              className={cn(
                "flex-1 py-3 rounded-full text-sm font-bold transition-all",
                role === 'owner'
                  ? 'bg-secondary text-on-secondary shadow-md'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              我是雇主
            </button>
            <button
              onClick={() => setRole('caregiver')}
              className={cn(
                "flex-1 py-3 rounded-full text-sm font-bold transition-all",
                role === 'caregiver'
                  ? 'bg-secondary text-on-secondary shadow-md'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              我是宠托师
            </button>
          </div>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary-container text-on-secondary-container rounded-full mb-4">
              {role === 'owner' ? <Pets className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-on-surface mb-2">
              {role === 'owner' ? '欢迎雇主' : '欢迎宠托师'}
            </h1>
            <p className="text-on-surface-variant/80">
              {role === 'owner'
                ? '找到贴心的宠物照顾服务'
                : '开启您的宠物护理事业'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm font-bold text-center">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-on-surface-variant px-1 font-bold">手机号</label>
              <div className="flex gap-2 min-w-0">
                <div className="bg-surface-container-low rounded p-3 sm:p-4 text-on-surface-variant font-bold shrink-0">+86</div>
                <input
                  type="tel"
                  placeholder="请输入手机号码"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1 min-w-0 bg-surface-container-low border-none rounded p-3 sm:p-4 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-on-surface-variant px-1 font-bold">验证码（测试免输）</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="默认123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded p-4 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
                <button
                  onClick={handleSendCode}
                  disabled={sent}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary font-bold text-sm hover:text-secondary-dim px-2 disabled:opacity-50"
                >
                  {sent ? '已发送' : '获取验证码'}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 py-2">
              <input
                type="checkbox"
                id="agreement"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-5 h-5 rounded border-outline-variant text-secondary focus:ring-secondary/20 mt-0.5"
              />
              <label htmlFor="agreement" className="text-xs text-on-surface-variant/80 leading-relaxed">
                我已阅读并同意 <span className="text-secondary font-medium cursor-pointer">用户协议</span> 和 <span className="text-secondary font-medium cursor-pointer">隐私政策</span>。
              </label>
            </div>

            <Button
              variant="secondary"
              size="xl"
              className="w-full"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? '登录中...' : role === 'owner' ? '雇主登录' : '宠托师登录'}
            </Button>
          </div>

          <div className="relative my-8 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full h-px bg-surface-variant"></div></div>
            <span className="relative px-4 bg-surface-container-lowest text-xs text-on-surface-variant/40 tracking-widest uppercase font-bold">其他登录方式</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleWechatLogin}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-surface-container-low py-4 rounded-full hover:bg-surface-container-high transition-colors text-primary font-bold disabled:opacity-50"
            >
              微信一键登录
            </button>
            <button className="flex items-center justify-center gap-3 bg-surface-container-low py-4 rounded-full hover:bg-surface-container-high transition-colors">
              <Smartphone size={20} />
              <span className="text-sm font-bold">Apple 登录</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}