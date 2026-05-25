import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../App';

export default function Dashboard() {
  const { household } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // 記帳表單狀態
  const [amountStr, setAmountStr] = useState('0');
  const [isExpense, setIsExpense] = useState(true); // 支出 (預設) 或 收入
  const [category, setCategory] = useState('餐飲');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isPublic, setIsPublic] = useState(true); // 公帳 (預設) 或 私帳

  // 內建支出類別
  const categories = ['餐飲', '交通', '娛樂', '購物', '居住', '醫療', '教育', '其他'];

  const fetchTransactions = async () => {
    setLoadingList(true);
    try {
      const data = await apiFetch('/transactions');
      setTransactions(data);
    } catch (err: any) {
      console.error('無法載入交易清單', err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // 虛擬鍵盤點擊處理
  const handleKeyPress = (key: string) => {
    setError('');
    setSuccess(false);
    if (key === 'C') {
      setAmountStr('0');
    } else if (key === '⌫') {
      if (amountStr.length <= 1) {
        setAmountStr('0');
      } else {
        setAmountStr(amountStr.slice(0, -1));
      }
    } else if (key === '.') {
      if (!amountStr.includes('.')) {
        setAmountStr(amountStr + '.');
      }
    } else {
      // 輸入數字
      if (amountStr === '0') {
        setAmountStr(key);
      } else {
        // 限制小數點後最多兩位
        const parts = amountStr.split('.');
        if (parts[1] && parts[1].length >= 2) return;
        // 限制整數長度
        if (!parts[1] && parts[0].length >= 8 && key !== '.') return;
        setAmountStr(amountStr + key);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const val = parseFloat(amountStr);
    if (isNaN(val) || val <= 0) {
      setError('請輸入大於 0 的有效金額');
      return;
    }

    setSubmitLoading(true);

    // 根據支出/收入屬性，支出為負數，收入為正數 (SDD 規範)
    const finalAmount = isExpense ? -val : val;

    try {
      await apiFetch('/transactions', {
        method: 'POST',
        bodyData: {
          amount: finalAmount,
          category,
          description: description.trim() || undefined,
          date,
          is_public: isPublic
        }
      });

      // 成功新增，重設表單
      setAmountStr('0');
      setDescription('');
      setSuccess(true);
      
      // 重新載入列表
      await fetchTransactions();
    } catch (err: any) {
      setError(err.message || '記帳失敗');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '1000px',
      margin: '0 auto',
      padding: '24px 20px 100px 20px',
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '24px',
    }}>
      {/* 1. 家庭資訊看板 */}
      <div className="glass-panel" style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        background: 'linear-gradient(135deg, rgba(20, 16, 38, 0.8) 0%, rgba(139, 92, 246, 0.05) 100%)'
      }}>
        <div>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>目前家庭群組</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: '800', marginTop: '2px' }}>
            🏰 {household?.name}
          </h2>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '11px', display: 'block', color: 'var(--text-muted)' }}>家庭邀請碼</span>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '16px', letterSpacing: '1px', color: '#22d3ee' }}>
              {household?.invite_code}
            </strong>
          </div>
          <button
            onClick={() => {
              if (household?.invite_code) {
                navigator.clipboard.writeText(household.invite_code);
                alert('邀請碼已複製！快發送給家人吧🪄');
              }
            }}
            style={{
              background: 'var(--color-primary)',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
              padding: '6px 10px',
              fontWeight: '600'
            }}
          >
            複製
          </button>
        </div>
      </div>

      {/* 2. 主功能區：手動記帳 (左) 與 交易明細 (右) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px',
      }} className="responsive-grid">
        <style>{`
          @media (min-width: 800px) {
            .responsive-grid {
              grid-template-columns: 450px 1fr !important;
            }
          }
        `}</style>
        
        {/* 手動記帳面板 */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', fontFamily: 'var(--font-display)' }}>🪄 快速記帳</h3>
          
          {error && <div style={{ color: 'var(--color-danger)', fontSize: '13px', background: 'rgba(244,63,94,0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(244,63,94,0.2)' }}>⚠️ {error}</div>}
          {success && <div style={{ color: 'var(--color-success)', fontSize: '13px', background: 'rgba(16,185,129,0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>🎉 成功記入帳本！</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 支出/收入切換 & 公私帳切換 */}
            <div style={{ display: 'flex', gap: '12px' }}>
              {/* 支出/收入 */}
              <div style={{
                flex: 1,
                display: 'flex',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '3px'
              }}>
                <button
                  type="button"
                  onClick={() => setIsExpense(true)}
                  style={{
                    flex: 1,
                    background: isExpense ? 'var(--color-danger)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '8px 0',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  支出
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpense(false)}
                  style={{
                    flex: 1,
                    background: !isExpense ? 'var(--color-success)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '8px 0',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  收入
                </button>
              </div>

              {/* 公私帳 */}
              <div style={{
                flex: 1,
                display: 'flex',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '3px'
              }}>
                <button
                  type="button"
                  onClick={() => setIsPublic(true)}
                  style={{
                    flex: 1,
                    background: isPublic ? 'var(--color-primary)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '8px 0',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  公帳
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  style={{
                    flex: 1,
                    background: !isPublic ? 'var(--color-warning)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '8px 0',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  私帳 🔒
                </button>
              </div>
            </div>

            {/* 金額顯示框 (唯讀，由虛擬鍵盤輸入) */}
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '24px',
                fontWeight: 'bold',
                color: isExpense ? 'var(--color-danger)' : 'var(--color-success)'
              }}>
                {isExpense ? '-' : '+'} $
              </span>
              <input
                type="text"
                className="glass-input"
                style={{
                  fontSize: '28px',
                  fontWeight: 'bold',
                  paddingLeft: '48px',
                  textAlign: 'right',
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '1px'
                }}
                value={amountStr}
                readOnly
              />
            </div>

            {/* 自定義虛擬鍵盤 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '8px',
              background: 'rgba(255, 255, 255, 0.02)',
              padding: '10px',
              borderRadius: '16px',
              border: '1px solid var(--glass-border)'
            }}>
              {['7', '8', '9', 'C', '4', '5', '6', '⌫', '1', '2', '3', '.', '0'].map((btn) => {
                // '0' 按鈕跨兩格
                const isZero = btn === '0';
                return (
                  <button
                    key={btn}
                    type="button"
                    onClick={() => handleKeyPress(btn)}
                    style={{
                      gridColumn: isZero ? 'span 2' : 'span 1',
                      background: btn === 'C' || btn === '⌫' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(20, 16, 38, 0.8)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '10px',
                      color: btn === 'C' ? 'var(--color-danger)' : btn === '⌫' ? 'var(--color-warning)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: '18px',
                      fontWeight: '600',
                      fontFamily: 'var(--font-display)',
                      padding: '12px 0',
                      transition: 'all 0.1s ease',
                      outline: 'none'
                    }}
                    onMouseDown={(e) => e.preventDefault()} // 防止 input 失去焦點
                  >
                    {btn}
                  </button>
                );
              })}
              
              <button
                type="submit"
                disabled={submitLoading}
                style={{
                  gridColumn: 'span 2',
                  background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  padding: '12px 0',
                  boxShadow: '0 4px 10px rgba(139, 92, 246, 0.3)'
                }}
              >
                {submitLoading ? '記錄中...' : '🪄 記入帳本'}
              </button>
            </div>

            {/* 類別與備註 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>分類</label>
                <select
                  className="glass-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ appearance: 'none', cursor: 'pointer' }}
                >
                  {categories.map(cat => <option key={cat} value={cat} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>日期</label>
                <input
                  type="date"
                  className="glass-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>備註描述 (選填)</label>
              <input
                type="text"
                className="glass-input"
                placeholder="例如：晚餐麥當勞、買生活用品"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </form>
        </div>

        {/* 交易明細清單 */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', fontFamily: 'var(--font-display)' }}>📊 收支明細</h3>
            <button
              onClick={fetchTransactions}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#22d3ee',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500'
              }}
            >
              🔄 重新整理
            </button>
          </div>

          {loadingList ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>載入交易明細中...</span>
            </div>
          ) : transactions.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1, gap: '8px' }}>
              <span style={{ fontSize: '24px' }}>📖</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>目前尚無交易明細，動動手指記下第一筆吧！</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '520px', paddingRight: '4px' }}>
              {transactions.map((t) => {
                const amt = parseFloat(t.amount);
                const isExpenseItem = amt < 0;
                
                return (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: t.is_public ? 'rgba(255, 255, 255, 0.02)' : 'rgba(245, 158, 11, 0.03)',
                      border: t.is_public ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(245, 158, 11, 0.15)',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: '8px',
                        padding: '6px 10px',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--text-secondary)'
                      }}>
                        {t.category}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: '500' }}>
                            {t.description || t.category}
                          </span>
                          {!t.is_public && (
                            <span style={{
                              background: 'rgba(245, 158, 11, 0.1)',
                              color: 'var(--color-warning)',
                              fontSize: '10px',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: '600'
                            }}>
                              私帳🔒
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {t.date} · 記錄者: {t.username}
                        </span>
                      </div>
                    </div>

                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '16px',
                      fontWeight: '700',
                      color: isExpenseItem ? 'var(--color-danger)' : 'var(--color-success)'
                    }}>
                      {isExpenseItem ? '-' : '+'} ${Math.abs(amt).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
