import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Compass,
  ArrowLeft,
  Eye,
  EyeOff,
  UserCircle,
  Smartphone,
} from "lucide-react";

import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";

import { auth } from "../firebase";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setMessage("");

    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence,
      );

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account",
      });

      const result = await signInWithPopup(auth, provider);

      const tokenResult = await result.user.getIdTokenResult(true);

      if (tokenResult.claims.admin === true) {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Google sign-in error:", error);

      switch (error.code) {
        case "auth/popup-closed-by-user":
          setMessage("Google sign-in was cancelled.");
          break;
        case "auth/popup-blocked":
          setMessage("Please allow popups for Google sign-in.");
          break;
        case "auth/unauthorized-domain":
          setMessage("This website is not authorized for Google sign-in.");
          break;
        case "auth/account-exists-with-different-credential":
          setMessage(
            "An account already exists with this email. Please use your original sign-in method.",
          );
          break;
        default:
          setMessage("Google sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence,
      );

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // Refresh the token and check administrator permissions
      const tokenResult = await userCredential.user.getIdTokenResult(true);

      if (tokenResult.claims.admin === true) {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      switch (error.code) {
        case "auth/invalid-credential":
          setMessage("Incorrect email or password.");
          break;
        case "auth/invalid-email":
          setMessage("Please enter a valid email address.");
          break;
        case "auth/too-many-requests":
          setMessage("Too many attempts. Please try again later.");
          break;
        case "auth/network-request-failed":
          setMessage("Network error. Check your internet connection.");
          break;
        default:
          setMessage("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FAFA] text-[#171D1D]">
      {/* Minimal Header */}
      <header className="border-b border-[#BEC8CA] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00515A] text-white">
              <Compass size={20} />
            </span>
            <span className="font-serif text-xl font-bold">ExploreKE</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-[#00515A] hover:underline"
          >
            <ArrowLeft size={18} />
            Back to ExploreKE
          </Link>
        </div>
      </header>

      {/* Login Section */}
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px] rounded-xl border border-[#BEC8CA] bg-white p-6 shadow-sm sm:p-8">
          {/* Heading */}
          <div className="mb-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A23E18]">
              Kenyan Resident Access
            </span>

            <h1 className="mt-2 font-serif text-3xl font-bold text-[#171D1D]">
              Welcome back
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#3F484A]">
              Sign in to manage your saved itineraries, M-Pesa bookings, and
              resident-rate stays.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-xs font-bold text-[#171D1D]"
              >
                Email address
              </label>

              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@example.co.ke"
                className="w-full rounded-lg border border-[#BEC8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-bold text-[#171D1D]"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#00515A] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-[#BEC8CA] bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3F484A] hover:text-[#00515A]"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#BEC8CA] text-[#00515A] focus:ring-[#00515A]"
              />

              <span className="text-xs text-[#3F484A]">
                Keep me signed in on this device
              </span>
            </label>

            {/* Feedback */}
            {message && (
              <p
                role="status"
                className="rounded-lg bg-[#EFF5F5] p-3 text-sm text-[#00515A]"
              >
                {message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-full bg-[#00515A] px-6 py-3 font-semibold text-white transition hover:bg-[#0F6B75] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to ExploreKE"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#DEE3E3]" />
            <span className="text-xs text-[#3F484A]">or continue with</span>
            <div className="h-px flex-1 bg-[#DEE3E3]" />
          </div>

          {/* Alternative Sign In */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-full border border-[#BEC8CA] bg-[#EFF5F5] px-4 py-3 text-xs font-semibold transition hover:border-[#00515A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserCircle size={18} className="text-[#00515A]" />
              {loading ? "Please wait..." : "Continue with Google"}
            </button>

            <button
              type="button"
              onClick={() =>
                setMessage("M-Pesa phone sign-in will be configured later.")
              }
              className="flex items-center justify-center gap-2 rounded-full border border-[#BEC8CA] bg-[#EFF5F5] px-4 py-3 text-xs font-semibold transition hover:border-[#00515A]"
            >
              <Smartphone size={18} className="text-[#A23E18]" />
              M-Pesa Phone
            </button>
          </div>

          {/* Register Link */}
          <div className="mt-7 border-t border-[#DEE3E3] pt-5 text-center">
            <p className="text-xs text-[#3F484A]">
              New to ExploreKE?
              <Link
                to="/register"
                className="ml-1 font-bold text-[#00515A] hover:underline"
              >
                Create a resident account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
