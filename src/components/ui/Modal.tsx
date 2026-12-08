import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

interface ModalProps {
  title: string;
  description?: ReactNode;
  /** Called on Escape, backdrop click or the close button. */
  onClose: () => void;
  children: ReactNode;
  /** Action buttons shown at the bottom. */
  footer?: ReactNode;
  /** Element to focus when the modal opens; defaults to the dialog itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Generic accessible dialog. Knows nothing about prefill; any feature can
 * put any content in it.
 *
 * - Rendered through a portal into <body>, so parent CSS (overflow,
 *   z-index) cannot clip it.
 * - role="dialog" + aria-modal + aria-labelledby for screen readers.
 * - Escape and backdrop click close it.
 * - Focus moves into the dialog on open and back to the element that
 *   opened it on close (if that element still exists).
 */
export function Modal({
  title,
  description,
  onClose,
  children,
  footer,
  initialFocusRef,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // Remember what had focus BEFORE the modal opened (during the first render,
  // before anything inside the modal can take focus).
  const [opener] = useState(() =>
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  );

  // An "effect event" always sees the latest onClose, so the keydown
  // listener below is added once, not again whenever the parent re-renders.
  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    // Ignore Escape while an IME (e.g. Japanese input) is composing text.
    if (event.key === "Escape" && !event.isComposing) onClose();
  });

  useEffect(() => {
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // Move focus in on open and back out on close. Written so it also works
  // when StrictMode runs it twice in development (open, close, open).
  useEffect(() => {
    (initialFocusRef?.current ?? dialogRef.current)?.focus();
    return () => {
      if (opener?.isConnected) opener.focus();
    };
  }, [initialFocusRef, opener]);

  return createPortal(
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <header className={styles.header}>
          <div>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className={styles.description}>
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
