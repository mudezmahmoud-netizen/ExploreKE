import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { Compass, ArrowLeft, Eye, EyeOff, UserPlus } from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Create Firebase Authentication account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const user = userCredential.user;

      // Update customer display name
      await updateProfile(user, {
        displayName: fullName,
      });

      // Save customer profile in Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        fullName: fullName,
        email: user.email,
        role: "customer",
        createdAt: serverTimestamp(),
      });

      // Redirect to customer dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Registration error:", error);

      switch (error.code) {
        case "auth/email-already-in-use":
          setMessage("This email address is already registered.");
          break;

        case "auth/invalid-email":
          setMessage("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setMessage("Please choose a stronger password.");
          break;

        case "permission-denied":
        case "firestore/permission-denied":
          setMessage(
            "Your account was created, but your profile could not be saved. Please contact support.",
          );
          break;

        default:
          setMessage("Registration failed. Please try again.");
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
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-[#00515A] hover:underline"
          >
            <ArrowLeft size={18} />
            Back to ExploreKE
          </Link>
        </div>
      </header>

      {/* Registration Section */}
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-[460px] rounded-xl border border-[#BEC8CA] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A23E18]">
              Join ExploreKE
            </span>

            <h1 className="mt-2 font-serif text-3xl font-bold">
              Create your account
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#3F484A]">
              Discover Kenya, save your favourite destinations, and manage your
              travel experiences in one place.
            </p>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-xs font-bold">Full name</label>

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-[#BEC8CA] px-4 py-3 text-sm outline-none focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-xs font-bold">
                Email address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@example.co.ke"
                className="w-full rounded-lg border border-[#BEC8CA] px-4 py-3 text-sm outline-none focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-xs font-bold">Password</label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-lg border border-[#BEC8CA] px-4 py-3 pr-12 text-sm outline-none focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3F484A]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-xs font-bold">
                Confirm password
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full rounded-lg border border-[#BEC8CA] px-4 py-3 pr-12 text-sm outline-none focus:border-[#00515A] focus:ring-2 focus:ring-[#00515A]/20"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3F484A]"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Feedback */}
            {message && (
              <p
                role="alert"
                className="rounded-lg bg-[#EFF5F5] p-3 text-sm text-[#A23E18]"
              >
                {message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00515A] px-6 py-3 font-semibold text-white transition hover:bg-[#0F6B75] disabled:opacity-60"
            >
              <UserPlus size={18} />
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-7 border-t border-[#DEE3E3] pt-5 text-center">
            <p className="text-xs text-[#3F484A]">
              Already have an account?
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

export default Register;
