import { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { apiFetch } from './utils/api';
import Login from './pages/Login';
import Register from './pages/Register';
import HouseholdSetup from './pages/HouseholdSetup';
import Dashboard from './pages/Dashboard';
import AIScanner from './pages/AIScanner';
import Reports from './pages/Reports';

// 建立全局狀態 Context
interface AuthContextType {
  token: string | null;
  household: any | null;
  isLoading: boolean;
  login: (token: str) => void;
  logout: () => void;
  refreshHousehold: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// 驗證路由：阻擋未登入或未設定家庭的使用者
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, household, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0a0712' }}>
        <div style={{ color: '#8b5cf6', fontSize: '18px', fontFamily: 'Outfit', fontWeight: 'bold' }}>載入魔法記帳本中...</div>
      </div>
    );
  }

  // 1. 未登入，導向登入頁
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // 2. 已登入但無家庭，且目前不在家庭設定頁，強制導向設定頁
  if (!household && location.pathname !== '/household-setup') {
    return <Navigate to="/household-setup" replace />;
  }

  // 3. 已有家庭但想強入設定頁，導回主面板
  if (household && location.pathname === '/household-setup') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// 全域導覽列組件 (適合行動端與桌面的懸浮磨砂玻璃 Navbar)
const Navigation = () => {
  const { household, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!household) return null;

  const navItems = [
    { path: '/', label: '🔮 主控台' },
    { path: '/scanner', label: '📸 拍照辨識' },
    { path: '/reports', label: '📊 報表中心' },
  ];

  return (
    <nav className="glass-nav" style={{
      position: 'fixed',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 16px',
      background: 'rgba(20, 16, 38, 0.75)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '40px',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      width: 'calc(100% - 32px)',
      maxWidth: '500px'
    }}>
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1,
              background: isActive ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)' : 'transparent',
              border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
              borderRadius: '24px',
              color: isActive ? '#f3f1f6' : '#9e9aa8',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: '14px',
              fontWeight: isActive ? '600' : '400',
              padding: '10px 12px',
              textAlign: 'center',
              transition: 'all 0.2s ease',
              outline: 'none'
            }}
          >
            {item.label}
          </button>
        );
      })}
      
      <button
        onClick={logout}
        style={{
          background: 'rgba(244, 63, 94, 0.1)',
          border: '1px solid rgba(244, 63, 94, 0.2)',
          borderRadius: '24px',
          color: '#f43f5e',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: '500',
          padding: '10px 14px',
          transition: 'all 0.2s ease'
        }}
      >
        登出
      </button>
    </nav>
  );
};

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('magic_ledger_token'));
  const [household, setHousehold] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 取得目前家庭資訊
  const refreshHousehold = async () => {
    if (!token) {
      setHousehold(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await apiFetch('/households/me');
      setHousehold(data);
    } catch (err: any) {
      // 找不到家庭 (404) 或其他錯誤
      setHousehold(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshHousehold();
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem('magic_ledger_token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('magic_ledger_token');
    setToken(null);
    setHousehold(null);
  };

  return (
    <AuthContext.Provider value={{ token, household, isLoading, login, logout, refreshHousehold }}>
      <HashRouter>
        <div style={{ paddingBottom: household ? '100px' : '0px', minHeight: '100vh' }}>
          <Routes>
            {/* 公開路由 */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* 受保護路由 */}
            <Route path="/household-setup" element={
              <ProtectedRoute>
                <HouseholdSetup />
              </ProtectedRoute>
            } />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/scanner" element={
              <ProtectedRoute>
                <AIScanner />
              </ProtectedRoute>
            } />

            <Route path="/reports" element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } />

            {/* 預設路由 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <Navigation />
        </div>
      </HashRouter>
    </AuthContext.Provider>
  );
}
