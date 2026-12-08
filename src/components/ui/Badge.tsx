import type { ReactNode } from "react";
import styles from "./Badge.module.css";

interface BadgeProps {
  children: ReactNode;
}

/** Small pill label, e.g. "direct" / "transitive". */
export function Badge({ children }: BadgeProps) {
  return <span className={styles.badge}>{children}</span>;
}
