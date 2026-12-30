import { useAuth } from '../auth/AuthContext';
import styles from './Login.module.scss';

/** Shown while the stored session is verified, or when the server cannot be asked. */
export default function SessionCheck() {
  const { session, retry, signOut } = useAuth();

  if (session.status === 'checking') {
    return (
      <main className={styles.page}>
        <p role="status">Checking your session…</p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div role="alert">
          <h1 className={styles.title}>We could not check your session</h1>
          <p className={styles.text}>
            The server did not respond as expected. You are still signed in on this device.
            Check your connection, then try again.
          </p>
        </div>
        <button type="button" className={styles.submit} onClick={retry} autoFocus>Try again</button>
        <button type="button" className={styles.secondary} onClick={signOut}>Log out</button>
      </div>
    </main>
  );
}
