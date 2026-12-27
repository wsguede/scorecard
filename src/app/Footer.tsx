import styles from './Footer.module.css';

/** Shows which version of the app is running (the `releases` spec, ADR 0016). */
export function Footer() {
  const version = import.meta.env.VITE_APP_VERSION;
  return (
    <footer class={styles.footer}>{version ? `Version ${version}` : 'Development version'}</footer>
  );
}
