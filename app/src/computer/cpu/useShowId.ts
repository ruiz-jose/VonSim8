import { useEffect, useState } from "react";

/** El registro temporal id se muestra solo si la instrucción tiene un dato inmediato. */
export function useShowId() {
  const [showid, setShowid] = useState(false);

  useEffect(() => {
    const eventListener = (event: Event) => {
      setShowid(!!(event as CustomEvent<{ modeid?: boolean }>).detail.modeid);
    };

    window.addEventListener("instructionChange", eventListener as EventListener);

    return () => {
      window.removeEventListener("instructionChange", eventListener);
    };
  }, []);

  return showid;
}
