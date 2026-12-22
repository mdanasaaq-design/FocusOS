import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";

const cx = (...values) => values.filter(Boolean).join(" ");

const BUTTON_VARIANTS = {
  primary: "focusos-button-primary",
  secondary: "focusos-button-secondary",
  ghost: "focusos-button-ghost",
  danger: "focusos-button-danger",
};

const BUTTON_SIZES = {
  sm: "focusos-button-sm",
  md: "",
  lg: "focusos-button-lg",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx("focusos-button focusos-interactive", BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary, BUTTON_SIZES[size] || "", className)}
    >
      {loading ? <Spinner size="sm" /> : leadingIcon}
      {children}
      {!loading && trailingIcon}
    </button>
  );
}

export function IconButton({ label, icon, className = "", type = "button", ...props }) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={props.title || label}
      className={cx("focusos-icon-button focusos-interactive", className)}
    >
      {icon}
    </button>
  );
}

export function TextInput({ className = "", invalid = false, ...props }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cx("focusos-input", className)}
    />
  );
}

export function SelectInput({ className = "", invalid = false, children, ...props }) {
  return (
    <select
      {...props}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cx("focusos-input", className)}
    >
      {children}
    </select>
  );
}

export function TextArea({ className = "", invalid = false, ...props }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cx("focusos-input focusos-textarea py-2", className)}
    />
  );
}

export function Field({ id, label, hint, error, required = false, children, className = "" }) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id || controlId,
        "aria-describedby": [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
        "aria-invalid": error ? true : children.props["aria-invalid"],
        required: required || children.props.required,
      })
    : children;

  return (
    <div className={cx("focusos-field", className)}>
      {label && (
        <label className="focusos-field-label" htmlFor={controlId}>
          {label}{required ? <span aria-hidden="true"> *</span> : null}
        </label>
      )}
      {control}
      {hint && <p id={hintId} className="focusos-field-hint">{hint}</p>}
      {error && <p id={errorId} className="focusos-field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Card({ as: Element = "section", children, className = "", ...props }) {
  return <Element {...props} className={cx("focusos-card", className)}>{children}</Element>;
}

const BADGE_TONES = {
  neutral: "text-parchment-200 bg-ink-700",
  success: "text-teal-400 bg-ink-900",
  warning: "text-brass-400 bg-ink-900",
  danger: "text-clay-400 bg-ink-900",
};

export function Badge({ tone = "neutral", children, className = "" }) {
  return (
    <span className={cx("focusos-badge", BADGE_TONES[tone] || BADGE_TONES.neutral, className)}>
      {children}
    </span>
  );
}

export function Alert({ tone = "info", title, children, className = "" }) {
  const urgent = tone === "danger";
  return (
    <div className={cx("focusos-alert", className)} data-tone={tone} role={urgent ? "alert" : "status"}>
      <div className="min-w-0">
        {title && <p className="text-sm font-semibold">{title}</p>}
        {children && <div className={cx("text-sm leading-6", title && "mt-1")}>{children}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action, icon, className = "" }) {
  return (
    <section className={cx("focusos-empty-state", className)}>
      {icon && <div className="text-parchment-300" aria-hidden="true">{icon}</div>}
      <div className="max-w-md">
        {title && <h2 className="text-lg font-semibold">{title}</h2>}
        {description && <p className="mt-2 text-sm leading-6 text-parchment-300">{description}</p>}
      </div>
      {action}
    </section>
  );
}

export function Spinner({ label = "Loading", size = "md", className = "" }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)} role="status" aria-label={label}>
      <span className={cx("focusos-spinner", size === "sm" && "focusos-spinner-sm")} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Skeleton({ className = "", rounded = "rounded-md" }) {
  return <span className={cx("block animate-pulse bg-ink-700/80", rounded, className)} aria-hidden="true" />;
}

export function Divider({ className = "" }) {
  return <hr className={cx("border-0 border-t border-ink-600/80", className)} />;
}

export function NavigationRow({ href, label, icon, active = false, badge, onClick, className = "" }) {
  const classes = cx("focusos-nav-row focusos-interactive", className);
  const content = (
    <>
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge}
    </>
  );

  if (href) {
    return <a href={href} className={classes} aria-current={active ? "page" : undefined}>{content}</a>;
  }

  return (
    <button type="button" className={classes} data-active={active ? "true" : undefined} aria-current={active ? "page" : undefined} onClick={onClick}>
      {content}
    </button>
  );
}

export function MenuDisclosure({ label, children, className = "", align = "start" }) {
  return (
    <details className={cx("relative", className)}>
      <summary className="focusos-button focusos-button-secondary focusos-interactive list-none cursor-pointer">
        {label}
      </summary>
      <div className={cx("absolute z-30 mt-2 min-w-48 rounded-control border border-ink-500 bg-ink-900 p-2 shadow-overlay", align === "end" ? "right-0" : "left-0")}>
        {children}
      </div>
    </details>
  );
}

export function Dialog({ open, onClose, title, description, children, footer, closeLabel = "Close", className = "" }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    return undefined;
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={cx("focusos-dialog", className)}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
    >
      {(title || onClose) && (
        <header className="focusos-dialog-header">
          <div className="min-w-0">
            {title && <h2 id={titleId} className="text-lg font-semibold">{title}</h2>}
            {description && <p id={descriptionId} className="mt-1 text-sm leading-6 text-parchment-300">{description}</p>}
          </div>
          {onClose && <IconButton label={closeLabel} icon={<span aria-hidden="true">×</span>} onClick={() => dialogRef.current?.close()} />}
        </header>
      )}
      <div className="focusos-dialog-body">{children}</div>
      {footer && <footer className="focusos-dialog-footer">{footer}</footer>}
    </dialog>
  );
}

export function Table({ children, className = "", caption }) {
  return (
    <div className="focusos-table-wrap">
      <table className={cx("focusos-table", className)}>
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children, ...props }) {
  return <thead {...props}>{children}</thead>;
}

export function TableBody({ children, ...props }) {
  return <tbody {...props}>{children}</tbody>;
}

export function TableRow({ children, ...props }) {
  return <tr {...props}>{children}</tr>;
}

export function TableHeaderCell({ children, scope = "col", ...props }) {
  return <th {...props} scope={scope}>{children}</th>;
}

export function TableCell({ children, ...props }) {
  return <td {...props}>{children}</td>;
}
