import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setUnauthorizedHandler,
  storeToken,
} from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState("");

  const clearSession = useCallback((message = "") => {
    storeToken("");
    setToken("");
    setUser(null);
    if (message) {
      setAuthMessage(message);
    }
  }, []);

  // Automatically log out if any protected API request returns HTTP 401
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSession(message || "Your session expired. Please sign in again.");
    });

    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Verify any saved JWT token once when the app starts
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedToken = getStoredToken();
      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (active) {
          setUser(data.user);
          setToken(savedToken);
        }
      } catch (error) {
        if (active) {
          clearSession(
            error.status === 401
              ? "Your previous session is no longer valid. Please sign in again."
              : ""
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    storeToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthMessage("");
    return data.user;
  }, []);

  const register = useCallback(async (details) => {
    const data = await registerUser(details);
    storeToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthMessage("");
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession("You have been signed out.");
  }, [clearSession]);

  const clearAuthMessage = useCallback(() => {
    setAuthMessage("");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authMessage,
        clearAuthMessage,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
