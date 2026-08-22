
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  User,
  ArrowLeft,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { registerChild } from "../allApis/api";
import { toast } from "react-hot-toast";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    password: "",
    first_name: "",
    email: "",
    phone: "",
    address: "",
    dob: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getRegistrationError = (error) => {
    const data = error?.response?.data;

    console.log("Registration error:", data);

    // Django username validation
    if (data?.username) {
      const message = Array.isArray(data.username)
        ? data.username[0]
        : data.username;

      if (
        typeof message === "string" &&
        message.toLowerCase().includes("already exists")
      ) {
        return "That email is already registered. Please use a different email.";
      }

      return message || "This username is not available.";
    }

    // Email validation
    if (data?.email) {
      const message = Array.isArray(data.email)
        ? data.email[0]
        : data.email;

      if (
        typeof message === "string" &&
        message.toLowerCase().includes("already exists")
      ) {
        return "That email is already registered. Please use a different email.";
      }

      return message || "Please enter a valid email address.";
    }

    // General backend error
    if (data?.error) {
      return Array.isArray(data.error) ? data.error[0] : data.error;
    }

    // Django REST Framework validation errors
    if (data?.non_field_errors) {
      return Array.isArray(data.non_field_errors)
        ? data.non_field_errors[0]
        : data.non_field_errors;
    }

    // Plain text backend response
    if (typeof data === "string") {
      return data;
    }

    // Network/server error
    if (error?.response?.status >= 500) {
      return "Something went wrong on the server. Please try again later.";
    }

    if (!error?.response) {
      return "Unable to connect to the server. Please check your connection.";
    }

    return "Registration failed. Please check your details and try again.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent multiple requests
    if (loading) return;

    setLoading(true);

    try {
      // Django requires a username.
      // We use the email as the username so the user only needs
      // to enter their email once.
      const submissionData = {
        ...formData,
        username: formData.email.trim(),
      };

      await registerChild(submissionData);

      toast.success("Account created successfully!", {
        duration: 4000,
      });

      // Small delay so the success message is visible
      setTimeout(() => {
        navigate("/");
      }, 500);
    } catch (err) {
      const errorMessage = getRegistrationError(err);

      toast.error(errorMessage, {
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 flex justify-center items-center font-sans text-slate-700">
      <div className="max-w-4xl w-full grid md:grid-cols-12 bg-white rounded-[2.5rem] shadow-2xl shadow-blue-100/50 overflow-hidden border border-white">

        {/* LEFT SIDE - BRANDING */}
        <div className="hidden md:flex md:col-span-4 bg-slate-900 p-10 flex-col justify-between text-white">
          <div>
            <div className="bg-blue-500 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
              <UserPlus className="text-white" size={24} />
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Secure Your Child's Future.
            </h2>

            <p className="text-slate-400 mt-4 text-sm leading-relaxed">
              Join our safety network and keep your child protected with
              real-time monitoring and alerts.
            </p>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">
              Safety Tip
            </p>

            <p className="text-sm italic text-slate-300">
              "Ensure your contact details are always up to date for emergency
              alerts."
            </p>
          </div>
        </div>

        {/* RIGHT SIDE - FORM */}
        <div className="md:col-span-8 p-8 md:p-12">

          {/* BACK BUTTON */}
          <button
            type="button"
            className="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors mb-8 group"
            onClick={() => navigate("/")}
          >
            <ArrowLeft
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />

            <span className="text-xs font-bold uppercase tracking-widest">
              Back to Login
            </span>
          </button>

          {/* HEADER */}
          <header className="mb-10">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              Create Account
            </h1>

            <p className="text-slate-500 font-medium mt-1">
              Please fill in the child's information
            </p>
          </header>

          {/* REGISTRATION FORM */}
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* FULL NAME */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Full Name
                </label>

                <div className="relative group">
                  <input
                    type="text"
                    name="first_name"
                    placeholder="John Doe"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />

                  <User
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500"
                    size={20}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Email Address
                </label>

                <div className="relative group">
                  <input
                    type="email"
                    name="email"
                    placeholder="name@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />

                  <Mail
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500"
                    size={20}
                  />
                </div>
              </div>

              {/* PHONE */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Emergency Phone
                </label>

                <div className="relative group">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />

                  <Phone
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500"
                    size={20}
                  />
                </div>
              </div>

              {/* DATE OF BIRTH */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Date of Birth
                </label>

                <div className="relative group">
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all font-medium"
                  />

                  <Calendar
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500 pointer-events-none"
                    size={20}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Security Password
                </label>

                <div className="relative group">
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium"
                  />

                  <Lock
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500"
                    size={20}
                  />
                </div>
              </div>

              {/* ADDRESS */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] ml-1">
                  Residential Address
                </label>

                <div className="relative group">
                  <textarea
                    name="address"
                    rows="2"
                    placeholder="Enter full home address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-slate-300 font-medium resize-none"
                  />

                  <MapPin
                    className="absolute right-5 top-4 text-slate-200 group-focus-within:text-blue-500"
                    size={20}
                  />
                </div>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full text-white font-bold py-5 rounded-2xl transition-all flex justify-center items-center gap-3 shadow-xl transform ${
                loading
                  ? "bg-blue-400 cursor-not-allowed shadow-blue-100"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-200 active:scale-[0.98]"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={22} />
                  <span>Creating Account...</span>
                </>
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