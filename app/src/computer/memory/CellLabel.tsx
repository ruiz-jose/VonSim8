import clsx from "clsx";

/** Rótulo chico en la parte de arriba de una celda. */
export function CellLabel({
  className,
  title,
  children,
}: {
  className?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "pointer-events-none absolute inset-x-0.5 top-[3px] flex h-3 items-center justify-center font-sans text-[11px] font-semibold leading-none",
        className,
      )}
      title={title}
    >
      {typeof children === "string" ? <span className="truncate">{children}</span> : children}
    </span>
  );
}
