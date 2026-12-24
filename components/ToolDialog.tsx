"use client";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Mount only on demand, outside hero and catalogue layout styles.
export function ToolDialog({
  onClose,
  title,
  children,
  variant = "",
}: {
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  variant?: string;
}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = viewer.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={viewer}
      className={"tools-dialog " + variant}
      aria-labelledby={id}
      onClick={(e) => {
        if (e.target === e.currentTarget) viewer.current?.close();
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
    >
      <div className="tool-content">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="tool-bar">
          <p className="kicker" id={id}>
            {title}
          </p>
          <button
            type="button"
            className="circle"
            aria-label="Close dialog"
            onClick={() => viewer.current?.close()}
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.querySelector(".site")!,
  );
}
