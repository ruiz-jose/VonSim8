import { createStore, Provider } from "jotai";

import { isRenderingDeferred, onRenderingResumed } from "@/lib/replay-mode";

// I use this global store instead of the default one because
// I want to import it and use it outside of React components.
// Having one declared verbosely helps finding bugs.

export const store = createStore();

// Al rehacer la ejecución para retroceder un paso, los estados intermedios no se
// dibujan: los componentes se actualizan de una vez cuando se reanuda el dibujo
// (ver lib/replay-mode). El código de la simulación usa `store` directamente y
// sigue recibiendo todos los cambios.
const pendingListeners = new Set<() => void>();
onRenderingResumed(() => {
  const listeners = [...pendingListeners];
  pendingListeners.clear();
  listeners.forEach(listener => listener());
});

const reactStore: typeof store = {
  ...store,
  sub: (atom, listener) =>
    store.sub(atom, () => {
      if (isRenderingDeferred()) pendingListeners.add(listener);
      else listener();
    }),
};

export function JotaiProvider(props: React.PropsWithChildren) {
  return <Provider store={reactStore}>{props.children}</Provider>;
}
