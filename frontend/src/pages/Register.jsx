
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bot,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  FileSearch,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  LoaderCircle,
  BrainCircuit,
  MessageSquareText,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordChecks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const strength = passwordChecks.filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (username.trim().length < 3 || username.trim().length > 30) {
      setError("Username must contain 3 to 30 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(username.trim(), email.trim(), password);

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully. Please sign in.",
        },
      });
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Registration failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-transparent py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white";

  const fieldClass =
    "flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-[#424242] dark:bg-[#252525] dark:focus-within:border-indigo-400 dark:focus-within:bg-[#2F2F2F]";

  return (
    <main className="min-h-screen bg-[#f5f6fa] dark:bg-[#212121] lg:grid lg:grid-cols-2">

      {/* LEFT: PREMIUM BRAND EXPERIENCE */}
      <section className="relative hidden min-h-screen overflow-hidden bg-[#10101c] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 top-20 h-[450px] w-[450px] rounded-full bg-indigo-600/20 blur-[130px]" />
          <div className="absolute -right-32 top-1/3 h-[400px] w-[400px] rounded-full bg-violet-600/20 blur-[130px]" />
          <div className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full bg-blue-600/10 blur-[120px]" />

          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        {/* Brand */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/20">
              <Bot size={25} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              RAGify<span className="text-indigo-400"> AI</span>
            </span>
          </Link>
        </div>

        {/* Main content */}
        <div className="relative z-10 mx-auto w-full max-w-xl">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-medium tracking-wide text-indigo-300">
            <Sparkles size={14} />
            INTELLIGENT DOCUMENT WORKSPACE
          </div>

          <h1 className="text-5xl font-semibold leading-[1.15] tracking-tight xl:text-6xl">
            Your documents.
            <br />
            Your knowledge.
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
              One AI workspace.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-400">
            Transform the way you work with information. Upload your
            documents, ask questions, and discover answers with
            context-aware AI.
          </p>

          {/* Product preview */}
          <div className="relative mt-12 rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">

            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                  <BrainCircuit size={17} />
                </div>

                <span className="text-sm font-semibold text-slate-200">
                  AI Document Assistant
                </span>
              </div>

              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-400">
                READY
              </span>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-slate-300">
                <MessageSquareText size={16} />
              </div>

              <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-xs leading-6 text-slate-300">
                  Ask anything about your uploaded documents.
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
                <Bot size={17} />
              </div>

              <div className="flex-1 rounded-xl border border-indigo-400/15 bg-indigo-500/[0.08] p-3">
                <p className="text-xs leading-6 text-slate-300">
                  Get relevant answers backed by your document content,
                  with intelligent retrieval and AI generation.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-2 text-[10px] text-slate-400">
                <FileSearch size={13} />
                Document search
              </span>

              <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-2 text-[10px] text-slate-400">
                <Sparkles size={13} />
                AI answers
              </span>

              <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-2 text-[10px] text-slate-400">
                <ShieldCheck size={13} />
                Secure workspace
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
          <span>© 2026 RAGify AI</span>
          <span>Built for intelligent knowledge discovery.</span>
        </div>
      </section>

      {/* RIGHT: REGISTER FORM */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-20">

        <div className="w-full max-w-[430px]">

          {/* Mobile brand */}
          <Link
            to="/"
            className="mb-10 flex items-center justify-center gap-3 lg:hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <Bot size={23} />
            </div>

            <span className="text-xl font-bold text-slate-900 dark:text-white">
              RAGify <span className="text-indigo-500">AI</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Sparkles size={21} />
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Create your account
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-[#B4B4B4]">
              Start your journey with intelligent document conversations.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Username */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Username
              </label>

              <div className={fieldClass}>
                <User size={18} className="shrink-0 text-slate-400" />

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  minLength={3}
                  maxLength={30}
                  autoComplete="username"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Email address
              </label>

              <div className={fieldClass}>
                <Mail size={18} className="shrink-0 text-slate-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Password
              </label>

              <div className={fieldClass}>
                <Lock size={18} className="shrink-0 text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="shrink-0 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-3">
                  <div className="mb-2 flex gap-1.5">
                    {[1, 2, 3, 4].map((item) => (
                      <div
                        key={item}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          strength >= item
                            ? strength <= 1
                              ? "bg-red-500"
                              : strength === 2
                                ? "bg-amber-500"
                                : strength === 3
                                  ? "bg-blue-500"
                                  : "bg-emerald-500"
                            : "bg-slate-200 dark:bg-[#424242]"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
                    Password strength:{" "}
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {strength <= 1
                        ? "Weak"
                        : strength === 2
                          ? "Fair"
                          : strength === 3
                            ? "Good"
                            : "Strong"}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Confirm password
              </label>

              <div className={fieldClass}>
                <Lock size={18} className="shrink-0 text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />

                {confirmPassword.length > 0 &&
                  password === confirmPassword && (
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-emerald-500"
                    />
                  )}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Sign in */}
          <div className="mt-8 border-t border-slate-200 pt-6 text-center dark:border-[#424242]">
            <p className="text-sm text-slate-500 dark:text-[#B4B4B4]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* Security note */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-[#8E8E8E]">
            <ShieldCheck size={14} />
            Secure authentication · Private workspace
          </div>

        </div>
      </section>
    </main>
  );
}
