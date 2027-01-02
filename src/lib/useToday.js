import { useEffect, useState } from "react";
import { todayKey } from "./dates";

// Refresh on return from a suspended tab as well as at the next minute.
export function useToday(timeZone) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return todayKey(now, timeZone);
}
