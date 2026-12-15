// src/components/common/Image.tsx
import type { MouseEventHandler, SyntheticEvent } from "react";
import { env } from "../../config/env";

interface ImageProps {
  src?: string | null;
  alt?: string;
  title?: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLImageElement>;
  fallback?: string;
}

const Image = ({
  src,
  alt = "Image",
  title,
  className = "",
  onClick,
  fallback = "images/no-profile-photo.webp",
}: ImageProps) => {
  const API_URL =
    env.VITE_API_URL?.replace("/api", "") || "http://localhost:3000";

  const getImageUrl = () => {
    if (!src) return fallback;

    if (src.startsWith("http") || src.startsWith("blob:")) {
      return src;
    }

    if (src.startsWith("/uploads")) {
      return `${API_URL}${src}`;
    }

    return src;
  };

  return (
    <img
      src={getImageUrl()}
      alt={alt}
      title={title || alt}
      className={`object-cover ${onClick ? "cursor-pointer" : ""} ${className}`}
      onClick={onClick}
      onError={(e: SyntheticEvent<HTMLImageElement, Event>) => {
        const img = e.target as HTMLImageElement;
        if (img.src !== window.location.origin + fallback) {
          img.src = fallback;
        }
      }}
    />
  );
};

export default Image;
