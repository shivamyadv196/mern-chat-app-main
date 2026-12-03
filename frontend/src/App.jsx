
import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LoaderCircle } from "lucide-react";

import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Navbar from "./components/Navbar";

import { useAuthStore } from "./store/useAuthStore";

const App = () => {
  const authUser = useAuthStore((state) => state.authUser);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isCheckingAuth = useAuthStore(
    (state) => state.isCheckingAuth
  );

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <LoaderCircle className="size-8 animate-spin text-violet-400" />
          </div>

          <p className="text-sm tracking-wide text-slate-400">
            Connecting to your chats...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#171b28",
            color: "#f1f3fa",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
          },
        }}
      />

      {authUser && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            authUser ? <Home /> : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/login"
          element={
            authUser ? <Navigate to="/" replace /> : <Login />
          }
        />

        <Route
          path="/signup"
          element={
            authUser ? <Navigate to="/" replace /> : <Signup />
          }
        />

        <Route
          path="/profile"
          element={
            authUser ? <Profile /> : <Navigate to="/login" replace />
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to={authUser ? "/" : "/login"}
              replace
            />
          }
        />
      </Routes>
    </div>
  );
};

export default App;
