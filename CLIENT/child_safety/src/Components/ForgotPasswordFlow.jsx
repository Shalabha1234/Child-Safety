import React, { useState, useRef } from "react";
import { Mail, ArrowLeft, Loader2, ChevronRight, Lock, KeyRound, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { requestOTP, resetPassword } from "../allApis/api";
import { toast } from "react-hot-toast";

function ForgotPasswordFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState("request");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    new_password: "",
    confirm_password: ""
  });

  // --- OTP Logic State ---
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const inputRefs = useRef([]);

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Move to next box if value is entered
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Move to previous box on backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const data = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(data)) return;

    const newOtp = [...otp];
    data.split("").forEach((char, index) => {
      newOtp[index] = char;
      if (inputRefs.current[index]) inputRefs.current[index].value = char;
    });
    setOtp(newOtp);
    if (inputRefs.current[data.length - 1]) inputRefs.current[data.length - 1].focus();
  };

  // --- Form Handlers ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await requestOTP({ email: formData.email });
     toast.success(res.data.message || "OTP sent to email");
      setStep("reset");
    } catch (err) {
     toast.error(err.response?.data?.error || "User with this email not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        otp: otp.join(""), // Combine the 6 blocks into one string
        new_password: formData.new_password,
        confirm_password: formData.confirm_password
      };

      const res = await resetPassword(payload);
      toast.success(res.data.message || "Password reset successful!");
      navigate("/");
    } catch (err) {
      const errorData = err.response?.data;
      toast.error(
  errorData?.error ||
  errorData?.non_field_errors?.[0] ||
  "Invalid OTP."
);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-slate-50 px-4 overflow-hidden font-sans">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 md:p-10">
        
        <button 
          onClick={() => step === "reset" ? setStep("request") : navigate("/")}
          className="flex items-center gap-2 text-slate-400 hover:text-blue-600 mb-8 transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-widest">
            {step === "reset" ? "Change Email" : "Back to Login"}
          </span>
        </button>

        {step === "request" ? (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-center mb-10">
              <div className="inline-flex bg-blue-50 p-4 rounded-2xl mb-4 border border-blue-100">
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Forgot Password?</h2>
              <p className="text-slate-500 mt-2 text-sm font-medium">Enter email to receive security code</p>
            </div>

            <form onSubmit={handleRequestOTP} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] ml-1">Email Address</label>
                <div className="relative group">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@email.com"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium"
                  />
                  <Mail className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex justify-center items-center gap-2 disabled:opacity-70">
                {loading ? <Loader2 className="animate-spin" size={20} /> : <><span>Get OTP</span><ChevronRight size={18} /></>}
              </button>
            </form>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-center mb-8">
              <div className="inline-flex bg-green-50 p-3 rounded-2xl mb-4 border border-green-100">
                <KeyRound className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Set New Password</h2>
              <p className="text-slate-500 mt-1 text-sm font-medium">Sent to: <span className="text-blue-600 font-bold">{formData.email}</span></p>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              {/* --- 6 BLOCK OTP FIELD --- */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] ml-1">Security Code</label>
                <div className="flex justify-between gap-2" onPaste={handlePaste}>
                  {otp.map((data, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength="1"
                      ref={(el) => (inputRefs.current[index] = el)}
                      value={data}
                      onChange={(e) => handleOtpChange(e.target, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      className="w-12 h-14 bg-slate-50 border border-slate-200 rounded-xl text-center text-xl font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] ml-1">New Password</label>
                <div className="relative group">
                  <input
                    type="password"
                    name="new_password"
                    required
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:border-blue-500 outline-none transition-all"
                  />
                  <Lock className="absolute right-5 top-3.5 text-slate-200" size={18} />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] ml-1">Confirm New Password</label>
                <div className="relative group">
                  <input
                    type="password"
                    name="confirm_password"
                    required
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:border-blue-500 outline-none transition-all"
                  />
                  <CheckCircle2 className="absolute right-5 top-3.5 text-slate-200" size={18} />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl mt-4 flex justify-center items-center gap-2 transition-all shadow-lg shadow-blue-100">
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Update Password"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordFlow;