import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useUserProfile';
import LoginButton from './components/auth/LoginButton';
import AuthGate from './components/auth/AuthGate';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import TodoInput from './components/todos/TodoInput';
import TodoList from './components/todos/TodoList';
import { CheckSquare, Heart } from 'lucide-react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

function App() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckSquare className="w-7 h-7 text-primary" strokeWidth={2.5} />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                To-Do List
              </h1>
            </div>
            <LoginButton />
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-3xl">
          <AuthGate>
            <div className="space-y-6 animate-fade-in">
              <div className="bg-card rounded-lg shadow-soft border border-border p-6">
                <TodoInput />
              </div>
              <TodoList />
            </div>
          </AuthGate>
        </main>

        <footer className="mt-16 border-t border-border bg-card/30 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
            <p className="flex items-center justify-center gap-1.5">
              Built with <Heart className="w-4 h-4 text-destructive fill-destructive" /> using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary transition-colors"
              >
                caffeine.ai
              </a>
            </p>
            <p className="mt-1 text-xs">© {new Date().getFullYear()} All rights reserved.</p>
          </div>
        </footer>

        {showProfileSetup && <ProfileSetupModal />}
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
