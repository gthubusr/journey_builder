import type { ReactNode } from "react";
import styles from "./StatusMessage.module.css";

interface EmptyStateProps {
  children: ReactNode;
}

export function EmptyState({ children }: EmptyStateProps) {
  return <div className={styles.status}>{children}</div>;
}
