import { useState } from 'preact/hooks';
import { useAuthStore } from '../store/useAuthStore';

export default function Login({ onSuccess }) {
  const [mode, setMode]       = useState('login'); // 'login' | 'register'
  const [email, setEmail]     = useState('');
  const [password, setPass]   = useState('');
  const [name, setName]       = useState('');
  const { login, register, loading, error } = useAuthStore();

  const submit = async (e) => {
    e.preventDefault();
    const ok = mode === 'login'
      ? await login(email, password)
      : await register(email, password, name);
    if (ok && mode === 'login') onSuccess();
  };

  return (
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm">
        <h1 class="text-2xl font-bold text-gray-800 mb-6">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h1>
        {error && <p class="text-red-500 text-sm mb-4">{error}</p>}
        <form onSubmit={submit} class="flex flex-col gap-3">
          {mode === 'register' && (
            <input value={name} onInput={(e) => setName(e.target.value)}
              placeholder="Name" required class="input" />
          )}
          <input type="email" value={email} onInput={(e) => setEmail(e.target.value)}
            placeholder="Email" required class="input" />
          <input type="password" value={password} onInput={(e) => setPass(e.target.value)}
            placeholder="Password" required minlength="8" class="input" />
          <button type="submit" disabled={loading}
            class="bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 disabled:opacity-50 font-semibold">
            {loading ? '...' : mode === 'login' ? 'Sign in' : 'Register'}
          </button>
        </form>
        <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          class="mt-4 text-sm text-blue-600 hover:underline w-full text-center">
          {mode === 'login' ? 'No account? Register' : 'Have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
