/* eslint-disable @typescript-eslint/no-explicit-any */
import { API_BASE_URL, ImageBaseUrl, ImagePath } from "@/src/constants";
import { getUrlWithBasePath } from "./index";

export const isAbsoluteUrl = (url: string): boolean => {
  return /^(https?:|data:|\/\/|blob:)/i.test(url);
};

/** Path portion of an absolute URL, without parsing (this also runs server-side,
 *  where there is no window.location to resolve protocol-relative URLs against). */
const pathnameOf = (url: string): string => {
  const withoutScheme = url.replace(/^(https?:)?\/\//i, "");
  const firstSlash = withoutScheme.indexOf("/");
  return firstSlash === -1 ? "/" : withoutScheme.slice(firstSlash);
};

export const getResolvedImageUrl = (src: any, fallbackSrc?: string): string => {
  const defaultPlaceholder = `${ImagePath}/default3.png`;

  const getUrl = (): string => {
    if (!src) {
      return fallbackSrc || defaultPlaceholder;
    }

    try {
      let sourceString: string;

      if (typeof src === "string") {
        sourceString = src.trim();
      }
      else if (typeof src === "object" && src !== null) {
        sourceString = (src.src || src.url || "").trim();
      }
      else {
        sourceString = String(src).trim();
      }

      if (!sourceString) {
        return fallbackSrc || defaultPlaceholder;
      }

      /*
       * Local-disk paths only. An absolute URL must survive this untouched:
       * a backend media URL is /media/<key>, and the key itself contains
       * "uploads/whatsapp/<type>/", so truncating on the first "/uploads/"
       * rewrote a working proxy URL into a local path whose file was deleted
       * the moment it reached S3 — the image then 404s in every preview while
       * still sending correctly, because sending never goes through here.
       *
       * The absolute branch below already guards this by matching on the path
       * START; it just never got the chance, because this ran first.
       */
      if (!isAbsoluteUrl(sourceString)) {
        if (sourceString.includes("/uploads/")) {
          sourceString = sourceString.substring(sourceString.indexOf("/uploads/"));
        } else if (sourceString.startsWith("uploads/")) {
          sourceString = "/" + sourceString;
        }
      }

      if (isAbsoluteUrl(sourceString)) {
        // Repoints absolute URLs left over from another environment
        // (https://old-host/uploads/...) at the current storage host. Matched on
        // the path START, not anywhere in the string: backend media URLs are
        // /media/<key> where the key itself contains "uploads/whatsapp/image/",
        // and a substring match rewrote those into a local-disk path that 404s.
        if (pathnameOf(sourceString).startsWith("/uploads/")) {
          const storageUrl = ImageBaseUrl || API_BASE_URL || "";
          const baseUrl = storageUrl.endsWith("/") ? storageUrl : `${storageUrl}/`;
          const uploadPath = sourceString.substring(sourceString.indexOf("/uploads/"));
          return `${baseUrl}${uploadPath.substring(1)}`;
        }
        return sourceString;
      }

      if (sourceString.startsWith("/assets/")) {
        return sourceString;
      }

      if (sourceString.startsWith(ImagePath)) {
        return sourceString;
      }

      if (sourceString.startsWith("/_next/")) {
        return sourceString;
      }

      const storageUrl = ImageBaseUrl || API_BASE_URL || "";
      const baseUrl = storageUrl.endsWith("/") ? storageUrl : `${storageUrl}/`;

      if (sourceString.startsWith("/uploads/")) {
        return `${baseUrl}${sourceString.substring(1)}`;
      }

      if (sourceString.startsWith("./")) {
        return `${baseUrl}${sourceString.replace("./", "")}`;
      }

      if (sourceString.startsWith("/images/")) {
        return `/assets${sourceString}`;
      }

      if (sourceString.startsWith("/")) {
        return `${ImagePath}${sourceString}`;
      }

      if (!sourceString.includes("/") && sourceString.includes(".")) {
        return `${baseUrl}${sourceString}`;
      }

      return sourceString.includes("/") ? `${baseUrl}${sourceString.replace(/^\//, "")}` : `${ImagePath}/${sourceString}`;
    } catch (error) {
      console.error("Error resolving image source:", error);
      return fallbackSrc || defaultPlaceholder;
    }
  };

  const resolved = getUrl();
  if (resolved && resolved.startsWith("/") && !resolved.startsWith("//")) {
    return getUrlWithBasePath(resolved);
  }
  return resolved;
};
