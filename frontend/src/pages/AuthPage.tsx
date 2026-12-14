import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as authApi from '../api/auth';
import { apiErrorMessage, saveSession } from '../api/client';
import { loginSchema, registerSchema, type LoginValues, type RegisterValues } from '../schemas';
import type { User } from '../types';

interface Props {
  onLoggedIn: (user: User) => void;
}

type Mode = 'login' | 'register';

const eyeIcon = (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default function AuthPage({ onLoggedIn }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [prefillEmail, setPrefillEmail] = useState('');

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirm: '' },
  });

  useEffect(() => {
    document.getElementById('email-input')?.focus({ preventScroll: true });
  }, [mode]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setNotice('');
    setFormError('');
    loginForm.clearErrors();
    registerForm.clearErrors();
    if (next === 'register' && prefillEmail) registerForm.setValue('email', prefillEmail);
    if (next === 'login' && prefillEmail) loginForm.setValue('email', prefillEmail);
  };

  const handleLogin = loginForm.handleSubmit(async (values) => {
    setFormError('');
    try {
      const res = await authApi.login(values.email.trim(), values.password);
      saveSession(res.accessToken, res.user);
      onLoggedIn(res.user);
    } catch (error) {
      setFormError(apiErrorMessage(error, 'Nie udało się zalogować. Sprawdź dane i spróbuj ponownie.'));
    }
  });

  const handleRegister = registerForm.handleSubmit(async (values) => {
    setFormError('');
    try {
      const email = values.email.trim();
      await authApi.register(email, values.password);
      setPrefillEmail(email);
      loginForm.reset({ email, password: '' });
      registerForm.reset({ email, password: '', confirm: '' });
      setMode('login');
      setNotice('Konto utworzone. Zaloguj się teraz tym samym adresem e-mail.');
    } catch (error) {
      setFormError(apiErrorMessage(error, 'Nie udało się założyć konta. Spróbuj ponownie.'));
    }
  });

  const isLogin = mode === 'login';
  const loginErrors = loginForm.formState.errors;
  const registerErrors = registerForm.formState.errors;

  return (
    <>
      <header className="top">
        <div className="top-in">
          <span className="wordmark">BookShelf</span>
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-card" id="auth-card">
          <div className="tabs" role="tablist" aria-label="Logowanie i rejestracja">
            <button
              className="tab"
              type="button"
              role="tab"
              id="tab-login"
              aria-selected={isLogin}
              aria-controls="auth-form"
              tabIndex={isLogin ? 0 : -1}
              onClick={() => switchMode('login')}
            >
              Logowanie
            </button>
            <button
              className="tab"
              type="button"
              role="tab"
              id="tab-register"
              aria-selected={!isLogin}
              aria-controls="auth-form"
              tabIndex={isLogin ? -1 : 0}
              onClick={() => switchMode('register')}
            >
              Rejestracja
            </button>
          </div>

          <h1>{isLogin ? 'Witaj ponownie' : 'Załóż konto'}</h1>
          <p className="auth-sub">
            {isLogin ? 'Zaloguj się, żeby wrócić do swojej półki.' : 'Utwórz konto, żeby zacząć swoją biblioteczkę.'}
          </p>

          {notice ? (
            <p className="notice" role="status">
              {notice}
            </p>
          ) : null}
          {formError ? (
            <p className="field-error" role="alert" style={{ marginTop: 12 }}>
              {formError}
            </p>
          ) : null}

          {isLogin ? (
            <form id="auth-form" noValidate onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="email-input">E-mail</label>
                <input
                  {...loginForm.register('email')}
                  type="email"
                  id="email-input"
                  name="email"
                  autoComplete="username"
                  placeholder="twoj@email.pl"
                  inputMode="email"
                  aria-invalid={Boolean(loginErrors.email)}
                  aria-describedby={loginErrors.email ? 'email-error' : undefined}
                />
                <p className="field-error" id="email-error">
                  {loginErrors.email?.message}
                </p>
              </div>

              <div className="field">
                <label htmlFor="password-input">Hasło</label>
                <div className="input-wrap">
                  <input
                    {...loginForm.register('password')}
                    type={showPass ? 'text' : 'password'}
                    id="password-input"
                    name="password"
                    autoComplete="current-password"
                    placeholder="Wpisz hasło"
                    aria-invalid={Boolean(loginErrors.password)}
                    aria-describedby={loginErrors.password ? 'password-error' : undefined}
                  />
                  <button
                    className="eye-btn"
                    type="button"
                    aria-label={showPass ? 'Ukryj hasło' : 'Pokaż hasło'}
                    aria-pressed={showPass}
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {eyeIcon}
                  </button>
                </div>
                <p className="field-error" id="password-error">
                  {loginErrors.password?.message}
                </p>
              </div>

              <button className="btn-primary" type="submit" disabled={loginForm.formState.isSubmitting}>
                {loginForm.formState.isSubmitting ? 'Logowanie…' : 'Zaloguj się'}
              </button>
            </form>
          ) : (
            <form id="auth-form" noValidate onSubmit={handleRegister}>
              <div className="field">
                <label htmlFor="email-input">E-mail</label>
                <input
                  {...registerForm.register('email')}
                  type="email"
                  id="email-input"
                  name="email"
                  autoComplete="username"
                  placeholder="twoj@email.pl"
                  inputMode="email"
                  aria-invalid={Boolean(registerErrors.email)}
                  aria-describedby={registerErrors.email ? 'email-error' : undefined}
                />
                <p className="field-error" id="email-error">
                  {registerErrors.email?.message}
                </p>
              </div>

              <div className="field">
                <label htmlFor="password-input">Hasło</label>
                <div className="input-wrap">
                  <input
                    {...registerForm.register('password')}
                    type={showPass ? 'text' : 'password'}
                    id="password-input"
                    name="password"
                    autoComplete="new-password"
                    placeholder="Wpisz hasło"
                    aria-invalid={Boolean(registerErrors.password)}
                    aria-describedby={registerErrors.password ? 'password-error' : 'password-hint'}
                  />
                  <button
                    className="eye-btn"
                    type="button"
                    aria-label={showPass ? 'Ukryj hasło' : 'Pokaż hasło'}
                    aria-pressed={showPass}
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {eyeIcon}
                  </button>
                </div>
                <p className="field-hint" id="password-hint">
                  Co najmniej 8 znaków.
                </p>
                <p className="field-error" id="password-error">
                  {registerErrors.password?.message}
                </p>
              </div>

              <div className="field" id="confirm-field">
                <label htmlFor="confirm-input">Powtórz hasło</label>
                <div className="input-wrap">
                  <input
                    {...registerForm.register('confirm')}
                    type={showConfirm ? 'text' : 'password'}
                    id="confirm-input"
                    name="confirm"
                    autoComplete="new-password"
                    placeholder="Wpisz hasło jeszcze raz"
                    aria-invalid={Boolean(registerErrors.confirm)}
                    aria-describedby={registerErrors.confirm ? 'confirm-error' : undefined}
                  />
                  <button
                    className="eye-btn"
                    type="button"
                    aria-label={showConfirm ? 'Ukryj hasło' : 'Pokaż hasło'}
                    aria-pressed={showConfirm}
                    onClick={() => setShowConfirm((v) => !v)}
                  >
                    {eyeIcon}
                  </button>
                </div>
                <p className="field-error" id="confirm-error">
                  {registerErrors.confirm?.message}
                </p>
              </div>

              <button className="btn-primary" type="submit" disabled={registerForm.formState.isSubmitting}>
                {registerForm.formState.isSubmitting ? 'Tworzenie konta…' : 'Załóż konto'}
              </button>
            </form>
          )}

          <p className="switch-note">
            {isLogin ? (
              <>
                Nie masz konta?{' '}
                <button type="button" onClick={() => switchMode('register')}>
                  Załóż konto
                </button>
              </>
            ) : (
              <>
                Masz już konto?{' '}
                <button type="button" onClick={() => switchMode('login')}>
                  Zaloguj się
                </button>
              </>
            )}
          </p>
          <p className="form-note">Twoja półka jest zapisywana na koncie.</p>
        </div>
      </main>
    </>
  );
}
