import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, Mail, Phone, MapPin, Calendar, Lock, User, ArrowLeft, Loader2, ChevronRight } from "lucide-react";
import { registerChild } from "../allApis/api";

function Register() {
  const [formData, setFormData] = useState({
    password: "", first_name: "", email: "", phone: "", address: "", dob: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Note: If your Django backend strictly requires a 'username' field, 
      // we pass the email as the username here so the user doesn't have to type both.
      const submissionData = { ...formData, username: formData.email };
      
      await registerChild(submissionData);
      alert("Registration successful! Please login with your email.");
      navigate("/");
    } catch (err) {
      alert("Error: " + JSON.stringify(err.response?.data || "Server error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 flex justify-center items-center font-sans text-slate-700">
      <div className="max-w-4xl w-full grid md:grid-cols-12 bg-white rounded-[2.5rem] shadow-2xl shadow-blue-100/50 overflow-hidden border border-white">
        
        {/* Left Side: Visual Branding */}
        <div className="hidden md:flex md:col-span-4 bg-slate-900 p-10 flex-col justify-between text-white">
          <div>
            <div className="bg-blue-500 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
              <UserPlus className="text-white" size={24} />
            </div>
            <h2 className="text-3xl font-bold leading-tight">Secure Your Child's Future.</h2>
            <p className="text-slate-400 mt-4 text-sm leading-relaxed">
              Join thousands of parents who trust our safety network for real-time protection.
            </p>
          </div>
          <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">Safety Tip</p>
            <p className="text-sm italic text-slate-300">"Ensure your contact details are always up to date for emergency alerts."</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:col-span-8 p-8 md:p-12">
          <button 
            className="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors mb-8 group" 
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-widest">Back to Login</span>
          </button>

          <header className="mb-10">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Create Account</h1>
            <p className="text-slate-500 font-medium mt-1">Please fill in the child's information</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Name Field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Full Name</label>
                <div className="relative group">
                  <input
                    type="text"
                    name="first_name"
                    placeholder="John Doe"
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />
                  <User className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Email Address</label>
                <div className="relative group">
                  <input
                    type="email"
                    name="email"
                    placeholder="name@email.com"
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />
                  <Mail className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              {/* Phone Field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Emergency Phone</label>
                <div className="relative group">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />
                  <Phone className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              {/* DOB Field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Date of Birth</label>
                <div className="relative group">
                  <input
                    type="date"
                    name="dob"
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all font-medium"
                  />
                  <Calendar className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              {/* Password Field */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Security Password</label>
                <div className="relative group">
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••••••"
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />
                  <Lock className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>

              {/* Address Field */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Residential Address</label>
                <div className="relative group">
                  <textarea
                    name="address"
                    rows="2"
                    placeholder="Enter full home address"
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium resize-none"
                  />
                  <MapPin className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500" size={20} />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 rounded-2xl transition-all flex justify-center items-center gap-3 shadow-xl shadow-blue-200 transform active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={22} />
              ) : (
                <>
                  <span>Create Safety Profile</span>
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;