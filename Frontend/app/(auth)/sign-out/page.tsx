"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function SignOutPage() {
  const router = useRouter();

  useEffect(() => {
    const performSignOut = async () => {
      try {
        // 1. Optional: Call backend to invalidate session
        await axios.post('http://127.0.0.1:8000/auth/logout');
      } catch (err) {
        console.error("Backend logout error", err);
      } finally {
        // 2. Clear local data
        localStorage.removeItem('user');

        // 3. Wait a moment so the user sees the message, then redirect
        setTimeout(() => {
          window.location.href = "/sign-in";
        }, 1500);
      }
    };

    performSignOut();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white rounded-[32px] shadow-xl border border-slate-100 max-w-sm w-full">
        <div className="text-4xl mb-4 animate-bounce">👋</div>
        <h2 className="text-2xl font-black text-slate-800 mb-2">Signing Out</h2>
        <p className="text-slate-500 font-medium">Cleaning up your session...</p>

        {/* Simple Loading Spinner */}
        <div className="mt-6 flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  );
}