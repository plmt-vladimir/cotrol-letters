import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  // Минимальные данные о пользователе (потом заменишь данными с бэка)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : { id: null, name: "Гость", role: "—", theme: localStorage.getItem("theme") || "light" };
  });

  const logout = () => {
    // сюда добавишь очистку токенов/редирект
    localStorage.removeItem("user");
    setUser({ id: null, name: "Гость", role: "—" });
  };

  const value = useMemo(() => ({ user, setUser, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
