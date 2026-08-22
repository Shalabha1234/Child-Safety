import React, { useState } from "react";
import { Lock, User, ShieldCheck, Loader2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../allApis/api";
import { toast } from "react-hot-toast";

function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser(formData);
      const { token, user } = res.data;

      // Store in Session Storage
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      // Role-based Navigation
      if (user.is_superuser) {
        navigate("/admin-dashboard");
      } else {
        navigate("/child-dashboard");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.non_field_errors?.[0] || "Invalid credentials.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-slate-50 px-4 font-sans overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 overflow-hidden border border-slate-100"
      >
        <div className="p-8 md:p-10">
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="inline-flex bg-blue-50 p-3 rounded-2xl mb-4 border border-blue-100">
              <ShieldCheck className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Welcome Back</h2>
            <p className="text-slate-500 mt-1 text-sm font-medium">Child Safety Management Portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username/Email Input */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] ml-1 mb-1.5 block">
                Username or Email
              </label>
              <div className="relative group">
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your identity"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-sm font-medium"
                />
                <User className="absolute right-5 top-3.5 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex justify-between items-center ml-1 mb-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px]">
                  Password
                </label>
                <span 
                  onClick={() => navigate("/forgot-password")}
                  className="text-[10px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer transition-colors"
                >
                  Forgot?
                </span>
              </div>
              <div className="relative group">
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-sm font-medium"
                />
                <Lock className="absolute right-5 top-3.5 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-lg shadow-slate-200 transition-all flex justify-center items-center gap-2 group disabled:opacity-70 active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <span className="text-sm">Sign In</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Registration Footer */}
          <div className="mt-8 text-center pt-6 border-t border-slate-50">
            <p className="text-xs text-slate-500 font-medium">
              Don't have an account?{" "}
              <span
                onClick={() => navigate("/register")}
                className="text-blue-600 hover:underline font-bold cursor-pointer ml-1"
              >
                Create Account
              </span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default LoginPage;