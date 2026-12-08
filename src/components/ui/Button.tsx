import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({ variant = "secondary", className, ...rest }: ButtonProps) {
  const classes = [styles.button, variant === "primary" && styles.primary, className]
    .filter(Boolean)
    .join(" ");
  return <button type="button" {...rest} className={classes} />;
}
