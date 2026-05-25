import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useAuth } from '../App';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('兩次輸入的密碼不一致');
      return;
    }

    setLoading(true);

    try {
      // 1. 註冊帳號
      await apiFetch('/auth/register', {
        method: 'POST',
        bodyData: { username, password }
      });

      setSuccess(true);
      
      // 2. 自動登入以提供流暢體驗
      const loginData = await apiFetch('/auth/login', {
        method: 'POST',
        bodyData: { username, password }
      });
      
      setTimeout(() => {
        login(loginData.access_token);
        navigate('/household-setup');
      }, 1500);

    } catch (err: any) {
      setError(err.message || '註冊失敗，使用者帳號可能已被使用');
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
      <div className="float-animation" style={{
        fontSize: '48px',
        marginBottom: '8px',
        textAlign: 'center'
      }}>🪄</div>
      <h1 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '32px',
        fontWeight: 800,
        letterSpacing: '-0.5px',
        marginBottom: '8px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, #c084fc 0%, #22d3ee 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>魔法記帳本</h1>
      <p style={{
        color: 'var(--text-secondary)',
        fontSize: '14px',
        marginBottom: '32px',
        textAlign: 'center'
      }}>建立您的專屬透明帳本</p>

      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '400px',
        padding: '32px'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 600,
          marginBottom: '24px',
          fontFamily: 'var(--font-display)'
        }}>註冊帳號</h2>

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

        {success && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '12px',
            color: 'var(--color-success)',
            fontSize: '14px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            🎉 註冊成功！正在為您開啟魔法大門...
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '8px'
            }}>使用者帳號</label>
            <input
              type="text"
              className="glass-input"
              placeholder="請設定登入帳號"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={success}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '8px'
            }}>設定密碼</label>
            <input
              type="password"
              className="glass-input"
              placeholder="請輸入密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={success}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '8px'
            }}>確認密碼</label>
            <input
              type="password"
              className="glass-input"
              placeholder="請再次輸入密碼"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={success}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading || success}
          >
            {loading ? '註冊中...' : '開始註冊'}
          </button>
        </form>

        <p style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '13px',
          color: 'var(--text-secondary)'
        }}>
          已經有帳號了嗎？{' '}
          <Link to="/login" style={{
            color: '#22d3ee',
            textDecoration: 'none',
            fontWeight: 600
          }}>
            返回登入
          </Link>
        </p>
      </div>
    </div>
  );
}
