"use client";
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

// I UPDATED THIS LINE ONLY:
const api = axios.create({ baseURL: 'https://my-cloud-drive-3a7z.onrender.com' });

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('all');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      window.location.href = "/sign-in";
    } else {
      fetchFiles();
    }
  }, []);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) return;

      const userData = JSON.parse(userStr);
      const res = await api.get('/files', {
        params: { user_id: userData.id }
      });

      setFiles(res.data.map((f: any) => ({ ...f, is_starred: f.is_starred || false })));
    } catch (err) {
      console.error("Fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    const userData = JSON.parse(userStr);

    setUploading(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    try {
      await api.post(`/upload?user_id=${userData.id}`, formData);
      fetchFiles();
    } catch (err) {
      alert("Upload failed. Ensure RLS allows INSERT.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId: string) => {
    if (confirm("Delete this file?")) {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) return;
        const userData = JSON.parse(userStr);

        await api.delete(`/files/${fileId}`, {
          params: { user_id: userData.id }
        });

        setFiles(prev => prev.filter((f: any) => f.id !== fileId));
      } catch (err) {
        alert("Delete failed.");
      }
    }
  };

  const toggleStar = (id: number) => {
    setFiles((prev: any) => prev.map((f: any) => f.id === id ? { ...f, is_starred: !f.is_starred } : f));
  };

  const getFileIcon = (mime: string) => {
    if (mime?.includes('image')) return '🖼️';
    if (mime?.includes('pdf')) return '📄';
    if (mime?.includes('video')) return '🎥';
    return '📁';
  };

  const displayedFiles = view === 'all' ? files : files.filter((f: any) => f.is_starred);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10 shadow-sm">
        <div className="p-8">
          <h1 className="text-2xl font-black text-blue-600 tracking-tight flex items-center gap-2">
            <span className="bg-blue-600 text-white px-2 py-1 rounded-lg text-xs font-bold">CD</span> CloudDrive
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <button onClick={() => setView('all')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${view === 'all' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}> 📂 All Files </button>
          <button onClick={() => setView('starred')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${view === 'starred' ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-100' : 'text-slate-500 hover:bg-slate-50'}`}> ⭐ Starred </button>
        </nav>
        <div className="px-4 space-y-4 mb-6 pt-4 border-t border-slate-100">
          <Link href="/sign-out" className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-bold hover:bg-red-50 rounded-xl transition-all"> 🚪 Sign Out </Link>
          <label className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-white transition-all cursor-pointer shadow-xl ${uploading ? 'bg-slate-300' : 'bg-slate-900 hover:bg-blue-600'}`}>
            {uploading ? 'Uploading...' : '➕ Upload New'}
            <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
          </label>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-10">
        <header className="mb-10">
          <h2 className="text-3xl font-bold text-slate-800 capitalize">{view} Storage</h2>
          <p className="text-slate-400 text-sm font-medium">Your private cloud storage</p>
        </header>

        {loading ? (
          <div className="flex justify-center py-20 text-slate-400 font-bold">Loading...</div>
        ) : displayedFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
            <div className="text-7xl mb-4">🏝️</div>
            <h3 className="text-xl font-bold text-slate-700">No files here</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {displayedFiles.map((file: any) => (
              <div key={file.id} className="group bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all relative">
                <div className="flex justify-between items-start mb-6">
                  <div className="text-5xl">{getFileIcon(file.mime_type)}</div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => toggleStar(file.id)} className={`text-xl ${file.is_starred ? '' : 'grayscale opacity-20'}`}>⭐</button>
                    <button onClick={() => handleDelete(file.id)} className="text-slate-300 hover:text-red-500">🗑️</button>
                  </div>
                </div>
                <h4 className="font-bold text-slate-800 truncate mb-1 uppercase text-sm">{file.name}</h4>
                <a href={file.storage_path} target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs mt-4">View File</a>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}