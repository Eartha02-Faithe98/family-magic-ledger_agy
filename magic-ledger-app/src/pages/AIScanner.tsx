import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';

export default function AIScanner() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ocrSuccess, setOcrSuccess] = useState(false);
  
  // OCR 結果編輯狀態
  const [amount, setAmount] = useState('0');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('餐飲');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [rawText, setRawText] = useState('');
  const [isExpense, setIsExpense] = useState(true); // 預設辨識結果為支出

  const categories = ['餐飲', '交通', '娛樂', '購物', '居住', '醫療', '教育', '其他'];
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setOcrSuccess(false);
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('請先選擇一張收據或發票照片');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const data = await apiFetch('/ocr/upload', {
        method: 'POST',
        bodyData: formData
      });

      // 填充辨識結果
      setAmount(data.amount ? Math.abs(parseFloat(data.amount)).toString() : '0');
      setDate(data.date || new Date().toISOString().split('T')[0]);
      setRawText(data.raw_text || '');
      setOcrSuccess(true);
    } catch (err: any) {
      setError(err.message || '辨識發生錯誤，請重試或手動輸入');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError('金額必須大於 0');
      return;
    }

    setLoading(true);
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
      // 成功後跳回主控台
      navigate('/');
    } catch (err: any) {
      setError(err.message || '儲存帳務失敗');
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '850px',
      margin: '0 auto',
      padding: '24px 20px 100px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      {/* 標題 */}
      <div>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '28px',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #c084fc 0%, #22d3ee 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '4px'
        }}>
          📸 AI 拍照辨識
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
          上傳您的發票或收據，魔法 OCR 將自動幫您填寫日期與金額。
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px'
      }} className="scanner-grid">
        <style>{`
          @media (min-width: 768px) {
            .scanner-grid {
              grid-template-columns: 1fr 1fr !important;
            }
          }
        `}</style>

        {/* 1. 圖片上傳區 */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600' }}>1. 上傳收據</h3>
          
          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              border: '2px dashed var(--glass-border)',
              borderRadius: '16px',
              padding: '30px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              position: 'relative',
              background: 'rgba(255, 255, 255, 0.01)',
              transition: 'var(--transition-smooth)'
            }} onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
               onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer'
                }}
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="收據預覽"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '220px',
                    borderRadius: '10px',
                    objectFit: 'contain'
                  }}
                />
              ) : (
                <div>
                  <span style={{ fontSize: '40px', display: 'block', marginBottom: '8px' }}>📂</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    點擊或拖曳收據照片至此
                  </span>
                  <span style={{ fontSize: '11px', display: 'block', color: 'var(--text-muted)', marginTop: '4px' }}>
                    支援 JPG, PNG, BMP, WEBP 格式
                  </span>
                </div>
              )}
            </div>

            {selectedFile && (
              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={loading}
              >
                {loading ? '🔮 魔法辨識中...' : '⚡ 開始 AI 辨識'}
              </button>
            )}
          </form>

          {error && (
            <div style={{
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              borderRadius: '12px',
              color: 'var(--color-danger)',
              fontSize: '13px',
              padding: '12px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* 辨識原文字幕顯示 (加強科技感) */}
          {rawText && (
            <div style={{ marginTop: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>OCR 辨識文本片段</span>
              <pre style={{
                background: 'rgba(0, 0, 0, 0.3)',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                maxHeight: '120px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                border: '1px solid var(--glass-border)'
              }}>
                {rawText}
              </pre>
            </div>
          )}
        </div>

        {/* 2. 辨識結果編輯確認區 */}
        <div className="glass-panel" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          opacity: ocrSuccess ? 1 : 0.5,
          pointerEvents: ocrSuccess ? 'auto' : 'none',
          transition: 'all 0.3s ease'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
            2. 確認並編輯帳務
          </h3>

          {!ocrSuccess && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minHeight: '200px',
              color: 'var(--text-muted)',
              fontSize: '14px',
              textAlign: 'center'
            }}>
              請先在上傳區域點擊「開始 AI 辨識」<br/>辨識完成後將於此處帶入資料🪄
            </div>
          )}

          {ocrSuccess && (
            <form onSubmit={handleConfirmSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                {/* 支出或收入 */}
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

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  辨識金額
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="glass-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  style={{ fontSize: '18px', fontWeight: 'bold' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>分類</label>
                  <select
                    className="glass-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ cursor: 'pointer' }}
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
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  帳目備註 (選填)
                </label>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="例如：家樂福發票、計程車收據"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{
                  width: '100%',
                  marginTop: '10px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                }}
                disabled={loading}
              >
                {loading ? '正在寫入帳本...' : '✅ 確認並寫入帳本'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
