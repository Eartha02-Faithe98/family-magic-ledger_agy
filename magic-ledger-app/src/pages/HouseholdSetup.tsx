import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useAuth } from '../App';

export default function HouseholdSetup() {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  const [householdName, setHouseholdName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { refreshHousehold, logout } = useAuth();
  const navigate = useNavigate();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiFetch('/households', {
        method: 'POST',
        bodyData: { name: householdName }
      });
      // 成功後重新整理全域狀態的家庭資訊
      await refreshHousehold();
      navigate('/');
    } catch (err: any) {
      setError(err.message || '建立家庭失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (inviteCode.trim().length !== 8) {
      setError('邀請碼必須為 8 位英數字');
      return;
    }

    setLoading(true);

    try {
      await apiFetch(`/households/join/${inviteCode.trim().toUpperCase()}`, {
        method: 'POST'
      });
      // 成功後重新整理全域狀態的家庭資訊
      await refreshHousehold();
      navigate('/');
    } catch (err: any) {
      setError(err.message || '加入家庭失敗，請確認邀請碼是否正確');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '20px',
    }}>
      <div style={{ fontSize: '48px', marginBottom: '8px' }}>🏰</div>
      <h1 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '28px',
        fontWeight: 800,
        marginBottom: '8px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, #c084fc 0%, #22d3ee 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>建立或加入家庭</h1>
      <p style={{
        color: 'var(--text-secondary)',
        fontSize: '14px',
        marginBottom: '32px',
        textAlign: 'center'
      }}>透明記帳需要從建立一個共同的家庭帳本開始</p>

      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '32px'
      }}>
        {/* Tab 切換器 */}
        <div style={{
          display: 'flex',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          padding: '4px',
          marginBottom: '28px'
        }}>
          <button
            onClick={() => { setActiveTab('create'); setError(''); }}
            style={{
              flex: 1,
              background: activeTab === 'create' ? 'var(--color-primary)' : 'transparent',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
              padding: '10px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '14px',
              transition: 'all 0.2s ease',
              outline: 'none'
            }}
          >
            🏰 建立新家庭
          </button>
          <button
            onClick={() => { setActiveTab('join'); setError(''); }}
            style={{
              flex: 1,
              background: activeTab === 'join' ? 'var(--color-secondary)' : 'transparent',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
              padding: '10px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '14px',
              transition: 'all 0.2s ease',
              outline: 'none'
            }}
          >
            🔑 加入現有家庭
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.2)',
            borderRadius: '12px',
            color: 'var(--color-danger)',
            fontSize: '14px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            ⚠️ {error}
          </div>
        )}

        {activeTab === 'create' ? (
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                marginBottom: '8px'
              }}>家庭群組名稱</label>
              <input
                type="text"
                className="glass-input"
                placeholder="例如：我們這一家、魔法城堡"
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                required
              />
            </div>
            
            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? '正在建立...' : '建立家庭並啟用帳本'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                marginBottom: '8px'
              }}>家庭邀請碼 (8 位英數字)</label>
              <input
                type="text"
                className="glass-input"
                placeholder="請輸入大寫的 8 位數邀請碼"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                maxLength={8}
                required
              />
            </div>
            
            <button
              type="submit"
              className="btn-primary"
              style={{
                width: '100%',
                marginTop: '8px',
                background: 'linear-gradient(135deg, var(--color-secondary) 0%, #0891b2 100%)',
                boxShadow: '0 4px 15px var(--color-secondary-glow)'
              }}
              disabled={loading}
            >
              {loading ? '正在加入...' : '輸入代碼並加入'}
            </button>
          </form>
        )}

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <button
            onClick={logout}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '13px',
              textDecoration: 'underline'
            }}
          >
            登出此帳號
          </button>
        </div>
      </div>
    </div>
  );
}
