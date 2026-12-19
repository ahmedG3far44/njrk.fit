import { Auth } from '../components/Auth';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.onboardingCompleted) {
    return <Navigate to="/dashboard/insights" replace />;
  }

  if (user) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <Auth
      initialView="register"
      onLogin={(needsOnboarding) =>
        navigate(needsOnboarding ? '/onboarding' : '/dashboard/insights', {
          replace: true,
        })
      }
      onRegister={() => navigate('/onboarding')}
    />
  );
};
