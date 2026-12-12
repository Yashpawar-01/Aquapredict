"use client";

import { useCallback, useEffect, useState } from "react";

export type ApiDataStatus = "loading" | "live" | "fallback";

export interface ApiResource<T> {
  data: T;
  status: ApiDataStatus;
  error: string | null;
  reload: () => void;
}

interface ApiResourceState<T> {
  key: string;
  fallback: T;
  data: T;
  status: ApiDataStatus;
  error: string | null;
}

export function useApiResource<T>(
  key: string,
  fallback: T,
  loader: (signal: AbortSignal) => Promise<T>,
): ApiResource<T> {
  const [resource, setResource] = useState<ApiResourceState<T>>(() => ({
    key,
    fallback,
    data: fallback,
    status: "loading",
    error: null,
  }));
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();

    void loader(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (Array.isArray(result) && result.length === 0) {
          throw new Error("The backend returned no records.");
        }
        setResource({ key, fallback, data: result, status: "live", error: null });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          key,
          fallback,
          data: fallback,
          status: "fallback",
          error: cause instanceof Error ? cause.message : "Unexpected API error.",
        });
      });

    return () => controller.abort();
  }, [attempt, fallback, key, loader]);

  const isCurrentResource = resource.key === key && resource.fallback === fallback;
  return {
    data: isCurrentResource ? resource.data : fallback,
    status: isCurrentResource ? resource.status : "loading",
    error: isCurrentResource ? resource.error : null,
    reload,
  };
}

export function ApiDataNotice({
  status,
  error,
  resource,
}: {
  status: ApiDataStatus;
  error?: string | null;
  resource: string;
}) {
  const message =
    status === "loading"
      ? `Connecting to live ${resource}; sample data is shown meanwhile.`
      : status === "live"
        ? `Live ${resource} from the backend.`
        : `Backend unavailable; showing sample ${resource}.${error ? ` ${error}` : ""}`;

  return (
    <p
      className="text-xs text-gray-500"
      role="status"
      aria-live="polite"
    >
      {message}
    </p>
  );
}
