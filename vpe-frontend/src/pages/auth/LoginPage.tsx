import { FC, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';
import {
  Container,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
} from '@/components/common';
import {
  CustomerLoginForm,
  ForgotPasswordModal,
  CustomerLoginPayload,
} from '@/components/auth';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { IndustryType } from '@/types/customer';
import {
  ShieldCheck,
  Wrench,
  Lock,
  ArrowRight,
  UserPlus,
  HelpCircle,
  FileCheck,
  Sparkles,
} from 'lucide-react';

export const LoginPage: FC = () => {
  const navigate = useNavigate();
  const { loginDemo } = useCustomerSession();
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleLoginSubmit = (_payload: CustomerLoginPayload) => {
    // Navigate to customer dashboard on successful form validation
    navigate(ROUTES.CUSTOMER.DASHBOARD);
  };

  const handleQuickDemoLogin = (industry: IndustryType, companyName: string) => {
    loginDemo({
      companyName,
      industry,
      location: 'Industrial Estate Phase-II, Rajahmundry, AP',
      gstin: '37ABCDE1234F1Z5',
      contactPerson: 'Venkat Prasanna',
      mobile: '+91 98480 12345',
      email: 'service@vpe-industrial.com',
    });
    navigate(ROUTES.CUSTOMER.DASHBOARD);
  };

  return (
    <div className="py-10 sm:py-16 bg-slate-50 min-h-[calc(100vh-140px)]">
      <Container size="2xl">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-slate-500">
            <li>
              <Link to={ROUTES.PUBLIC.HOME} className="hover:text-slate-900 transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-amber-800 font-semibold">Portal Login</li>
          </ol>
        </nav>

        {/* Page Title & Intro */}
        <div className="max-w-3xl mb-8 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="amber" icon={<Lock className="w-3.5 h-3.5" />}>
              Secure Customer Portal
            </Badge>
            <span className="text-xs font-mono text-slate-500">
              Client Authentication Gateway
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Customer Portal Authentication
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Sign in with your registered corporate work email or 10-digit mobile number
            to access facility work orders, track active dispatches, and download service logs.
          </p>
        </div>

        {/* Two-Column Grid: Login Form + Account Management & Emergency Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Main Form Column (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Developer State Switcher for Verification of Form States */}
            <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200 text-xs shadow-xs">
              <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
                Auth State Simulation:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormLoading(false);
                    setFormError(null);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                    !formLoading && !formError ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Normal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormLoading(true);
                    setFormError(null);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                    formLoading ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Loading
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormLoading(false);
                    setFormError('Invalid work email/mobile or password. Please verify credentials.');
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                    formError ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Error State
                </button>
              </div>
            </div>

            {/* 1-Click Demo Industry Switcher */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950 uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Quick Demo Access (1-Click Instant Login by Industry)</span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">
                Click any industry button below to preview that sector's personalized dashboard immediately, or use your standard login credentials.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Rice Mills', 'Sree Prasanna Agro Mills Ltd')}
                  className="px-3 py-2 bg-white hover:bg-amber-100/70 border border-amber-200 rounded-lg text-xs font-semibold text-slate-900 text-left transition-colors flex items-center justify-between"
                >
                  <span>🌾 Rice Mills</span>
                  <span className="text-[10px] text-amber-700 font-mono">Launch →</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Textile & Cloth Industries', 'Sri Venkateswara Spinning Mills')}
                  className="px-3 py-2 bg-white hover:bg-amber-100/70 border border-amber-200 rounded-lg text-xs font-semibold text-slate-900 text-left transition-colors flex items-center justify-between"
                >
                  <span>🧵 Textile Plant</span>
                  <span className="text-[10px] text-amber-700 font-mono">Launch →</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('Cashew Processing', 'Konaseema Cashew Industries')}
                  className="px-3 py-2 bg-white hover:bg-amber-100/70 border border-amber-200 rounded-lg text-xs font-semibold text-slate-900 text-left transition-colors flex items-center justify-between"
                >
                  <span>🥜 Cashew Processing</span>
                  <span className="text-[10px] text-amber-700 font-mono">Launch →</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('General Manufacturing', 'Apex Heavy Engineering Works')}
                  className="px-3 py-2 bg-white hover:bg-amber-100/70 border border-amber-200 rounded-lg text-xs font-semibold text-slate-900 text-left transition-colors flex items-center justify-between"
                >
                  <span>⚙️ Manufacturing</span>
                  <span className="text-[10px] text-amber-700 font-mono">Launch →</span>
                </button>
              </div>
            </div>

            {/* The Actual CustomerLoginForm Component */}
            <CustomerLoginForm
              onSubmitLogin={handleLoginSubmit}
              onForgotPasswordClick={() => setIsForgotModalOpen(true)}
              externalLoading={formLoading}
              externalError={formError}
            />
          </div>

          {/* Sidebar Column (5 cols): Onboarding & Fast Service Access */}
          <div className="lg:col-span-5 space-y-6">
            {/* Register New Plant Profile Card */}
            <Card variant="industrial" className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <UserPlus className="w-5 h-5 text-amber-600" />
                <h4>New Customer Plant Profile?</h4>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Register your manufacturing mill or processing facility to establish an
                authorized service account for fast on-site dispatches and digital job cards.
              </p>
              <div className="pt-2">
                <Link to={ROUTES.AUTH.REGISTER}>
                  <Button variant="industrial" size="sm" fullWidth rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Register New Plant Account
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Emergency Breakdown Card Without Login */}
            <Card variant="default">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  <span>Immediate Breakdown Dispatch</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3 text-xs sm:text-sm text-slate-700">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Experiencing a critical machine line shutdown? You can submit a direct
                  service request ticket without logging into your portal account.
                </p>
                <div className="pt-1">
                  <Link to={ROUTES.CUSTOMER.SERVICE_REQUEST}>
                    <Button variant="outline" size="sm" fullWidth rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Submit Emergency Service Ticket
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Security Standards Card */}
            <Card variant="flat" className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Enterprise Identity Architecture</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Customer authentication uses encrypted credential transport (TLS).
                Session tokens are handled via secure HTTP-only cookies without storing
                passwords in client localStorage.
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Logout-Ready Session Termination Support</span>
              </div>
            </Card>

            {/* Need Help Card */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-950">
                <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Forgot Your Login Credentials?</span>
              </div>
              <p className="leading-relaxed">
                Use the{' '}
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="font-semibold underline underline-offset-2 hover:text-amber-950 cursor-pointer"
                >
                  Forgot Password tool
                </button>{' '}
                or contact our administration desk at{' '}
                <a
                  href="mailto:support@venkataprasannaenterprises.com"
                  className="font-mono font-medium underline underline-offset-2"
                >
                  support@venkataprasannaenterprises.com
                </a>.
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* Forgot Password Modal Dialog */}
      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
      />
    </div>
  );
};
