import { useRef, useState, type FormEvent } from 'react';
import { Users } from 'lucide-react';
import { ApiError } from '../auth/api';
import { useAuth } from '../auth/AuthContext';
import styles from './Login.module.scss';

function errorMessage(error: unknown): string {
  const status = error instanceof ApiError ? error.status : 0;
  if (error instanceof ApiError && error.message && (status === 422 || status === 429)) {
    return error.message;
  }
  return status === 0
    ? 'We could not reach the server. Check your connection and try again.'
    : 'Something went wrong on the server. Try again in a moment.';
}

export default function Login() {
  const { session, signIn } = useAuth();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, setPending] = useState(false);

  const alert = errors.form ?? (session.status === 'guest' ? session.notice : undefined);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;

    const emailInput = emailRef.current!;
    const invalid = {
      email: emailInput.validity.valueMissing
        ? 'Enter your email address.'
        : emailInput.validity.valid
          ? undefined
          : 'Enter a full email address, like name@company.com.',
      password: password ? undefined : 'Enter your password.',
    };
    setErrors(invalid);
    if (invalid.email || invalid.password) {
      (invalid.email ? emailInput : passwordRef.current!).focus();
      return;
    }

    setPending(true);
    try {
      await signIn(email, password);
    } catch (error) {
      setErrors({ form: errorMessage(error) });
      setPending(false);
      if (error instanceof ApiError && error.status === 422) setPassword('');
      passwordRef.current?.focus();
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.brand}>
          <span className={styles.mark}><Users size={18} /></span>
          <span className={styles.wordmark}>HRMIS</span>
        </div>
        <h1 className={styles.title}>Sign in</h1>

        <div role="alert">
          {alert && <p className={errors.form ? styles.error : styles.notice}>{alert}</p>}
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="login-email">Email</label>
            <input
              ref={emailRef}
              id="login-email"
              className={styles.input}
              type="email"
              autoComplete="username"
              autoFocus
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && <p id="login-email-error" className={styles.fieldError}>{errors.email}</p>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="login-password">Password</label>
            <input
              ref={passwordRef}
              id="login-password"
              className={styles.input}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
            />
            {errors.password && <p id="login-password-error" className={styles.fieldError}>{errors.password}</p>}
          </div>

          <button type="submit" className={styles.submit} disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
