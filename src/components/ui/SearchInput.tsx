import type { InputHTMLAttributes } from "react";
import styles from "./SearchInput.module.css";

interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "type"
> {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name; also used as the placeholder. */
  label: string;
}

/** Controlled search box: the parent owns the text, this just renders it. */
export function SearchInput({ value, onChange, label, ...rest }: SearchInputProps) {
  return (
    <input
      {...rest}
      type="search"
      className={styles.input}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
