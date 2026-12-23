import clsx from "clsx";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/** Ventana centrada sobre la app. Se cierra con Escape, con la X o tocando afuera. */
export function Dialog({
  title,
  icon,
  onClose,
  className,
  testId,
  children,
}: React.PropsWithChildren<{
  title: string;
  icon: string;
  onClose: () => void;
  className?: string;
  testId: string;
}>) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement;
    panelRef.current?.focus();
    return () => {
      if (previous instanceof HTMLButtonElement) previous.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-testid={testId}
        className={clsx(
          "flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-600/60 bg-stone-900 text-white shadow-2xl outline-none",
          className,
        )}
      >
        <div className="flex items-center gap-2 border-b border-stone-700/50 px-4 py-3">
          <span className={clsx(icon, "size-5 text-mantis-400")} />
          <h2 className="font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="ml-auto rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
          >
            <span className="icon-[lucide--x] block size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
