import React from 'react';
import { Link } from 'react-router-dom';
import { Home, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../utils/constants.js';
import { BrandLogo } from '../components/common/BrandLogo.jsx';

/**
 * 404 Route Not Found Page.
 * Styled with GymForge branding and provides quick recovery links to Home or Dashboard.
 *
 * @returns {JSX.Element}
 */
export function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B0B0C] flex items-center justify-center p-4">
      <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0B0B0C] border border-[#27272A] shadow-md mx-auto">
          <BrandLogo size="lg" showText={false} />
        </div>

        <div className="space-y-2">
          <span className="text-5xl font-extrabold font-display text-[#E01536] tracking-[0.025em]">404</span>
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.025em] text-[#F4F4F5]">Page Not Found</h1>
          <p className="text-xs text-[#8A8D93]">
            The page you requested could not be located or may have moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center justify-center w-full sm:w-auto text-xs font-semibold py-2.5 px-4 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] text-[#F4F4F5] border border-[#27272A] transition-colors"
          >
            <Home className="w-3.5 h-3.5 mr-1.5" /> Back to Home
          </Link>
          {isAuthenticated && (
            <Link
              to={ROUTES.DASHBOARD}
              className="inline-flex items-center justify-center w-full sm:w-auto text-xs font-semibold py-2.5 px-4 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white transition-colors shadow-lg shadow-[#C8102E]/25"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" /> Go to Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;

