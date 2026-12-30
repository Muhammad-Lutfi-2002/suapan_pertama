import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { BrandLogo } from '../../common/BrandLogo';
import { Field, Input, fieldErrorId } from '../../ui/Field';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/cn';

type AdminRole = 'OWNER' | 'ADMIN';
type SubmitPhase = 'idle' | 'checking' | 'welcome';

interface RoleOption {
  value: AdminRole;
  label: string;
  hint: string;
  email: string;
  icon: typeof ShieldCheck;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'OWNER',
    label: 'Owner',
    hint: 'Akses penuh',
    email: 'ratna.owner@suapanpertama.id',
    icon: ShieldCheck,
  },
  {
    value: 'ADMIN',
    label: 'Admin Operasional',
    hint: 'Operasional harian',
    email: 'sinta.admin@suapanpertama.id',
    icon: ChefHat,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

interface FormErrors {
  email?: string;
  password?: string;
}

function validateForm(email: string, password: string): FormErrors {
  const errors: FormErrors = {};
  if (!email.trim()) {
    errors.email = 'Masukkan email akun staf Anda.';
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Format email belum tepat. Contoh: nama@suapanpertama.id.';
  }
  if (!password) {
    errors.password = 'Masukkan kata sandi Anda.';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`;
  }
  return errors;
}

// Tujuan setelah masuk: halaman admin yang sempat diminta sebelum sesi habis,
// atau dashboard bila pengguna datang langsung ke halaman login.
function resolveDestination(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  const isAdminPath =
    typeof from === 'string' &&
    (from === '/admin' || from.startsWith('/admin/')) &&
    from !== '/admin/login';
  return isAdminPath ? from : '/admin/dashboard';
}

export function AdminLoginForm() {
  const { content, loginAdmin } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  const [role, setRole] = useState<AdminRole>('OWNER');
  const [email, setEmail] = useState(ROLE_OPTIONS[0].email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [phase, setPhase] = useState<SubmitPhase>('idle');

  const isBusy = phase !== 'idle';

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    []
  );

  const selectRole = (nextRole: AdminRole) => {
    if (isBusy) return;
    setRole(nextRole);
    const option = ROLE_OPTIONS.find((item) => item.value === nextRole);
    if (option) setEmail(option.email);
    setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const syncCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(event.getModifierState('CapsLock'));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;

    const nextErrors = validateForm(email, password);
    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      if (nextErrors.email) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    const destination = resolveDestination(location.state);
    const trimmedEmail = email.trim();

    setPhase('checking');
    timersRef.current.push(
      window.setTimeout(() => {
        loginAdmin(trimmedEmail, role);
        setPhase('welcome');
        timersRef.current.push(
          window.setTimeout(
            () => navigate(destination, { replace: true }),
            520
          )
        );
      }, 600)
    );
  };

  return (
    <div className="w-full max-w-[27rem]">
      <div className="animate-fade-up">
        <BrandLogo className="hidden lg:inline-flex" />
        <p className="flex items-center gap-2.5 text-kicker font-bold uppercase text-terracotta lg:mt-8">
          <span aria-hidden="true" className="h-px w-5 bg-terracotta" />
          Portal Admin
        </p>
        <h1 className="mt-3 font-editorial text-[2.1rem] font-medium leading-[1.08] tracking-[-0.01em] text-ink xl:text-[2.4rem]">
          Selamat datang{' '}
          <em className="italic text-primary">kembali</em>.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
          Masuk dengan akun staf untuk mengelola menu harian, pesanan, dan
          pengiriman Suapan Pertama.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="Formulir masuk portal admin"
        className="mt-6 animate-fade-up space-y-4 md:space-y-5"
        style={{ animationDelay: '90ms' }}
      >
        <div role="radiogroup" aria-labelledby="admin-role-label">
          <div className="flex items-center justify-between gap-2">
            <p
              id="admin-role-label"
              className="text-xs font-bold uppercase tracking-[0.1em] text-muted"
            >
              Peran akses
            </p>
            <span className="rounded-md bg-terracotta-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-terracotta">
              Simulasi
            </span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              const Icon = option.icon;
              return (
                <label key={option.value} className="block cursor-pointer">
                  <input
                    type="radio"
                    name="admin-role"
                    value={option.value}
                    checked={selected}
                    disabled={isBusy}
                    onChange={() => selectRole(option.value)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      'relative flex h-full items-start gap-2.5 rounded-xl border bg-white px-3 py-2.5 pr-7 transition-[border-color,background-color,box-shadow] duration-200 ease-out-soft',
                      'border-line hover:border-line-strong',
                      'peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:shadow-xs',
                      'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                      'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                    )}
                  >
                    <Icon
                      className={cn(
                        'mt-0.5 h-[18px] w-[18px] shrink-0 transition-colors',
                        selected ? 'text-primary' : 'text-muted'
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span
                        className={cn(
                          'block text-[13px] font-bold leading-tight',
                          selected ? 'text-primary' : 'text-ink'
                        )}
                      >
                        {option.label}
                      </span>
                      <span className="mt-1 block text-[11px] leading-tight text-muted">
                        {option.hint}
                      </span>
                    </span>
                    {selected && (
                      <CheckCircle2
                        className="absolute right-2 top-2 h-3.5 w-3.5 animate-pop text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </label>
              );
            })}
          </div>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Pilih peran untuk menguji hak akses sesuai SRS BAB III. Email akun
            akan disesuaikan otomatis.
          </p>
        </div>

        <Field label="Email" htmlFor="admin-email" required error={errors.email}>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              ref={emailRef}
              id="admin-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              spellCheck={false}
              placeholder="nama@suapanpertama.id"
              value={email}
              disabled={isBusy}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={
                errors.email ? fieldErrorId('admin-email') : undefined
              }
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              className="h-12 pl-11 text-[15px]"
            />
          </div>
        </Field>

        <Field
          label="Kata sandi"
          htmlFor="admin-password"
          required
          error={errors.password}
          hint={
            capsLockOn ? (
              <span className="font-semibold text-saffron-strong">
                Caps Lock sedang aktif — periksa kembali kata sandi Anda.
              </span>
            ) : (
              'Mode simulasi: kata sandi apa pun diterima, minimal 6 karakter.'
            )
          }
          labelAction={
            <a
              href={`mailto:${content.contactEmail}?subject=${encodeURIComponent(
                'Reset kata sandi Portal Admin Suapan Pertama'
              )}`}
              title="Hubungi Owner melalui email untuk mengatur ulang akses"
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Lupa kata sandi?
            </a>
          }
        >
          <div className="relative">
            <LockKeyhole
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              ref={passwordRef}
              id="admin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              disabled={isBusy}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={
                errors.password ? fieldErrorId('admin-password') : undefined
              }
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              onKeyDown={syncCapsLock}
              onKeyUp={syncCapsLock}
              onBlur={() => setCapsLockOn(false)}
              className="h-12 pl-11 pr-12 text-[15px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={
                showPassword
                  ? 'Sembunyikan kata sandi'
                  : 'Tampilkan kata sandi'
              }
              aria-pressed={showPassword}
              aria-controls="admin-password"
              disabled={isBusy}
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-tint hover:text-ink disabled:pointer-events-none disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <div>
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={phase === 'checking'}
            disabled={isBusy}
            className={cn(
              'group h-12 text-[15px]',
              phase === 'welcome' &&
                'bg-leaf-strong shadow-none hover:bg-leaf-strong'
            )}
          >
            {phase === 'idle' && (
              <>
                Masuk ke Dashboard
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
            {phase === 'checking' && 'Memeriksa akun…'}
            {phase === 'welcome' && (
              <>
                <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />
                Berhasil — membuka dashboard…
              </>
            )}
          </Button>
          <p role="status" aria-live="polite" className="sr-only">
            {phase === 'checking'
              ? 'Memeriksa akun.'
              : phase === 'welcome'
                ? 'Berhasil masuk. Membuka dashboard.'
                : ''}
          </p>
        </div>
      </form>

      <p
        className="mt-5 flex animate-fade-up items-center justify-center gap-1.5 text-center text-xs text-muted"
        style={{ animationDelay: '160ms' }}
      >
        <ShieldCheck
          className="h-3.5 w-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        Akses khusus staf — aktivitas admin tercatat di log audit.
      </p>
    </div>
  );
}
