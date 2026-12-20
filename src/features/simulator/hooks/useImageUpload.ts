"use client";

import { useCallback } from "react";
import { preparePhotoFromFile } from "../engines/PhotoEngine";
import { useSimulatorStore } from "../store/simulatorStore";

export function useImageUpload() {
  const isUploading = useSimulatorStore((s) => s.isUploadingPhoto);
  const uploadError = useSimulatorStore((s) => s.uploadError);
  const setPhoto = useSimulatorStore((s) => s.setPhoto);
  const setUploadState = useSimulatorStore((s) => s.setUploadState);

  const handleFile = useCallback(
    async (file: File | null | undefined) => {
      if (!file) return;
      setUploadState(true, null);
      try {
        const asset = await preparePhotoFromFile(file);
        setPhoto(asset);
        setUploadState(false, null);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Impossible de charger cette photographie.";
        setUploadState(false, message);
      }
    },
    [setPhoto, setUploadState],
  );

  return {
    isUploading,
    uploadError,
    handleFile,
  };
}
