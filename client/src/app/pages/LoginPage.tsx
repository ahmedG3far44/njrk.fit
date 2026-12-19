import { useEffect } from 'react';
import { Auth } from '../components/Auth';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (user?.onboardingCompleted) {
      navigate('/dashboard/insights', { replace: true });
    } else if (user) {
      navigate('/onboarding', { replace: true });
    }
  }, [user, isLoading, navigate]);

  if (isLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Auth
      initialView="login"
      onLogin={(needsOnboarding) =>
        navigate(needsOnboarding ? '/onboarding' : '/dashboard/insights', {
          replace: true,
        })
      }
      onRegister={() => navigate('/register')}
    />
  );
};
