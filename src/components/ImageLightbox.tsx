import { useEffect, useRef } from 'react';

interface ImageLightboxProps {
  src: string | null;
  alt: string;
  caption?: string;
  onClose: () => void;
}

/**
 * Lightweight native <dialog> lightbox for inspecting project screenshots full size.
 */
export function ImageLightbox({ src, alt, caption, onClose }: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (src) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [src]);

  if (!src) return null;

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label={caption ?? alt}
    >
      <div className="lightbox-inner">
        <div className="lightbox-bar">
          <span className="lightbox-caption">{caption ?? alt}</span>
          <button
            type="button"
            className="note-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            ×
          </button>
        </div>
        <img src={src} alt={alt} className="lightbox-img" />
      </div>
    </dialog>
  );
}
