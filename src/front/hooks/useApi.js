// useApi.js — load data from the API when a component opens.
//
//   const { data, loading, error, reload, setData } = useApi(() => getDay(id), [id]);
//
// - loading: true while waiting
// - error:   the ApiError if it failed (has .message, .status, .field)
// - reload(): ask again (after a change)
// - setData(): replace the data with a fresh copy the API already sent back
// The second argument works like useEffect: load again when these values change.
import { useCallback, useEffect, useRef, useState } from "react";

export default function useApi(loader, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const requestId = ++lastRequest.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loader();
      // Ignore an old answer that arrives after a newer request.
      if (requestId === lastRequest.current) setData(result);
      return result;
    } catch (err) {
      if (requestId === lastRequest.current) setError(err);
      return null;
    } finally {
      if (requestId === lastRequest.current) setLoading(false);
    }
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, error, loading, reload };
}
