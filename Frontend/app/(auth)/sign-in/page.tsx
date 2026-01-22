"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => { setIsMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/auth/login', { email, password });
      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        window.location.href = "/";
      }
    } catch (error: any) {
      alert("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted) return null;

  return (
    <div className="flex min-h-screen bg-white">
      {/* LEFT SIDE: The "Storage Service" Identity */}
      <div className="hidden lg:flex w-1/2 bg-[#F8FAFC] border-r border-slate-100 flex-col justify-center p-20 relative overflow-hidden">
        {/* Decorative Storage Icons */}
        <div className="absolute top-20 left-20 text-8xl opacity-10">📄</div>
        <div className="absolute bottom-20 right-20 text-8xl opacity-10">🖼️</div>

        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-[24px] text-white text-3xl font-black mb-8 shadow-xl shadow-blue-200">
            CD
          </div>
          <h1 className="text-5xl font-black text-slate-900 leading-tight mb-6">
            Smart Storage for <br />
            <span className="text-blue-600">Your Modern Files.</span>
          </h1>
          <p className="text-xl text-slate-500 font-medium max-w-md mb-12">
            The simplest way to store, share, and collaborate on your documents from anywhere.
          </p>

          {/* Visual Storage Preview Cards */}
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 w-72 transform -rotate-2 hover:rotate-0 transition-all">
              <span className="text-3xl">📂</span>
              <div>
                <p className="font-bold text-slate-800 text-sm">Project_Assets</p>
                <p className="text-xs text-slate-400 font-bold uppercase">124 MB • Folder</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 w-72 ml-12 transform rotate-2 hover:rotate-0 transition-all">
              <span className="text-3xl">🖼️</span>
              <div>
                <p className="font-bold text-slate-800 text-sm">Vacation.jpg</p>
                <p className="text-xs text-slate-400 font-bold uppercase">2.4 MB • Image</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: The Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-[440px] space-y-8">
          <div className="mb-10 lg:hidden">
             <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold mb-4">CD</div>
          </div>

          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Sign In</h2>
            <p className="text-slate-500 font-medium mt-2">Welcome back! Please enter your details.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full mt-2 p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-600 outline-none transition-all font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full mt-2 p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-600 outline-none transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-blue-600 shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:bg-slate-200"
          >
            {loading ? "Verifying..." : "Access My Storage"}
          </button>

          <p className="text-center text-slate-500 font-medium">
            New here?
            <Link href="/sign-up" className="text-blue-600 font-black ml-2 hover:underline">Create Account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}