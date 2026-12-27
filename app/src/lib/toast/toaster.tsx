import clsx from "clsx";

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/Toast";

import { useToast } from ".";

export function Toaster() {
  const { toastList } = useToast();

  return (
    <ToastProvider>
      {toastList.map(({ id, title, description, action, variant, otherProps }) => (
        <Toast
          key={id}
          {...otherProps}
          variant={variant}
          // En el celular el botón va debajo: al costado, le saca lugar al texto
          className={clsx(
            action && "max-sm:flex-col max-sm:items-stretch max-sm:gap-3 max-sm:space-x-0",
          )}
        >
          <div className="grid gap-1">
            {title && <ToastTitle>{title}</ToastTitle>}
            {description && <ToastDescription>{description}</ToastDescription>}
          </div>
          {action}
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
