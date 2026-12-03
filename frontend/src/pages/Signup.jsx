import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, MessageCircle, User } from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { signup, isSigningUp, authUser } = useAuthStore();

  if (authUser) return <Navigate to="/" replace />;

const handleSubmit = async (event) => {
  event.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    return;
  }

  await signup({
    name: formData.fullName,
    email: formData.email,
    password: formData.password,
  });
};

  return (
    <main className="app-shell flex min-h-[100dvh] items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#141824] shadow-2xl lg:grid-cols-2">
        {/* Branding panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-600/25 via-[#171b2b] to-[#111521] p-10 lg:flex">
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 size-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500 text-white">
              <MessageCircle className="size-6" />
            </div>
            <span className="text-xl font-bold text-white">ChatiFy</span>
          </div>

          <div className="relative">
            <h1 className="text-4xl font-bold leading-tight text-white">
              Connect.
              <br />
              Communicate.
              <br />
              Share moments.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Create your account and start connecting with people through
              simple, real-time conversations.
            </p>
          </div>

          <p className="relative text-xs text-slate-500">
            © {new Date().getFullYear()} ChatiFy
          </p>
        </section>

        {/* Signup form */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-7 text-center lg:text-left">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 lg:mx-0">
                <User className="size-7" />
              </div>

              <h2 className="text-3xl font-bold text-white">Create account</h2>

              <p className="mt-2 text-sm text-slate-400">
                Join ChatiFy and start a conversation.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Full name
                </label>

                <div className="relative">
                  <User className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        fullName: event.target.value,
                      })
                    }
                    className="custom-input w-full pl-11"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email address
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        email: event.target.value,
                      })
                    }
                    className="custom-input w-full pl-11"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Password
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        password: event.target.value,
                      })
                    }
                    className="custom-input w-full pl-11 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Confirm password
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        confirmPassword: event.target.value,
                      })
                    }
                    className="custom-input w-full pl-11 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-white"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {formData.confirmPassword &&
                formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-rose-400">
                    Passwords do not match.
                  </p>
                )}

              <button
                type="submit"
                disabled={
                  isSigningUp || formData.password !== formData.confirmPassword
                }
                className="accent-button flex w-full items-center justify-center gap-2 py-3 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningUp ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-300 hover:text-violet-200"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Signup;
