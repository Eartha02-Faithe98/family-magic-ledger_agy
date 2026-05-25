import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

interface CategorySummary {
  category: string;
  total: string;
  percentage: number;
}

interface ReportData {
  total_expense: string;
  categories: CategorySummary[];
}

export default function Reports() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/reports/summary');
      setReport(data);
    } catch (err) {
      console.error('無法載入報表數據', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  // 用於類別進度條的漸層配色方案
  const getProgressColor = (index: number) => {
    const gradients = [
      'linear-gradient(90deg, #8b5cf6 0%, #a78bfa 100%)', // 紫色
      'linear-gradient(90deg, #06b6d4 0%, #22d3ee 100%)', // 青色
      'linear-gradient(90deg, #10b981 0%, #34d399 100%)', // 綠色
      'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)', // 黃色
      'linear-gradient(90deg, #f43f5e 0%, #fb7185 100%)'  // 紅色
    ];
    return gradients[index % gradients.length];
  };

  const getGlowColor = (index: number) => {
    const glows = [
      'rgba(139, 92, 246, 0.3)',
      'rgba(6, 182, 212, 0.3)',
      'rgba(16, 185, 129, 0.3)',
      'rgba(245, 158, 11, 0.3)',
      'rgba(244, 63, 94, 0.3)'
    ];
    return glows[index % glows.length];
  };

  return (
    <div style={{
      maxWidth: '650px',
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
          📊 支出報表中心
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
          分析家庭與個人交易中的支出佔比與結構 (不計收入)
        </p>
      </div>

      {loading ? (
        <div className="glass-panel" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>載入報表分析中...</span>
        </div>
      ) : !report || parseFloat(report.total_expense) === 0 ? (
        <div className="glass-panel" style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '300px',
          gap: '12px'
        }}>
          <span style={{ fontSize: '36px' }}>📉</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>
            目前尚無支出交易紀錄
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            新增包含負數金額的支出明細後，系統將在此生成佔比分析。
          </span>
        </div>
      ) : (
        <>
          {/* 1. 總支出看板 */}
          <div className="glass-panel" style={{
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.08) 0%, rgba(20, 16, 38, 0.8) 100%)',
            border: '1px solid rgba(244, 63, 94, 0.2)'
          }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              家庭總計支出金額 (包含您的私帳)
            </span>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '36px',
              fontWeight: '800',
              color: 'var(--color-danger)',
              textShadow: '0 0 15px rgba(244, 63, 94, 0.2)'
            }}>
              $ {parseFloat(report.total_expense).toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* 2. 支出佔比進度條清單 */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
              分類支出排行
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {report.categories.map((item, index) => {
                const percentStr = item.percentage.toFixed(1);
                const amt = parseFloat(item.total);
                
                return (
                  <div key={item.category} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {/* 文字說明資訊 */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: getProgressColor(index).split(' ')[1] // 抓取漸層的代表色
                        }}></span>
                        <strong style={{ fontSize: '14px', fontWeight: '600' }}>{item.category}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({percentStr}%)</span>
                      </div>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: '600' }}>
                        $ {amt.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* 發光漸層進度條軌道 */}
                    <div style={{
                      width: '100%',
                      height: '8px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${item.percentage}%`,
                        height: '100%',
                        background: getProgressColor(index),
                        boxShadow: `0 0 10px ${getGlowColor(index)}`,
                        borderRadius: '4px',
                        transition: 'width 0.8s ease-in-out'
                      }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
