'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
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
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      router.push('/dashboard'); // Adjusted to dashboard, update as needed
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 md:p-8 animate-in fade-in duration-700 font-mono bg-[#F2E3C3]">
      <div className="w-full max-w-md">
        
        {/* Terminal Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[#33414E]/60 text-[10px] uppercase tracking-[0.4em]">Secure_Access_Point</span>
          </div>
          <h1 className="text-[#33414E] text-4xl font-mono tracking-tighter mb-2">USER_LOGIN</h1>
          <p className="text-[#33414E]/40 text-xs uppercase tracking-widest">Verify authorization credentials</p>
        </div>

        {/* Auth Container */}
        <div className="bg-[#33414E] rounded-[2rem] shadow-2xl overflow-hidden border border-white/5 p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-[#F1D6A7]/60 text-[10px] uppercase tracking-widest ml-1">Identity_ID</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="USER@SYSTEM.LOG"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-[#F1D6A7]/50 transition-colors placeholder:text-white/5"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[#F1D6A7]/60 text-[10px] uppercase tracking-widest">Pass_Phrase</label>
                <button type="button" className="text-white/20 text-[8px] uppercase tracking-tighter hover:text-[#F1D6A7] transition-colors">
                  Recover_Key?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-[#F1D6A7]/50 transition-colors placeholder:text-white/5"
                required
              />
            </div>

            {error && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 text-center">
                <p className="text-orange-400 text-[9px] font-mono uppercase tracking-wider">
                  Critical_Error: {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F1D6A7] text-[#33414E] py-4 rounded-xl font-mono text-xs font-bold hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-3 h-3 border-2 border-[#33414E]/20 border-t-[#33414E] rounded-full animate-spin" />
                  VERIFYING...
                </>
              ) : 'INITIATE_SESSION'}
            </button>
          </form>
        </div>

        {/* Footer Navigation */}
        <div className="mt-8 text-center space-y-4">
          <button 
            onClick={() => router.push('/signup')}
            className="text-[#33414E]/40 font-mono text-[10px] uppercase tracking-widest hover:text-[#33414E] transition-colors"
          >
            [ Need Access? Register_Terminal ]
          </button>
        </div>

      </div>

      {/* Decorative System Overlay */}
      <div className="fixed top-1/2 -right-20 -translate-y-1/2 opacity-[0.03] pointer-events-none rotate-90 hidden xl:block">
        <span className="text-[120px] font-mono font-bold tracking-tighter text-[#33414E] whitespace-nowrap">
          AUTHENTICATION_REQUIRED
        </span>
      </div>
    </div>
  );
}