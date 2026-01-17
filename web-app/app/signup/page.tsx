'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      router.push('/login');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 md:p-8 animate-in fade-in duration-700 font-mono bg-[#F2E3C3]">
      <div className="w-full max-w-md">
        
        {/* Terminal-style Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-[#33414E] animate-pulse" />
            <span className="text-[#33414E]/60 text-[10px] uppercase tracking-[0.4em]">Auth_Protocol_Initiated</span>
          </div>
          <h1 className="text-[#33414E] text-4xl font-mono tracking-tighter mb-2">CREATE_ACCOUNT</h1>
          <p className="text-[#33414E]/40 text-xs uppercase tracking-widest">Enter credentials for system access</p>
        </div>

        {/* Main Form Box */}
        <div className="bg-[#33414E] rounded-[2rem] shadow-2xl overflow-hidden border border-white/5 p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-[#F1D6A7]/60 text-[10px] uppercase tracking-widest ml-1">Identity_String (Email)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="USER@SYSTEM.LOG"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-[#F1D6A7]/50 transition-colors placeholder:text-white/10"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[#F1D6A7]/60 text-[10px] uppercase tracking-widest ml-1">Access_Key (Password)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-[#F1D6A7]/50 transition-colors placeholder:text-white/10"
                required
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-red-400 text-[10px] font-mono uppercase text-center tracking-wider">
                  Error: {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F1D6A7] text-[#33414E] py-4 rounded-xl font-mono text-xs font-bold hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0"
            >
              {loading ? 'EXECUTING_SIGNUP...' : 'AUTHENTICATE_NEW_USER'}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="mt-8 text-center">
          <button 
            onClick={() => router.push('/login')}
            className="text-[#33414E]/40 font-mono text-[10px] uppercase tracking-widest hover:text-[#33414E] transition-colors"
          >
            [ Already have access? Login_Here ]
          </button>
        </div>

      </div>

      {/* Background Terminal Decoration */}
      <div className="fixed bottom-10 left-10 opacity-10 pointer-events-none hidden lg:block">
        <pre className="text-[#33414E] text-[8px] font-mono leading-tight">
          {`SYS_REGSV: VIVA_VOCE_v2
STATUS: LISTENING
ENCRYPT: AES_256`}
        </pre>
      </div>
    </div>
  );
}