import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true, 
});

// Перехватчик запроса
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let pendingQueue = [];
function processQueue(error, token = null) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  pendingQueue = [];
}

// Перехватчик ошибок
api.interceptors.response.use(
  (res) => res, 
  async (error) => {
    const original = error.config;
    const status = error?.response?.status;
    const detail = error?.response?.data?.detail;
    const code = typeof detail === "object" ? detail?.code : null;

    // Обработка ошибки 403 — недостаточно прав
    if (status === 403) {
      console.log("Ошибка 403: Недостаточно прав", detail?.message);
      return Promise.reject(error); 
    }

    // Обработка ошибки 401 — если токен истек
    if (status === 401 && code === "token_expired" && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({
            resolve: (newToken) => {
              original.headers.Authorization = `Bearer ${newToken}`;
              resolve(api(original)); 
            },
            reject,
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post("/auth/refresh"); // Обновляем токен
        const newToken = data?.access_token;
        if (newToken) {
          localStorage.setItem("token", newToken);
          api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken); // Обрабатываем очередь с запросами
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original); // Попробуем запрос снова с новым токеном
        }
        throw new Error("No access token in refresh response");
      } catch (e) {
        processQueue(e, null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return Promise.reject(e); 
      } finally {
        isRefreshing = false;
      }
    }

    // Для других ошибок 401 — невалидный токен или пользователь не найден
    if (status === 401 && (code === "token_invalid" || code === "user_not_found" || code === "refresh_invalid")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }

    return Promise.reject(error); 
  }
);

export default api;
