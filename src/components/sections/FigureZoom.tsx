"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Below this width the text in the tables is too small to read, so a phone pans instead of shrinking. */
const MIN_READABLE = 860;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A graphic that grows out of the page to its full size and settles back
 * where it came from. Without JavaScript, or with a modified click, it is a
 * plain link to the file. Paper graphics sit on a white sheet; `plain` leaves
 * the image bare, for captures that bring their own background.
 */
export function FigureZoom({
  src,
  alt,
  width,
  height,
  plain = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  plain?: boolean;
}) {
  const thumb = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  /** The already loaded thumbnail, shown under the full file until that arrives; null while closed. */
  const [preview, setPreview] = useState<string | null>(null);
  const open = preview !== null;

  /** Plays the sheet between the thumbnail's place on the page and its own. */
  const play = (direction: "normal" | "reverse") => {
    const from = thumb.current?.getBoundingClientRect();
    const to = sheet.current?.getBoundingClientRect();
    if (!from || !to || calm()) return;
    const timing: KeyframeAnimationOptions = {
      duration: direction === "normal" ? 550 : 320,
      easing: direction === "normal" ? EASE : "cubic-bezier(0.7, 0, 0.84, 0)",
      direction,
      fill: "both",
    };
    veil.current?.animate({ opacity: [0, 1] }, timing);
    return sheet.current?.animate(
      {
        transform: [
          `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
          "none",
        ],
      },
      timing
    );
  };

  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (el && !el.open) {
      closing.current = false;
      el.showModal();
      play("normal");
    }
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const show = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setPreview(e.currentTarget.querySelector("img")?.currentSrc || src);
  };

  const hide = async () => {
    if (closing.current) return;
    closing.current = true;
    try {
      await play("reverse")?.finished;
    } catch {
      // cancelled because the page changed underneath it: nothing left to finish
    }
    dialog.current?.close();
  };

  const ratio = width / height;
  const sheetWidth = `max(${Math.min(width, MIN_READABLE)}px, min(${width}px, 94vw, ${(86 * ratio).toFixed(1)}vh))`;

  return (
    <>
      <a
        ref={thumb}
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        onClick={show}
        aria-haspopup="dialog"
        className={`block cursor-zoom-in ${
          plain ? "overflow-hidden rounded-2xl!" : "rounded-2xl! border border-hairline bg-white p-3 sm:p-5"
        }${open ? " opacity-0" : ""}`}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={plain ? "(max-width: 640px) 92vw, 576px" : "(max-width: 768px) 92vw, 720px"}
          className="h-auto w-full"
        />
      </a>
      {open && (
        <dialog
          ref={dialog}
          aria-label={alt}
          data-lenis-prevent
          onClick={hide}
          onCancel={(e) => {
            e.preventDefault();
            void hide();
          }}
          onClose={() => setPreview(null)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none cursor-zoom-out overflow-auto overscroll-contain bg-transparent p-0 backdrop:bg-transparent"
        >
          <div ref={veil} className="fixed inset-0 bg-bg/90" />
          <div className="relative grid min-h-full w-max min-w-full place-items-center p-4">
            <div
              ref={sheet}
              className={`origin-top-left ${plain ? "overflow-hidden rounded-2xl" : "rounded-2xl bg-white p-3 sm:p-5"}`}
              style={{ width: sheetWidth }}
            >
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                unoptimized
                loading="eager"
                className="h-auto w-full bg-[length:100%_100%]"
                style={{ backgroundImage: `url("${preview}")` }}
              />
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            className="fixed right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full! border border-hairline-strong bg-bg text-text-1"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </dialog>
      )}
    </>
  );
}
