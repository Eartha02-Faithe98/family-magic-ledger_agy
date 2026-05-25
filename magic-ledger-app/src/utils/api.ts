const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

interface RequestOptions extends RequestInit {
  bodyData?: any;
}

export async function apiFetch(endpoint: string, options: RequestOptions = {}) {
  // 去除 endpoint 的前導斜線，並拼接成完整 URL
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const url = `${API_BASE_URL}/${cleanEndpoint}`;

  // 設定預設 Headers
  const headers = new Headers(options.headers || {});
  
  // 若為 JSON 格式且有傳入 bodyData，將其序列化並設定 Content-Type
  // 若是上傳圖片等 FormData，則不設定 Content-Type (由瀏覽器自動設定 boundary)
  if (options.bodyData && !(options.bodyData instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    options.body = JSON.stringify(options.bodyData);
  } else if (options.bodyData instanceof FormData) {
    options.body = options.bodyData;
  }

  // 自動附加 JWT Token
  const token = localStorage.getItem('magic_ledger_token');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
  };

  // 刪除自定義的 bodyData 欄位以防 fetch 報錯
  delete fetchOptions.bodyData;

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    // 處理 401 未授權錯誤 (清除憑證並跳轉)
    if (response.status === 401) {
      localStorage.removeItem('magic_ledger_token');
      // 如果不是在登入或註冊頁面，則強制導回登入
      if (!window.location.hash.includes('/login') && !window.location.hash.includes('/register')) {
        window.location.hash = '/login';
      }
    }
    
    // 試圖讀取後端傳回的詳細錯誤訊息
    let errorDetail = '連線發生錯誤';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch {
      // 無法解析 JSON 時保留預設錯誤
    }
    throw new Error(errorDetail);
  }

  // 若回傳內容為空，則直接回傳 null
  if (response.status === 204) {
    return null;
  }

  return response.json();
}
