/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, BarChart2, BookOpen, User, Bell, ChevronLeft } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Stock, EduContent, Alert, User as UserType } from './types';
import { MOCK_STOCKS, MOCK_EDU, MOCK_ALERTS, PRESET_USERS } from './services/mockData';

// --- Components ---
const Button = ({ children, type = "primary", onClick, className = "", disabled = false }: { children: React.ReactNode, type?: "primary" | "secondary" | "danger", onClick?: () => void, className?: string, disabled?: boolean }) => {
  const base = "px-4 py-2 rounded-lg text-sm font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:scale-100";
  const styles = {
    primary: "bg-primary text-white hover:bg-primary-dark shadow-lg shadow-primary/20",
    secondary: "border border-border text-subtext bg-white hover:bg-bg",
    danger: "bg-fall text-white hover:bg-fall/90 shadow-lg shadow-fall/20"
  };
  return <button disabled={disabled} onClick={onClick} className={`${base} ${styles[type]} ${className}`}>{children}</button>;
};

const PriceTrend = ({ data }: { data: { price: number }[] }) => (
  <LineChart width={100} height={40} data={data}>
    <Line type="monotone" dataKey="price" stroke="#2F6BFF" strokeWidth={2} dot={false} />
  </LineChart>
);

const MarketIndexCard = ({ name, value, change }: { name: string, value: string, change: number }) => (
  <div className="bg-white p-4 rounded-xl border border-border shadow-sm flex-1">
    <div className="text-xs text-subtext font-medium mb-1">{name}</div>
    <div className="text-lg font-bold text-text leading-none mb-1">{value}</div>
    <div className={`text-xs font-bold ${change > 0 ? "text-rise" : "text-fall"}`}>
      {change > 0 ? '+' : ''}{change}%
    </div>
  </div>
);

const StockCard = ({ stock, onClick }: { stock: Stock, onClick: () => void }) => {
  const isUp = stock.changePercent >= 0;
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white rounded-xl p-4 border border-border shadow-sm mb-4 cursor-pointer hover:border-primary/30 transition-colors"
    >
      <div className="flex justify-between items-center">
        <div>
          <div className="font-bold text-text text-lg">{stock.name}</div>
          <div className="text-xs text-subtext font-mono uppercase">{stock.code}</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-black text-text font-mono">{stock.price.toFixed(2)}</div>
          <div className={`text-sm font-bold flex items-center justify-end gap-1 ${isUp ? "text-rise" : "text-fall"}`}>
            {isUp ? "▲" : "▼"} {Math.abs(stock.changePercent).toFixed(2)}%
          </div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-bg flex items-center justify-between">
        <span className="badge-technical">{stock.industry}</span>
        <div className="flex items-center gap-1">
           <span className="text-[10px] text-subtext font-bold">AI 推荐:</span>
           <span className={`text-[10px] font-black ${stock.riskLevel === '低' ? 'text-rise' : stock.riskLevel === '中' ? 'text-primary' : 'text-fall'}`}>{stock.riskLevel}风险</span>
        </div>
      </div>
    </motion.div>
  );
};

const RecommendationCard = ({ score, reason }: { score: number, reason: string }) => (
  <div className="bg-white rounded-xl p-5 border border-border shadow-sm mb-6 relative overflow-hidden">
    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
    <div className="flex items-center gap-2 mb-3">
      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
      <span className="text-[10px] font-black text-primary uppercase tracking-widest">AI 深度分析</span>
    </div>
    <div className="flex items-end gap-2 mb-3">
      <div className="text-3xl font-black text-text leading-none">{score}/10</div>
      <div className="text-[10px] font-bold text-subtext mb-1 uppercase tracking-tight">综合成长值</div>
    </div>
    <div className="text-xs text-subtext leading-relaxed font-medium bg-bg/50 p-3 rounded-lg border border-border/50">
      “ {reason} ”
    </div>
  </div>
);

const LoginView = ({ onLogin }: { onLogin: (guest: boolean, mobile?: string) => void }) => {
  const [method, setMethod] = useState<'otp' | 'password'>('otp');
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const startCountdown = () => {
    if (!mobile || mobile.length < 11) {
      setError('手机号格式不正确');
      setTimeout(() => setError(null), 2000);
      return;
    }
    setStep(2);
    setCountdown(60);
    setError(null);
  };

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleFinalSubmit = () => {
    if (method === 'otp') {
      // Fixed verification code for specific mobile
      if (mobile === '13800000001' && otp === '123456') {
        onLogin(false, mobile);
        return;
      }
      if (otp.length < 4) {
        setError('请输入验证码');
        return;
      }
    }
    if (method === 'password') {
      const matchedUser = PRESET_USERS.find(u => (u.username === mobile || u.mobile === mobile) && u.password === password);
      if (!matchedUser) {
        setError('终端ID或密码无效');
        return;
      }
      onLogin(false, matchedUser.mobile);
      return;
    }
    onLogin(false, mobile);
  };

  if (view === 'forgot') {
    return (
      <div className="w-full h-full flex flex-col p-8 pt-20 bg-bg overflow-hidden">
        <div className="mb-12">
          <button onClick={() => setView('login')} className="mb-6 flex items-center text-xs font-bold text-primary uppercase tracking-widest gap-2">
            <ChevronLeft size={14} className="rotate-0" /> 返回认证
          </button>
          <h1 className="text-3xl font-black tracking-tighter text-text leading-none">重置协议</h1>
          <p className="field-label mt-2 !text-primary transform-none">安全凭证恢复</p>
        </div>

        <div className="flex-1 space-y-6">
          <div className="space-y-2">
            <label className="field-label ml-1">终端手机号</label>
            <input 
              type="tel" 
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="000-0000-0000"
              className="w-full h-14 bg-card border border-border rounded-xl px-4 text-sm font-bold font-mono focus:border-primary outline-none transition-all cursor-text"
            />
          </div>
          <Button 
            onClick={() => {
              setError('恢复指令已发送至终端。');
              setTimeout(() => { setError(null); setView('login'); }, 2000);
            }}
            className="w-full h-14 !text-xs !tracking-[0.2em] font-black"
          >
            开始恢复
          </Button>
          {error && <p className="text-[10px] font-bold text-rise text-center uppercase tracking-widest">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col p-8 pt-20 bg-bg overflow-hidden">
      <div className="mb-12">
        <div className="bg-primary p-3 rounded-2xl text-white w-fit mb-6 shadow-xl shadow-primary/20">
           <BarChart2 size={32} />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-text leading-none">智投君 协议</h1>
        <p className="field-label mt-2 !text-primary">系统认证 v2.4.0</p>
      </div>

      <div className="flex-1 space-y-8">
        <div className="space-y-6">
          <div className="flex gap-4 border-b border-border">
            <button 
              onClick={() => { setMethod('otp'); setStep(1); }}
              className={`pb-2 text-[10px] font-bold uppercase tracking-widest transition-all ${method === 'otp' ? 'text-primary border-b-2 border-primary' : 'text-neutral'}`}
            >
              手机验证码
            </button>
            <button 
              onClick={() => { setMethod('password'); setStep(1); }}
              className={`pb-2 text-[10px] font-bold uppercase tracking-widest transition-all ${method === 'password' ? 'text-primary border-b-2 border-primary' : 'text-neutral'}`}
            >
              账号登录
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="field-label ml-1">{method === 'otp' ? '手机号' : '账号'}</label>
              <input 
                type="tel" 
                value={mobile}
                onChange={(e) => { setMobile(e.target.value); setError(null); }}
                placeholder={method === 'otp' ? '请输入手机号' : '请输入手机号 / 账号'}
                className="w-full h-14 bg-card border border-border rounded-xl px-4 text-sm font-bold font-mono focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-neutral/50"
              />
            </div>

            <AnimatePresence mode="wait">
              {method === 'otp' && step === 2 && (
                <motion.div 
                  key="otp-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <div className="flex justify-between items-center ml-1">
                    <label className="field-label">验证码 (OTP)</label>
                    <button 
                      disabled={countdown > 0} 
                      onClick={() => setCountdown(60)}
                      className="text-[10px] font-bold text-primary uppercase tracking-widest disabled:opacity-40"
                    >
                      {countdown > 0 ? `${countdown}秒后重试` : '获取新代码'}
                    </button>
                  </div>
                  <input 
                    type="text" 
                    autoFocus
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="令牌"
                    className="w-full h-14 bg-card border border-border rounded-xl px-4 text-sm font-bold font-mono focus:border-primary outline-none transition-all text-center tracking-[0.5em]"
                  />
                </motion.div>
              )}

              {method === 'password' && (
                <motion.div 
                  key="password-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <div className="flex justify-between items-center ml-1">
                    <label className="field-label">安全密码</label>
                    <button onClick={() => setView('forgot')} className="text-[10px] font-bold text-subtext uppercase tracking-widest hover:text-primary transition-colors">
                      忘记密码？
                    </button>
                  </div>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-14 bg-card border border-border rounded-xl px-4 text-sm font-bold font-mono focus:border-primary outline-none transition-all"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold text-fall text-center uppercase tracking-widest">
            {error}
          </motion.p>
        )}

        <div className="space-y-3 pt-6">
          {method === 'otp' && step === 1 ? (
            <Button 
              onClick={startCountdown}
              disabled={!mobile}
              className="w-full h-14 !text-xs !tracking-[0.2em] font-black"
            >
              登录
            </Button>
          ) : (
            <Button 
              onClick={handleFinalSubmit}
              className="w-full h-14 !text-xs !tracking-[0.2em] font-black"
            >
              登录
            </Button>
          )}
          
          <button 
            onClick={() => onLogin(true)}
            className="w-full h-14 bg-card border border-border text-subtext font-bold uppercase tracking-[0.2em] rounded-xl text-[11px] hover:bg-bg active:scale-95 transition-all"
          >
            游客模式进入
          </button>
        </div>

        <div className="pt-4 text-center space-y-4">
          <p className="text-[10px] text-subtext font-bold uppercase tracking-widest">
            验证即代表您同意 <br/>
            <span className="text-primary underline decoration-primary/20 hover:text-primary-dark cursor-pointer">安全指令与数据隐私法案</span>
          </p>
        </div>
      </div>
      
      <footer className="mt-auto pt-8 border-t border-border flex justify-between items-center opacity-40">
        <span className="text-[8px] font-bold text-subtext uppercase tracking-[0.3em]">安全防护 v2</span>
        <span className="text-[8px] font-bold text-subtext uppercase tracking-[0.3em]">加密：AES-256</span>
      </footer>
    </div>
  );
};


const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <nav className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border flex items-center justify-around z-50">
    <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-primary' : 'text-neutral'}`}>
      <Home size={20} />
      <span className="text-[10px] font-bold uppercase tracking-widest">推荐</span>
    </button>
    <button onClick={() => setActiveTab('edu')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'edu' ? 'text-primary' : 'text-neutral'}`}>
      <BookOpen size={20} />
      <span className="text-[10px] font-bold uppercase tracking-widest">投教</span>
    </button>
    <button onClick={() => setActiveTab('alert')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'alert' ? 'text-primary' : 'text-neutral'}`}>
      <Bell size={20} />
      <span className="text-[10px] font-bold uppercase tracking-widest">预警</span>
    </button>
    <button onClick={() => setActiveTab('me')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'me' ? 'text-primary' : 'text-neutral'}`}>
      <User size={20} />
      <span className="text-[10px] font-bold uppercase tracking-widest">我的</span>
    </button>
  </nav>
);

// --- Pages ---
const HomePage = ({ onSelectStock, user }: { onSelectStock: (s: Stock) => void, user: UserType | null }) => {
  const [list, setList] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<number>(0);
  const PAGE_SIZE = 10;
  const containerRef = React.useRef<HTMLDivElement>(null);

  const loadData = async (isRefresh: boolean = false) => {
    if (loading || (loadingMore && !isRefresh)) return;
    
    if (isRefresh) {
      setLoading(true);
      setCursor(0);
    } else {
      setLoadingMore(true);
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const start = isRefresh ? 0 : cursor;
    const end = start + PAGE_SIZE;
    const newData = MOCK_STOCKS.slice(start, end);
    
    if (isRefresh) {
      setList(newData);
      setLoading(false);
    } else {
      setList(prev => {
        const combined = [...prev, ...newData];
        const unique = combined.filter((item, index, self) => 
          index === self.findIndex((t) => t.code === item.code)
        );
        return unique;
      });
      setLoadingMore(false);
    }

    setCursor(end);
    setHasMore(end < MOCK_STOCKS.length);
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight * 1.5 && hasMore && !loadingMore && !loading) {
      loadData();
    }
  };

  return (
    <div className="pb-20 h-screen overflow-y-auto bg-bg" onScroll={handleScroll} ref={containerRef}>
      <header className="px-6 py-5 flex justify-between items-center bg-card border-b border-border sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg text-white shadow-lg shadow-primary/20">
             <BarChart2 size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-text leading-none">{user?.isLoggedIn ? '为你推荐' : '智能推荐'}</h1>
            <p className="text-[10px] font-bold text-primary uppercase mt-1">MODULE ID: CORE_V2</p>
          </div>
        </div>
        <div className="text-right">
          <span className="px-3 py-1 bg-rise/10 text-rise text-[10px] font-bold rounded-full border border-rise/20">实时 ☀ 晴</span>
        </div>
      </header>

      {/* Market Indicators Row */}
      <div className="flex gap-3 px-6 py-6 overflow-x-auto no-scrollbar">
        <MarketIndexCard name="上证指数" value="3045.2" change={0.45} />
        <MarketIndexCard name="深证成指" value="9567.8" change={-0.12} />
        <MarketIndexCard name="创业板指" value="1860.4" change={0.88} />
      </div>

      <div className="px-6 space-y-4">
        {/* Featured Recommendation */}
        {list.length > 0 && (
          <RecommendationCard 
            score={8.5} 
            reason={list[0].recommendReason} 
          />
        )}

        <div className="flex justify-between items-center px-1 pb-2">
          <h2 className="text-xs font-black uppercase tracking-widest text-subtext">精选标的</h2>
        </div>
        
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card rounded-xl p-5 h-32 animate-pulse border border-border" />
            ))}
          </div>
        )}

        {list.map((stock) => (
          <StockCard key={stock.id} stock={stock} onClick={() => onSelectStock(stock)} />
        ))}

        {loadingMore && (
          <div className="py-4 flex justify-center items-center gap-2">
             <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
             <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
             <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}

        {!hasMore && !loading && (
          <div className="py-8 text-center text-[10px] font-bold uppercase tracking-widest text-neutral opacity-50">
            end
          </div>
        )}
      </div>
    </div>
  );
};

const StockTrendChart = ({ stock }: { stock: Stock }) => {
  const [data, setData] = useState<{ time: string, price: number }[]>([]);

  useEffect(() => {
    // Generate mock intraday data
    const points = 24;
    const mockData = Array.from({ length: points }).map((_, i) => {
      const time = `${9 + Math.floor(i / 4)}:${(i % 4) * 15 || '00'}`;
      const variance = (Math.random() - 0.5) * (stock.price * 0.01);
      return {
        time,
        price: Number((stock.price + variance).toFixed(2))
      };
    });
    setData(mockData);
  }, [stock.id]);

  return (
    <div className="h-full w-full pt-10 pb-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stock.change >= 0 ? "#4f46e5" : "#10b981"} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={stock.change >= 0 ? "#4f46e5" : "#10b981"} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="time" 
            hide 
          />
          <YAxis 
            domain={['dataMin - 1', 'dataMax + 1']} 
            hide 
          />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-text text-white p-3 rounded-xl text-[10px] font-mono shadow-xl border border-white/10">
                    <p className="font-bold mb-1">{payload[0].payload.time}</p>
                    <p className="text-primary font-black">¥{payload[0].value}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={stock.change >= 0 ? "#4f46e5" : "#10b981"} 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

const StockDetailPage = ({ stock, onBack, user, onAuthTrigger, onWatchListChange }: { stock: Stock, onBack: () => void, user: UserType, onAuthTrigger: () => void, onWatchListChange: (id: string) => void }) => {
  const [aiReport, setAiReport] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (user && user.watchList) {
      setIsFollowing(user.watchList.includes(stock.id));
    }
  }, [user, stock.id]);

  useEffect(() => {
    async function fetchAI() {
      setLoading(true);
      try {
        const { getStockAnalysis } = await import('./services/aiService');
        const analysis = await getStockAnalysis(stock.name, `${stock.industry}板块，当前价格${stock.price}，市盈率${stock.pe}`);
        setAiReport(analysis);
      } catch (e) {
        setAiReport(`【系统提示】AI分析报告生成中。基于当前数据，${stock.name} 在 ${stock.industry} 板块表现相对稳定，当前估值 PE 为 ${stock.pe}，建议投资者结合行业均值及个股近期成交量变化谨慎决策。`);
      } finally {
        setLoading(false);
      }
    }
    fetchAI();
  }, [stock.name]);

  const isGuest = !user?.isLoggedIn;

  const handleFollowClick = () => {
    if (isGuest) {
      if (window.confirm(`需要身份验证：关注操作仅限认证用户。是否前往登录？`)) {
        onAuthTrigger();
      }
      return;
    }

    setIsFollowing(!isFollowing);
    onWatchListChange(stock.id);
  };

  return (
    <div className="pb-24 bg-bg min-h-screen">
      <header className="fixed top-0 left-0 right-0 h-14 bg-card/90 backdrop-blur-md border-b border-border flex items-center px-4 z-40">
        <button onClick={onBack} className="p-2 -ml-2 text-primary hover:bg-bg rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div className="ml-2">
          <h1 className="text-sm font-bold text-text tracking-tight uppercase">{stock.name}</h1>
          <code className="text-[10px] text-fall font-mono font-bold">{stock.code}</code>
        </div>
      </header>

      <div className="pt-16 p-6">
        {/* Price Header */}
        <div className="bg-card rounded-xl p-6 mb-6 border border-border shadow-sm">
          <div className="flex justify-between items-end">
            <div>
              <div className={`text-4xl font-black font-mono tracking-tighter ${stock.change >= 0 ? 'text-rise' : 'text-fall'}`}>
                {stock.price.toFixed(2)}
              </div>
              <div className="flex gap-2 text-xs font-bold mt-2">
                <span className={stock.change >= 0 ? 'text-rise' : 'text-fall'}>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                </span>
                <span className={stock.change >= 0 ? 'text-rise' : 'text-fall'}>
                  {stock.change >= 0 ? '▲' : '▼'} {stock.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="field-label mb-1">成交额</p>
              <p className="text-sm font-bold text-text font-mono">{stock.turnover}</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-card rounded-xl h-64 mb-6 relative overflow-hidden border border-border bg-white shadow-sm">
          <div className="absolute top-4 left-4 flex gap-2 z-10">
             <span className="badge-technical !bg-primary !text-white border-0">实时行情</span>
          </div>
          
          <StockTrendChart stock={stock} />

          <div className="absolute bottom-4 right-4 flex gap-4 font-mono text-[9px] text-subtext font-bold z-10 bg-card/80 backdrop-blur-sm px-2 py-1 rounded">
            <span className="text-rise">H: {(stock.price * 1.02).toFixed(2)}</span>
            <span className="text-fall">L: {(stock.price * 0.98).toFixed(2)}</span>
          </div>
        </div>

        {/* AI Insight */}
        <RecommendationCard 
          score={loading ? 0 : 8.8} // Placeholder score
          reason={loading ? '引擎正在扫描市场逻辑...' : aiReport} 
        />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: '市盈率 (PE)', val: stock.pe, icon: '📊' },
            { label: '市净率 (PB)', val: stock.pb, icon: '🏢' },
            { label: '行业', val: stock.industry, icon: '🏷️' },
            { label: '成交量', val: stock.volume, icon: '🌊' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl p-4 border border-border shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="field-label leading-none">{stat.label}</p>
                <span className="text-xs">{stat.icon}</span>
              </div>
              <p className="text-sm font-bold text-text font-mono">{stat.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 h-18 bg-card border-t border-border flex items-center px-6 gap-4 z-50">
        <Button 
          type={isFollowing ? "secondary" : "primary"}
          onClick={handleFollowClick}
          className="flex-1 h-12 !rounded-xl"
        >
          {isFollowing ? '已在自选' : '加入自选'}
        </Button>
      </div>
    </div>
  );
};

const RiskAssessmentView = ({ onComplete, onBack }: { onComplete: (level: string, score: number) => void, onBack: () => void }) => {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const questions = [
    { id: 1, q: '您的主要收入来源及稳定性？', options: [{ v: 'A', t: '不固定' }, { v: 'B', t: '基本稳定' }, { v: 'C', t: '非常稳定' }], tag: '收入来源' },
    { id: 2, q: '您的风险承受态度是？', options: [{ v: 'A', t: '避免亏损' }, { v: 'B', t: '谨慎增值' }, { v: 'C', t: '追求高回报' }], tag: '风险偏好' }
  ];

  const handleNext = (val: string) => {
    const newAnswers = { ...answers, [step]: val };
    setAnswers(newAnswers);
    if (step < questions.length) {
      setStep(step + 1);
    } else {
      const score = (newAnswers[1] === 'C' ? 50 : newAnswers[1] === 'B' ? 30 : 10) + 
                    (newAnswers[2] === 'C' ? 50 : newAnswers[2] === 'B' ? 35 : 15);
      const level = score >= 80 ? '高风险承受' : score >= 50 ? '中风险承受' : '保守型';
      onComplete(level, score);
    }
  };

  return (
    <div className="bg-bg min-h-screen">
      <header className="h-14 bg-card border-b border-border flex items-center px-4 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 -ml-2 text-primary hover:bg-bg rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <span className="ml-2 font-bold text-sm tracking-tight text-text uppercase">风险评估协议</span>
      </header>
      
      <div className="p-8">
        <div className="mb-10">
          <div className="flex justify-between items-end mb-3">
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">QUESTION {step}/2</span>
             <span className="text-[10px] font-bold text-subtext font-mono">{Math.round((step/2)*100)}%</span>
          </div>
          <div className="h-1.5 bg-neutral/10 rounded-full overflow-hidden">
             <motion.div initial={{ width: 0 }} animate={{ width: `${(step/2)*100}%` }} className="h-full bg-primary" />
          </div>
        </div>

        <motion.div 
          key={step}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card p-6 rounded-2xl shadow-xl shadow-primary/5 border border-border"
        >
          <div className="mb-6 flex">
             <span className="px-2 py-0.5 bg-primary/5 text-primary text-[8px] font-bold uppercase rounded border border-primary/10 tracking-widest">
                SCANNED: {questions[step-1].tag}
             </span>
          </div>
          <h2 className="text-xl font-bold text-text mb-8 leading-tight tracking-tight">{questions[step-1].q}</h2>
          <div className="space-y-4">
            {questions[step-1].options.map(opt => (
              <button 
                key={opt.v}
                onClick={() => handleNext(opt.v)}
                className="w-full px-5 py-4 text-left border border-border rounded-2xl hover:border-primary hover:bg-primary/5 active:scale-[0.98] transition-all flex justify-between items-center group"
              >
                <span className="text-sm font-bold text-text group-hover:text-primary transition-colors">{opt.t}</span>
                <div className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-[10px] font-bold text-subtext group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all">
                   {opt.v}
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="mt-12 text-center">
           <p className="text-[10px] text-subtext font-bold uppercase tracking-widest leading-relaxed">
              基于您的选择，AI 引擎将自动<br />校准标的首选推荐逻辑。
           </p>
        </div>
      </div>
    </div>
  );
};

const PushSettingsView = ({ user, onUpdate, onBack }: { user: UserType, onUpdate: (s: UserType['pushSettings']) => void, onBack: () => void }) => {
  const [settings, setSettings] = useState(user.pushSettings);

  const toggleGlobal = () => {
    const newSettings = { ...settings, globalEnabled: !settings.globalEnabled };
    setSettings(newSettings);
    onUpdate(newSettings);
  };

  const toggleItem = (index: number) => {
    const newItems = [...settings.items];
    newItems[index].enabled = !newItems[index].enabled;
    const newSettings = { ...settings, items: newItems };
    setSettings(newSettings);
    onUpdate(newSettings);
  };

  const updateThreshold = (index: number, val: number) => {
    const newItems = [...settings.items];
    newItems[index].config.price_change_pct = val;
    const newSettings = { ...settings, items: newItems };
    setSettings(newSettings);
    onUpdate(newSettings);
  };

  return (
    <div className="bg-bg min-h-screen pb-10 font-sans">
      <header className="h-14 bg-card border-b border-border flex items-center px-4 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 -ml-2 text-primary hover:bg-bg rounded-full transition-colors"><ChevronLeft size={24} /></button>
        <span className="ml-2 font-bold text-sm tracking-tight text-text uppercase">推送通知</span>
      </header>

      <div className="p-6 space-y-4">
        <div className="bg-card p-5 rounded-2xl shadow-sm border border-border flex justify-between items-center transition-all">
            <div>
              <p className="text-sm font-bold text-text">推送总开关</p>
              <p className="text-[10px] text-subtext font-bold uppercase mt-1 tracking-widest">GLOBAL PUSH SHIELD</p>
            </div>
            <div 
              onClick={toggleGlobal}
              className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${settings.globalEnabled ? 'bg-primary' : 'bg-neutral/20'}`}
            >
              <motion.div animate={{ x: settings.globalEnabled ? 24 : 0 }} className="absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-md" />
            </div>
        </div>

        <div className={`space-y-4 transition-all duration-500 ${settings.globalEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <p className="text-[10px] font-black uppercase tracking-widest text-subtext ml-2">频道订阅</p>
          {settings.items.map((item, idx) => (
            <div key={item.type} className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
               <div className="p-5 flex justify-between items-center border-b border-bg">
                  <div className="flex items-center gap-3">
                     <div className={`w-2 h-2 rounded-full ${item.enabled ? 'bg-primary shadow-[0_0_8px_rgba(47,107,255,0.5)]' : 'bg-neutral/30'}`} />
                     <span className="text-sm font-bold text-text">{item.label}</span>
                  </div>
                  <div 
                    onClick={() => toggleItem(idx)}
                    className={`w-10 h-5 rounded-full relative transition-colors cursor-pointer ${item.enabled ? 'bg-primary' : 'bg-neutral/20'}`}
                  >
                    <motion.div animate={{ x: item.enabled ? 20 : 0 }} className="absolute top-1 left-1 bg-white w-3 h-3 rounded-full shadow-sm" />
                  </div>
               </div>
               
               {item.enabled && item.type === 'price' && (
                 <div className="p-5 bg-bg/50">
                    <div className="flex justify-between items-center mb-4">
                       <span className="text-[10px] font-bold uppercase text-subtext">触发阈值</span>
                       <span className="text-xs font-bold text-primary font-mono tracking-tighter">±{item.config.price_change_pct}%</span>
                    </div>
                    <div className="flex gap-2">
                       {[3, 5, 8, 10].map(val => (
                         <button 
                           key={val}
                           onClick={() => updateThreshold(idx, val)}
                           className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold border transition-all ${item.config.price_change_pct === val ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' : 'bg-white border-border text-subtext hover:border-primary'}`}
                         >
                           {val}%
                         </button>
                       ))}
                    </div>
                 </div>
               )}

               {item.enabled && item.type === 'report' && (
                 <div className="p-5 bg-bg/50 flex flex-wrap gap-2">
                    {['全行业', '关注标的'].map(opt => (
                      <span key={opt} className={`px-2.5 py-1.5 rounded-lg text-[9px] font-bold uppercase border transition-colors ${item.config.options?.includes(opt) ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-border text-neutral'}`}>
                        {opt}
                      </span>
                    ))}
                 </div>
               )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const EduDetailPage = ({ content, onBack, onSelect }: { content: EduContent, onBack: () => void, onSelect: (c: EduContent) => void }) => {
  return (
    <div className="pb-24 bg-bg min-h-screen overflow-y-auto">
      <header className="fixed top-0 left-0 right-0 h-14 bg-card/90 backdrop-blur-md border-b border-border flex items-center px-4 z-40">
        <button onClick={onBack} className="p-2 -ml-2 text-primary hover:bg-bg rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div className="ml-2">
          <h1 className="text-sm font-bold text-text tracking-tight uppercase">详情</h1>
          <p className="text-[10px] text-primary font-bold tracking-widest uppercase">{content.category}</p>
        </div>
      </header>

      <div className="pt-20 px-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-text leading-tight mb-4 tracking-tight">{content.title}</h1>
          <div className="flex flex-wrap gap-2">
            {content.tags?.map(tag => (
              <span key={tag} className="px-2.5 py-1 bg-primary/5 text-primary text-[9px] font-bold uppercase rounded border border-primary/10 tracking-widest">{tag}</span>
            ))}
          </div>
        </div>

        <div className="bg-text rounded-2xl p-6 text-white border-0 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
               <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
               <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary">核心概念摘要</span>
            </div>
            <p className="text-sm text-white/80 leading-relaxed font-medium">
               {content.coreConcept || content.content}
            </p>
          </div>
        </div>

        {content.example && (
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
             <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-subtext mb-4">实战演练</h2>
             <div className="p-4 bg-bg rounded-xl border border-dashed border-border/60">
                <p className="text-xs text-text leading-relaxed italic opacity-80">“ {content.example} ”</p>
             </div>
          </div>
        )}

        {content.attention && (
          <div className="bg-fall/5 p-6 rounded-2xl border border-fall/10">
             <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-fall" />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-fall">风险提示</h2>
             </div>
             <p className="text-xs text-fall leading-relaxed font-bold">
               {content.attention}
             </p>
          </div>
        )}

        {content.terms && (
          <div className="space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-subtext ml-1 text-center">术语释义</h2>
            <div className="space-y-3">
              {content.terms.map(t => (
                <div key={t.term} className="bg-card p-5 rounded-2xl border border-border shadow-sm group hover:border-primary/30 transition-colors">
                   <p className="text-[11px] font-bold text-primary uppercase mb-2 tracking-widest">{t.term}</p>
                   <p className="text-[11px] text-text font-medium leading-relaxed opacity-70">{t.definition}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {content.relatedContentIds && (
          <div className="space-y-4 pt-4">
             <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-subtext ml-1 text-center">关联协议</h2>
             <div className="grid grid-cols-1 gap-3">
               {content.relatedContentIds.map(id => {
                 const related = MOCK_EDU.find(e => e.id === id);
                 if (!related) return null;
                 return (
                   <div 
                     key={id} 
                     onClick={() => onSelect(related)}
                     className="p-5 bg-card rounded-2xl border border-border shadow-sm flex items-center justify-between active:scale-95 transition-all cursor-pointer group hover:border-primary/30"
                   >
                      <div className="flex items-center gap-4">
                        <div className="text-2xl p-2 bg-bg rounded-xl group-hover:scale-110 transition-transform">{related.icon}</div>
                        <div>
                          <p className="text-xs font-bold text-text group-hover:text-primary transition-colors">{related.title}</p>
                          <p className="text-[9px] text-subtext font-bold uppercase mt-0.5 tracking-tight">RELATION: LINKED</p>
                        </div>
                      </div>
                      <ChevronLeft size={16} className="rotate-180 text-border" />
                   </div>
                 );
               })}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Toast = ({ message, type }: { message: string; type: 'info' | 'success' | 'error' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-text text-white rounded-full text-[11px] font-bold uppercase tracking-[0.2em] shadow-2xl flex items-center gap-3 border border-white/10"
  >
    <div className={`w-2 h-2 rounded-full ${type === 'success' ? 'bg-rise shadow-[0_0_8px_rgba(0,177,93,1)]' : type === 'error' ? 'bg-fall shadow-[0_0_8px_rgba(255,77,79,1)]' : 'bg-primary shadow-[0_0_8px_rgba(47,107,255,1)]'}`} />
    {message}
  </motion.div>
);

// --- Main App ---
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [selectedEdu, setSelectedEdu] = useState<EduContent | null>(null);
  const [user, setUser] = useState<UserType | null>(null);
  const [meSubView, setMeSubView] = useState<'main' | 'assessment' | 'push'>('main');
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(null);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  // Load guest data from local storage on init
  useEffect(() => {
    const savedGuest = localStorage.getItem('GUEST_PROTOCOL_STATE');
    if (savedGuest) {
      try {
        const guestData = JSON.parse(savedGuest);
        // Only restore if user is not already set (e.g. from session)
        if (!user) {
          setUser(guestData);
        }
      } catch (e) {
        console.error('Failed to parse guest state');
      }
    }
  }, []);

  const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (activeTab !== 'me') {
      setMeSubView('main');
    }
    if (activeTab !== 'edu') {
      setSelectedEdu(null);
    }
  }, [activeTab]);

  const handleSelectStock = (stock: Stock) => {
    setSelectedStock(stock);
    if (user) {
      const recentStocks = [stock.id, ...(user.behavioralData?.recentStocks || [])].slice(0, 50);
      const newUser = {
        ...user,
        behavioralData: {
          ...(user.behavioralData || { tempTags: [] }),
          recentStocks: [...new Set(recentStocks)]
        }
      };
      setUser(newUser);
      if (user.isGuest) {
        localStorage.setItem('GUEST_PROTOCOL_STATE', JSON.stringify(newUser));
      }
    }
  };

  const handleLogin = (isGuest: boolean, mobile?: string) => {
    setLoginMessage(null); // Clear logout message on login attempt
    if (isGuest) {
      const guestUser: UserType = {
        id: 'guest_' + Math.random().toString(36).substr(2, 9),
        deviceId: 'DEV_' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        name: '游客模式',
        mobile: '',
        avatar: '👤',
        isLoggedIn: false,
        isGuest: true,
        riskProfile: '待测试',
        riskStatus: '未测评',
        watchList: [],
        syncStatus: '已同步',
        version: 'v2.4.0',
        recommendationEnabled: true,
        pushSettings: {
          globalEnabled: true,
          items: [
            { type: 'price', label: '价格异动', enabled: true, config: { price_change_pct: 5 } },
            { type: 'report', label: '研报更新', enabled: true, config: { options: ['关注标的'] } },
            { type: 'notice', label: '关注股票公告', enabled: true, config: {} },
          ]
        },
        behavioralData: {
          recentStocks: [],
          tempTags: ['High_Volatility']
        }
      };
      setUser(guestUser);
      localStorage.setItem('GUEST_PROTOCOL_STATE', JSON.stringify(guestUser));
      setActiveTab('home');
      showToast('游客模式已启动', 'info');
    } else {
      // Login Logic with Data Merging
      const guestData = user?.isGuest ? user : null;
      
      const authenticatedUser: UserType = {
        id: 'user_888',
        name: '张小白',
        mobile: mobile || '138 8888 8888',
        avatar: '👤',
        isLoggedIn: true,
        isGuest: false,
        riskProfile: '中',
        riskScore: 65,
        riskStatus: '已完成',
        watchList: ['1', '4'], // Remote watchList
        lastLogin: new Date().toISOString(),
        sessionToken: 'jwt_secure_v2',
        syncStatus: '已同步',
        version: 'v2.4.0',
        recommendationEnabled: true,
        pushSettings: {
          globalEnabled: true,
          items: [
            { type: 'price', label: '价格异动', enabled: true, config: { price_change_pct: 3.5 } },
            { type: 'report', label: '研报更新', enabled: true, config: { options: ['全行业'] } },
            { type: 'notice', label: '关注股票公告', enabled: false, config: {} },
          ]
        }
      };

      // MERGE LOCAL TO CLOUD
      if (guestData) {
        // Merge follow list (limit 50, remote priority - though here we just combine and dedupe)
        const combinedWatchList = [...new Set([...authenticatedUser.watchList, ...guestData.watchList])].slice(0, 50);
        authenticatedUser.watchList = combinedWatchList;
        
        // Merge behavioral data
        authenticatedUser.behavioralData = {
          recentStocks: [...new Set([...(authenticatedUser.behavioralData?.recentStocks || []), ...(guestData.behavioralData?.recentStocks || [])])].slice(0, 50),
          tempTags: [...new Set([...(authenticatedUser.behavioralData?.tempTags || []), ...(guestData.behavioralData?.tempTags || [])])]
        };
      }

      setUser(authenticatedUser);
      localStorage.removeItem('GUEST_PROTOCOL_STATE');
      setActiveTab('home');
      showToast('欢迎回来，已为您同步资产偏好', 'success');
    }
  };

  const handleLogout = () => {
    // PURGE SENSITIVE DATA
    localStorage.removeItem('GUEST_PROTOCOL_STATE');
    const wasRealUser = !user?.isGuest;
    setUser(null);
    setActiveTab('home'); // Reset tab for when they log in again
    if (wasRealUser) {
      setLoginMessage('您已成功退出登录');
      showToast('已安全退出', 'success');
    } else {
      showToast('已返回登录页', 'info');
    }
  };

  const handleWatchListChange = (stockId: string) => {
    if (!user) return;
    const isFollowing = user.watchList.includes(stockId);
    let newWatchList = [...user.watchList];
    if (isFollowing) {
      newWatchList = newWatchList.filter(id => id !== stockId);
    } else {
      newWatchList.push(stockId);
    }
    setUser({ ...user, watchList: newWatchList, syncStatus: '正在同步' });
    
    // Simulate cloud sync
    setTimeout(() => {
      setUser(u => u ? { ...u, syncStatus: '已同步' } : null);
    }, 800);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto bg-bg min-h-screen relative font-sans text-text flex flex-col items-center justify-center">
         <AnimatePresence>
           {toast && <Toast message={toast.message} type={toast.type} />}
         </AnimatePresence>
         {loginMessage && (
           <motion.div 
             initial={{ opacity: 0, y: -20 }}
             animate={{ opacity: 1, y: 0 }}
             className="mb-8 p-4 bg-rise/10 border border-rise/20 rounded-xl flex items-center gap-3 w-[85%] max-w-[340px] shadow-sm"
           >
             <div className="w-2 h-2 bg-rise rounded-full animate-pulse shadow-[0_0_8px_rgba(0,177,93,0.5)]" />
             <span className="text-[11px] font-bold text-rise tracking-tight">{loginMessage}</span>
           </motion.div>
         )}
         <LoginView onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-bg min-h-screen relative font-sans text-text">
      <AnimatePresence mode="wait">
        {toast && <Toast message={toast.message} type={toast.type} />}
        {selectedStock ? (
          <motion.div
            key="details"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-0 z-50 bg-bg"
          >
            <StockDetailPage 
              stock={selectedStock} 
              onBack={() => setSelectedStock(null)} 
              user={user}
              onAuthTrigger={() => setUser(null)}
              onWatchListChange={handleWatchListChange}
            />
          </motion.div>
        ) : selectedEdu ? (
          <motion.div
            key="edu-details"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-0 z-50 bg-bg"
          >
            <EduDetailPage 
              content={selectedEdu}
              onBack={() => setSelectedEdu(null)}
              onSelect={(c) => setSelectedEdu(c)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="tabs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {activeTab === 'home' && (
              <>
                <HomePage onSelectStock={handleSelectStock} user={user} />
                {user.isGuest && (
                  <div className="px-6 pb-24">
                    <div className="bg-primary/5 border border-primary/20 p-5 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="text-[10px] text-primary">
                          <p className="font-bold uppercase tracking-widest mb-1">SESSION: GUEST_MODE</p>
                          <p className="opacity-80 font-medium">完成登录以同步自选与风险偏好。</p>
                      </div>
                      <button onClick={() => setUser(null)} className="text-[10px] bg-primary text-white px-4 py-2 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-transform">前往登录</button>
                    </div>
                  </div>
                )}
              </>
            )}
            {activeTab === 'edu' && (
              <div className="p-8 pt-16 relative min-h-screen bg-bg">
                 <h1 className="text-2xl font-bold tracking-tight text-text mb-6">投教协议</h1>
                 <div className="space-y-4">
                   {MOCK_EDU.map(item => (
                     <div 
                       key={item.id} 
                       onClick={() => setSelectedEdu(item)}
                       className="bg-card rounded-xl border border-border shadow-sm p-6 active:scale-95 transition-transform cursor-pointer"
                     >
                       <div className="text-3xl mb-4 p-3 bg-bg w-fit rounded-xl border border-border/50">{item.icon}</div>
                       <h3 className="font-bold text-text text-base">{item.title}</h3>
                       <p className="text-[11px] text-subtext mt-2 leading-relaxed">{item.desc}</p>
                       <div className="mt-4 flex">
                         <span className="badge-technical">{item.category}</span>
                       </div>
                     </div>
                   ))}
                 </div>
              </div>
            )}
            {activeTab === 'alert' && (
              <div className="p-8 pt-12 bg-bg min-h-screen">
                 <div className="flex items-center justify-between mb-8">
                    <div>
                      <h1 className="text-2xl font-bold text-text">异动订阅</h1>
                      <p className="text-[10px] font-bold text-primary mt-1 uppercase tracking-widest">LIVE DATA FEED</p>
                    </div>
                    <span className="px-3 py-1 bg-fall/10 text-fall text-[9px] font-bold rounded-full border border-fall/20 animate-pulse">在线率: 99.9%</span>
                 </div>
                 <div className="space-y-4">
                   {MOCK_ALERTS.map(alert => (
                     <div key={alert.id} className="bg-card rounded-xl border border-border shadow-sm border-l-4 border-l-fall p-5">
                       <div className="flex justify-between items-start mb-2">
                         <span className="text-sm font-bold text-text uppercase tracking-tight">{alert.title}</span>
                         <code className="text-[10px] text-subtext font-mono">{alert.time}</code>
                       </div>
                       <p className="text-[11px] text-subtext mb-4 leading-relaxed font-medium">{alert.desc}</p>
                       {alert.analysis && (
                         <div className="bg-text p-4 rounded-xl text-white">
                           <div className="flex items-center gap-2 mb-2">
                              <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                              <span className="text-[9px] font-black uppercase tracking-widest text-primary">深度逻辑扫描</span>
                           </div>
                           <p className="text-[10px] text-white/60 font-medium leading-relaxed">{alert.analysis}</p>
                         </div>
                       )}
                     </div>
                   ))}
                 </div>
              </div>
            )}
            {activeTab === 'me' && (
              <div className="pb-24 bg-bg min-h-screen">
                <AnimatePresence mode="wait">
                  {meSubView === 'assessment' && (
                    <motion.div key="assessment" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="absolute inset-0 z-[60]">
                      <RiskAssessmentView 
                        onBack={() => setMeSubView('main')}
                        onComplete={(level, score) => {
                          setUser(u => u ? { ...u, riskProfile: level, riskScore: score, riskStatus: '已完成', syncStatus: '正在同步' } : null);
                          setMeSubView('main');
                          setTimeout(() => {
                            setUser(u => u ? { ...u, syncStatus: '已同步' } : null);
                            showToast(`评估已同步：状态 "${level}"`, 'success');
                          }, 1000);
                        }}
                      />
                    </motion.div>
                  )}
                  {meSubView === 'push' && (
                    <motion.div key="push" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="absolute inset-0 z-[60]">
                      <PushSettingsView 
                        user={user!} 
                        onBack={() => setMeSubView('main')}
                        onUpdate={(settings) => {
                          setUser(u => u ? { ...u, pushSettings: settings, syncStatus: '正在同步' } : null);
                          setTimeout(() => {
                            setUser(u => u ? { ...u, syncStatus: '已同步' } : null);
                          }, 1000);
                        }}
                      />
                    </motion.div>
                  )}
                  {meSubView === 'main' && (
                    <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {/* Header */}
                      <div className="bg-primary px-6 pt-16 pb-12 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl pointer-events-none" />
                        <motion.div 
                          whileHover={{ scale: 1.05 }}
                          className="w-20 h-20 bg-white rounded-full mx-auto mb-4 border-4 border-white/20 flex items-center justify-center text-3xl shadow-xl overflow-hidden"
                        >
                          {user.avatar || '👤'}
                        </motion.div>
                        <h2 className="text-xl font-bold tracking-tight mb-1">
                          {user.isGuest ? '游客模式' : user.name}
                        </h2>
                        <p className="text-xs opacity-70 font-mono tracking-wider">
                          {user.mobile || 'TERMINAL_NOT_BOUND'}
                        </p>
                      </div>

                      <div className="px-5 -mt-6 relative z-10 space-y-4">
                        {/* Status Card */}
                        <div className="bg-card rounded-2xl p-4 shadow-xl shadow-primary/5 border border-border flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-subtext uppercase tracking-widest leading-none mb-1">同步状态</span>
                            <span className="text-xs font-bold text-text">{user.syncStatus}</span>
                          </div>
                          <div className={`w-2 h-2 rounded-full ${user.syncStatus === '已同步' ? 'bg-rise shadow-[0_0_8px_rgba(0,177,93,0.5)]' : 'bg-fall animate-pulse'}`} />
                        </div>

                        {/* Watchlist Section */}
                        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
                          <div className="px-5 py-4 border-b border-bg flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">自选资产</span>
                            <span className="text-[10px] font-mono text-subtext font-bold">{user.watchList.length} UNITS</span>
                          </div>
                          <div className="divide-y divide-bg">
                            {user.watchList.length > 0 ? (
                              user.watchList.map(stockId => {
                                const stock = MOCK_STOCKS.find(s => s.id === stockId);
                                if (!stock) return null;
                                return (
                                  <div key={stockId} className="px-5 py-4 flex justify-between items-center active:bg-bg transition-colors cursor-pointer" onClick={() => setSelectedStock(stock)}>
                                    <div className="flex flex-col">
                                      <span className="text-sm font-bold text-text">{stock.name}</span>
                                      <code className="text-[10px] text-subtext font-mono font-bold uppercase">{stock.code}</code>
                                    </div>
                                    <div className="flex items-center gap-4">
                                      <div className="text-right">
                                        <div className="text-sm font-black font-mono text-text">{stock.price.toFixed(2)}</div>
                                        <div className={`text-[9px] font-bold ${stock.change >= 0 ? 'text-rise' : 'text-fall'}`}>
                                          {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                                        </div>
                                      </div>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleWatchListChange(stockId); }}
                                        className="p-2 text-border hover:text-fall transition-colors"
                                      >
                                        <ChevronLeft size={16} className="rotate-0" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="p-8 text-center bg-bg/30">
                                <p className="text-xs text-subtext font-medium italic">自选池为空</p>
                                <button 
                                  onClick={() => setActiveTab('home')}
                                  className="mt-2 text-[10px] font-bold text-primary uppercase tracking-widest underline"
                                >
                                  发现投资机会
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Settings Group */}
                        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden divide-y divide-bg">
                          <div 
                            onClick={() => {
                              if (user.isGuest) {
                                handleLogout();
                              } else {
                                setMeSubView('assessment');
                              }
                            }}
                            className="p-5 flex justify-between items-center active:bg-bg transition-colors cursor-pointer"
                          >
                            <span className="text-sm font-bold text-text">风险偏好测评</span>
                            <div className="flex items-center gap-2 text-xs text-subtext font-bold">
                              <span className={`px-2 py-0.5 rounded text-[10px] ${user.riskStatus === '已完成' ? 'bg-primary/10 text-primary' : 'bg-neutral/10 text-neutral'}`}>
                                 {user.riskStatus}
                              </span>
                              {user.riskProfile} <ChevronLeft size={16} className="rotate-180 text-border" />
                            </div>
                          </div>

                          <div 
                            onClick={() => {
                              if (user.isGuest) {
                                handleLogout();
                              } else {
                                setMeSubView('push');
                              }
                            }}
                            className="p-5 flex justify-between items-center active:bg-bg transition-colors cursor-pointer"
                          >
                            <span className="text-sm font-bold text-text">推送通知设置</span>
                            <div className="flex items-center gap-2 text-xs text-subtext font-bold">
                              {user.pushSettings.globalEnabled ? '已开启' : '已关闭'} <ChevronLeft size={16} className="rotate-180 text-border" />
                            </div>
                          </div>
                        </div>

                        {/* System Group */}
                        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden divide-y divide-bg">
                          <div className="p-5 flex justify-between items-center active:bg-bg transition-colors cursor-pointer">
                            <span className="text-sm font-bold text-text">帮助与协议</span>
                            <ChevronLeft size={16} className="rotate-180 text-border" />
                          </div>

                          <div className="p-5 flex justify-between items-center">
                            <span className="text-sm font-bold text-text">系统版本</span>
                            <span className="text-xs font-bold text-subtext font-mono tracking-tight">{user.version}</span>
                          </div>
                        </div>

                        {/* Logout */}
                        <div className="py-6">
                          <Button 
                            type={user.isGuest ? "primary" : "secondary"}
                            onClick={handleLogout}
                            className={`w-full py-4 !rounded-2xl !text-xs !tracking-[0.2em] uppercase font-black ${!user.isGuest ? '!text-fall !border-fall/20 hover:!bg-fall/5' : ''}`}
                          >
                            {user.isGuest ? '去登录' : '退出登录'}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
