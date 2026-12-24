import { Component, StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider, SignInButton, UserButton, useAuth } from '@clerk/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import Help from './Help';
import Dashboard from './Dashboard';
import './index.css';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p>The page crashed. <button onClick={() => location.reload()}>Reload</button></p> : this.props.children; }
}
function App() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [help, setHelp] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  return (
    <main className="mx-auto max-w-5xl p-4">
      <header className="mb-6 flex flex-wrap items-center gap-3 border-b border-(--line) pb-3 print:hidden">
        <h1 className="flex-1 text-2xl font-bold">Agent Control Center</h1>
        <button onClick={() => setHelp(!help)}>{help ? 'Back to library' : 'Help'}</button>
        <button onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
        {isSignedIn && <UserButton />}
      </header>
      {help && <Help />}
      <div className={help ? 'hidden' : ''}>
      {!isLoaded ? <p>Loading…</p> : isSignedIn ? <Dashboard key={userId} /> :
        <div className="space-y-3"><p>Keep your prompts, skills, rules and scripts in one place.</p><SignInButton mode="modal"><button>Sign in</button></SignInButton></div>}
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode><Boundary><ClerkProvider publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}>
    <QueryClientProvider client={new QueryClient()}><App /><Toaster /></QueryClientProvider>
  </ClerkProvider></Boundary></StrictMode>,
);
