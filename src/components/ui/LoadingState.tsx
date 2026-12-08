import styles from "./StatusMessage.module.css";

interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className={styles.status} role="status" aria-live="polite">
      {label}
    </div>
  );
}
