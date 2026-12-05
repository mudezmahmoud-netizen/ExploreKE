import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { Compass, ArrowLeft, Mail, CheckCircle } from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);

      setMessage(
        "If an account exists for this email, a password reset link will be sent.",
      );
    } catch (err) {
      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many requests. Please try again later.");
      } else {
        setError("Unable to send reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FAFA] text-[#171D1D]">
      {/* Header */}
      <header className="border-b border-[#BEC8CA] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00515A] text-white">
              <Compass size={20} />
            </span>
            <span className="font-serif text-xl font-bold">ExploreKE</span>
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-2 text-sm font-semibold text-[#00515A] hover:underline"
          >
            <ArrowLeft size={18} />
            Back to Sign In
          </Link>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px] rounded-xl border border-[#BEC8CA] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF5F5] text-[#00515A]">
              <Mail size={24} />
            </div>

            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A23E18]">
              Account Recovery
            </span>

            <h1 className="mt-2 font-serif text-3xl font-bold">
              Forgot your password?
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#3F484A]">
              Don't worry! Enter your registered email address and we'll send
              you instructions to reset your password.
            </p>
          </div>

          {/* Reset Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="reset-email"
                className="mb-2 block text-xs font-bold"
              >
                Email address
              </label>

              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@example.co.ke"
                className="w-full rounded-lg border border-[#BEC8CA] px-4 py-3 text-sm outline-none transition focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
              />
            </div>

            {message && (
              <div className="flex gap-2 rounded-lg bg-[#EFF5F5] p-3 text-sm text-[#00515A]">
                <CheckCircle size={18} className="shrink-0" />
                <p>{message}</p>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#00515A] px-6 py-3 font-semibold text-white transition hover:bg-[#0F6B75] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <div className="mt-7 border-t border-[#DEE3E3] pt-5 text-center">
            <p className="text-xs text-[#3F484A]">
              Remember your password?
              <Link
                to="/login"
                className="ml-1 font-bold text-[#00515A] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ForgotPassword;
