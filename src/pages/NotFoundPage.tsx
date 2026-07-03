import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

export default function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-secondary-100 dark:from-secondary-900 dark:to-secondary-800 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="relative mb-8">
          <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-secondary-200 to-secondary-300 dark:from-secondary-700 dark:to-secondary-800 flex items-center justify-center">
            <Search className="w-16 h-16 text-secondary-400 dark:text-secondary-500" />
          </div>
          <div className="absolute top-2 right-1/2 translate-x-12 w-4 h-4 rounded-full bg-primary-500 animate-ping" />
          <div className="absolute bottom-4 left-1/2 -translate-x-16 w-3 h-3 rounded-full bg-success-500 animate-ping delay-75" />
        </div>

        <h1 className="text-6xl font-bold text-secondary-900 dark:text-white mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-secondary-700 dark:text-secondary-200 mb-4">
          Page Not Found
        </h2>
        <p className="text-secondary-500 dark:text-secondary-400 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to={user ? '/dashboard' : '/'}>
            <Button variant="primary" icon={<Home className="w-4 h-4" />} className="w-full sm:w-auto">
              Go Home
            </Button>
          </Link>
          <Button
            variant="secondary"
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => window.history.back()}
            className="w-full sm:w-auto"
          >
            Go Back
          </Button>
        </div>

        <div className="mt-12 pt-8 border-t border-secondary-200 dark:border-secondary-700">
          <p className="text-sm text-secondary-400 dark:text-secondary-500">
            Need help? Contact{' '}
            <a
              href="mailto:support@company.com"
              className="text-primary-600 dark:text-primary-400 hover:underline"
            >
              support@company.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
