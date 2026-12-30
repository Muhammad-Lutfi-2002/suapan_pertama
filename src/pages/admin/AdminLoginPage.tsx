import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AdminLoginForm } from '../../components/admin/login/AdminLoginForm';
import {
  LoginBrandPanel,
  LoginMobileBanner,
} from '../../components/admin/login/LoginBrandPanel';

export function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:flex-row">
      <LoginMobileBanner />
      <LoginBrandPanel />

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center px-5 pb-6 pt-8 sm:px-8 lg:px-12 lg:py-4">
          <AdminLoginForm />
        </div>

        <footer className="flex flex-col-reverse items-start gap-2 px-5 pb-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12 lg:pb-4">
          <span>
            © {new Date().getFullYear()} Suapan Pertama. Portal internal.
          </span>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-semibold text-ink underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke website
          </Link>
        </footer>
      </main>
    </div>
  );
}
