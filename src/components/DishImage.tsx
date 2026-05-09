"use client";

import { useCallback, useEffect, useState } from "react";

/** 与主题一致的 ASCII 占位，任意网络失败时仍可显示 */
const FALLBACK_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect fill="#1a1916" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#c9a962" font-size="20" font-family="system-ui,sans-serif">NO IMAGE</text></svg>`,
  );

type Props = {
  src: string;
  alt: string;
  className?: string;
};

export function DishImage({ src, alt, className }: Props) {
  const [useFallback, setUseFallback] = useState(!src?.trim());

  useEffect(() => {
    setUseFallback(!src?.trim());
  }, [src]);

  const handleError = useCallback(() => {
    setUseFallback(true);
  }, []);

  const url = useFallback ? FALLBACK_SVG : src.trim();

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} className={className} onError={handleError} decoding="async" />
  );
}
