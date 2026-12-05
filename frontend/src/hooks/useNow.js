import { useEffect, useState } from "react";

// The current time, refreshed every `ms` milliseconds, so "waiting 12 min" keeps counting
const useNow = (ms = 30000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);

  return now;
};

export default useNow;
