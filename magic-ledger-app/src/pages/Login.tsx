import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useAuth } from '../App';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        bodyData: { username, password }
      });
      
      login(data.access_token);
      navigate('/');
    } catch (err: any) {
      setError(err.message || '登入失敗，請檢查帳號密碼');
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
      }}>家庭透明化記帳系統 MVP</p>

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
        }}>登入帳號</h2>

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
              placeholder="請輸入使用者名稱"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '8px'
            }}>密碼</label>
            <input
              type="password"
              className="glass-input"
              placeholder="請輸入密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? '登入中...' : '進入魔法世界'}
          </button>
        </form>

        <p style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '13px',
          color: 'var(--text-secondary)'
        }}>
          還沒有帳號嗎？{' '}
          <Link to="/register" style={{
            color: '#c084fc',
            textDecoration: 'none',
            fontWeight: 600
          }}>
            註冊新帳號
          </Link>
        </p>
      </div>
    </div>
  );
}
