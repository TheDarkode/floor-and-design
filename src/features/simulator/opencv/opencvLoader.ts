"use client";

import type * as CV from "@techstark/opencv-js";

export type OpenCVInstance = typeof CV;

type OpenCVModuleLike = OpenCVInstance & {
  onRuntimeInitialized?: () => void;
};

declare global {
  interface Window {
    cv?: OpenCVModuleLike | Promise<OpenCVInstance>;
  }
}

const OPENCV_SCRIPT_URL = "/opencv/opencv.js";

let cachedCv: OpenCVInstance | null = null;
let loadingPromise: Promise<OpenCVInstance> | null = null;

function injectOpenCVScript(timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.cv) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-opencv-loader="true"]`,
    );
    if (existing) {
      if (window.cv) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Échec du chargement de /opencv/opencv.js.")),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = OPENCV_SCRIPT_URL;
    script.async = true;
    script.dataset.opencvLoader = "true";

    const timer = window.setTimeout(() => {
      reject(
        new Error("Délai de chargement du script OpenCV.js dépassé."),
      );
    }, timeoutMs);

    script.onload = () => {
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error("Impossible de charger /opencv/opencv.js."));
    };

    document.head.appendChild(script);
  });
}

/**
 * Dynamically load and initialize OpenCV.js from `public/opencv/opencv.js`
 * on the client only. Uses `@techstark/opencv-js` solely for strict TypeScript
 * types so Next.js / Turbopack never bundles Node/Emscripten `fs` shims.
 */
export async function loadOpenCV(timeoutMs = 25000): Promise<OpenCVInstance> {
  if (typeof window === "undefined") {
    throw new Error("OpenCV.js ne peut être initialisé que dans le navigateur.");
  }

  if (cachedCv) {
    return cachedCv;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {
    await injectOpenCVScript(timeoutMs);

    const rawModule = window.cv;
    if (!rawModule) {
      throw new Error("OpenCV.js chargé mais objet global `window.cv` absent.");
    }

    let cv: OpenCVModuleLike;
    if (rawModule instanceof Promise) {
      cv = (await rawModule) as OpenCVModuleLike;
    } else if (typeof (rawModule as { Mat?: unknown }).Mat === "function") {
      cv = rawModule;
    } else {
      cv = await new Promise<OpenCVModuleLike>((resolve, reject) => {
        const timer = window.setTimeout(() => {
          reject(
            new Error(
              "Délai d'initialisation d'OpenCV.js dépassé. Rechargez la page.",
            ),
          );
        }, timeoutMs);

        const prevHandler = rawModule.onRuntimeInitialized;
        rawModule.onRuntimeInitialized = () => {
          window.clearTimeout(timer);
          if (typeof prevHandler === "function") prevHandler();
          resolve(rawModule);
        };
      });
    }

    if (!cv || typeof cv.getPerspectiveTransform !== "function") {
      throw new Error(
        "OpenCV.js s'est chargé mais les fonctions de géométrie sont absentes.",
      );
    }

    cachedCv = cv;
    return cv;
  })().catch((err) => {
    loadingPromise = null;
    throw err instanceof Error
      ? err
      : new Error("Impossible d'initialiser OpenCV.js.");
  });

  return loadingPromise;
}

export function getLoadedOpenCV(): OpenCVInstance | null {
  return cachedCv;
}
