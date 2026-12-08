import { describeError } from "@/utils/describeError";
import styles from "./StatusMessage.module.css";

interface ErrorStateProps {
  error: unknown;
  /** Shows a "Try again" button when provided. */
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { title, detail } = describeError(error);
  return (
    <div className={`${styles.status} ${styles.error}`} role="alert">
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.detail}>{detail}</p>
      {onRetry && (
        <button type="button" className={styles.retry} onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
