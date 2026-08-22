import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Key, ShieldCheck, ArrowLeft, Lock, CheckCircle2, Loader2, Eye, EyeOff } from "lucide-react";
import { requestChangePasswordOTP, confirmChangePassword } from "../allApis/api";
import { toast } from "react-hot-toast";

function ChangePasswordFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  
  // State for the 6 OTP boxes
  const [otpBoxes, setOtpBoxes] = useState(new Array(6).fill(""));
  const inputRefs = useRef([]);

  const [formData, setFormData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });

  // Handle OTP individual box changes
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otpBoxes];
    newOtp[index] = element.value;
    setOtpBoxes(newOtp);

    // Auto-focus next box
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle Backspace in OTP boxes
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpBoxes[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestChangePasswordOTP({ old_password: formData.old_password });
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.error || "Current password verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    const combinedOtp = otpBoxes.join("");
    
    if (combinedOtp.length < 6) return toast.error("Please enter the full 6-digit OTP");
    if (formData.new_password !== formData.confirm_password) return toast.error("Passwords do not match!");

    setLoading(true);
    try {
      await confirmChangePassword({
        otp: combinedOtp,
        new_password: formData.new_password,
        confirm_password: formData.confirm_password 
      });
      setStep(3);
    } catch (err) {
      const errorData = err.response?.data;
      toast.error(
  errorData?.error ||
  errorData?.non_field_errors?.[0] ||
  "Invalid OTP or validation failed."
);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#F8FAFC] flex items-center justify-center font-sans p-6 overflow-hidden">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden transition-all duration-500">
        
        {/* Banner Section */}
        <div className="bg-slate-900 p-8 text-white relative text-center">
          {step < 3 && (
             <button onClick={() => navigate(-1)} className="absolute top-6 left-6 p-2 hover:bg-white/10 rounded-full transition-all">
               <ArrowLeft size={20} />
             </button>
          )}
          <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-500/20">
            <ShieldCheck size={30} />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Security Portal</h2>
          <p className="text-slate-400 text-[10px] uppercase tracking-widest mt-1 font-bold">
            {step === 3 ? "Complete" : `Step ${step} of 2`}
          </p>
        </div>

        <div className="p-10">
          {step === 1 && (
            <form onSubmit={handleRequestOTP} className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="text-center">
                <h3 className="font-bold text-slate-800 text-lg">Identity Check</h3>
                <p className="text-slate-500 text-xs mt-1">Verify your current password to receive an OTP.</p>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  placeholder="Current Password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-12 py-4 text-sm outline-none focus:border-blue-500 transition-all"
                  value={formData.old_password}
                  onChange={(e) => setFormData({...formData, old_password: e.target.value})}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:bg-blue-700 disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Verify Identity"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleFinalSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="text-center">
                <h3 className="font-bold text-slate-800 text-lg">Enter OTP</h3>
                <p className="text-slate-500 text-xs mt-1">We've sent a 6-digit code to your email.</p>
              </div>
              
              {/* 6-Box OTP Input */}
              <div className="flex justify-between gap-2">
                {otpBoxes.map((data, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={data}
                    onChange={(e) => handleOtpChange(e.target, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    className="w-12 h-14 text-center text-lg font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all"
                  />
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="password"
                    required
                    placeholder="New Password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 py-4 text-sm outline-none focus:border-blue-500 transition-all"
                    value={formData.new_password}
                    onChange={(e) => setFormData({...formData, new_password: e.target.value})}
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input
                    type="password"
                    required
                    placeholder="Confirm New Password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 py-4 text-sm outline-none focus:border-blue-500 transition-all"
                    value={formData.confirm_password}
                    onChange={(e) => setFormData({...formData, confirm_password: e.target.value})}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:bg-blue-700 disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Update Password"}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-6 animate-in zoom-in">
              <div className="bg-emerald-50 text-emerald-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-emerald-100">
                <CheckCircle2 size={45} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Success!</h3>
              <p className="text-slate-500 text-sm mt-2 mb-10 px-4">Your password has been updated. You can now go back.</p>
              <button onClick={() => navigate("/child-dashboard")} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 shadow-xl transition-all">
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordFlow;