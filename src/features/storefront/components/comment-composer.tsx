"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type RefObject,
} from "react";
import Image from "next/image";
import { StoreIcon } from "./store-icon";

export type LocalCommentMedia =
  | { kind: "photo"; url: string; name?: string }
  | { kind: "gif"; url: string; alt?: string };

export type CommentPickerMode = "emoji" | "gif" | null;

type EmojiCategory = {
  id: "popular" | "reactions" | "culture";
  label: string;
  emojis: readonly string[];
};

const EMOJI_CATEGORIES: readonly EmojiCategory[] = [
  {
    id: "popular",
    label: "Popular",
    emojis: [
      "❤️", "🔥", "🖤", "💯", "🙌", "👏",
      "✨", "👀", "🫡", "😍", "😮", "😂",
      "🥹", "🤍", "💚", "⚡", "👑", "🫶",
    ],
  },
  {
    id: "reactions",
    label: "Reactions",
    emojis: [
      "😎", "🤩", "😮‍💨", "🤌", "😭", "🤯",
      "😏", "🥳", "🙏", "💪", "🤝", "✌️",
      "🤟", "👌", "👍", "💥", "🌟", "💫",
    ],
  },
  {
    id: "culture",
    label: "Street",
    emojis: [
      "📍", "🧵", "🧥", "🧢", "👟", "🎒",
      "🕶️", "🎧", "🎤", "🎬", "📸", "🌃",
      "🏙️", "🚀", "🛸", "🏁", "🔗", "🏷️",
    ],
  },
];

const TENOR_API_KEY = process.env.NEXT_PUBLIC_TENOR_API_KEY?.trim() ?? "";
const GIPHY_API_KEY = process.env.NEXT_PUBLIC_GIPHY_API_KEY?.trim() ?? "";
const HAS_LIVE_GIF_API = Boolean(GIPHY_API_KEY || TENOR_API_KEY);

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/heic";
const MAX_RAW_PHOTO_BYTES = 12 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 720;
const MAX_GIF_BYTES = 1.2 * 1024 * 1024;

type GifItem = {
  id: string;
  previewUrl: string;
  url: string;
  alt: string;
};

function isAllowedPhotoFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === "image/gif" || mime === "image/svg+xml") return false;
  if (mime.startsWith("image/")) return true;
  if (!mime) return /\.(jpe?g|png|webp|avif|heic)$/i.test(file.name);
  return false;
}

function isAllowedGifFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === "image/gif") return true;
  if (!mime) return /\.gif$/i.test(file.name);
  return false;
}

function parseHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

async function compressPhotoToDataUrl(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const largest = Math.max(img.naturalWidth, img.naturalHeight);
      const scale = largest > MAX_PHOTO_DIMENSION ? MAX_PHOTO_DIMENSION / largest : 1;
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not process photo."));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      } catch {
        reject(new Error("Could not process photo."));
      }
    };
    img.onerror = () => reject(new Error("Unsupported photo format."));
    img.src = dataUrl;
  });
}

export async function prepareCommentPhoto(
  file: File,
): Promise<{ media: LocalCommentMedia } | { error: string }> {
  if (file.type.toLowerCase() === "image/gif" || /\.gif$/i.test(file.name)) {
    return { error: "Use the GIF button to attach animated GIFs." };
  }
  if (!isAllowedPhotoFile(file)) {
    return { error: "Photos only (JPG, PNG, WebP, AVIF, or HEIC)." };
  }
  if (file.size > MAX_RAW_PHOTO_BYTES) {
    return { error: "Photo is too large (max 12 MB)." };
  }
  try {
    const compressed = await compressPhotoToDataUrl(file);
    return { media: { kind: "photo", url: compressed, name: file.name } };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not attach photo." };
  }
}

export function ComposerSmileIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8.5 14.5a4.2 4.2 0 0 0 7 0" />
      <circle cx="9" cy="10" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ComposerPhotoIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.75" cy="9.25" r="1.4" />
      <path d="m21 15.5-4.7-4.7a1.5 1.5 0 0 0-2.12 0L6.5 18.5" />
    </svg>
  );
}

export function ComposerGifBadge({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-[18px] items-center justify-center rounded-[5px] border border-current px-1 font-mono text-[8.5px] font-bold leading-none tracking-[0.04em] ${className}`}
    >
      GIF
    </span>
  );
}

export function CommentModalComposer({
  postId,
  inputRef,
  draft,
  onDraftChange,
  attachment,
  onAttachmentChange,
  activePicker,
  onActivePickerChange,
  storageError = "",
  onSubmitComment,
}: {
  postId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  draft: string;
  onDraftChange: (value: string) => void;
  attachment: LocalCommentMedia | null;
  onAttachmentChange: (media: LocalCommentMedia | null) => void;
  activePicker: CommentPickerMode;
  onActivePickerChange: (mode: CommentPickerMode) => void;
  storageError?: string;
  onSubmitComment: (text: string, media?: LocalCommentMedia) => boolean;
}) {
  const [emojiTab, setEmojiTab] = useState<EmojiCategory["id"]>("popular");
  const [gifQuery, setGifQuery] = useState("");
  const [gifResults, setGifResults] = useState<GifItem[]>([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifApiError, setGifApiError] = useState("");
  const [gifUrlDraft, setGifUrlDraft] = useState("");
  const [error, setError] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const containerRef = useRef<HTMLFormElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const gifFileInputRef = useRef<HTMLInputElement>(null);

  // Close open popover when clicking outside the composer container
  useEffect(() => {
    if (!activePicker) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onActivePickerChange(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [activePicker, onActivePickerChange]);

  // Live GIF search when NEXT_PUBLIC_GIPHY_API_KEY or NEXT_PUBLIC_TENOR_API_KEY is configured
  useEffect(() => {
    if (activePicker !== "gif" || !HAS_LIVE_GIF_API) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setGifLoading(true);
      setGifApiError("");
      try {
        const trimmed = gifQuery.trim();
        if (GIPHY_API_KEY) {
          const endpoint = trimmed
            ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY_API_KEY)}&q=${encodeURIComponent(trimmed)}&limit=12&rating=pg-13`
            : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(GIPHY_API_KEY)}&limit=12&rating=pg-13`;
          const res = await fetch(endpoint, { signal: controller.signal });
          if (!res.ok) throw new Error("GIF search failed.");
          const json = (await res.json()) as {
            data?: Array<{
              id: string;
              title?: string;
              images?: {
                fixed_width?: { url?: string };
                original?: { url?: string };
              };
            }>;
          };
          const items: GifItem[] = (json.data ?? [])
            .map((entry) => {
              const url = entry.images?.original?.url ?? entry.images?.fixed_width?.url ?? "";
              const previewUrl = entry.images?.fixed_width?.url ?? url;
              return {
                id: entry.id,
                url,
                previewUrl,
                alt: entry.title?.trim() || "GIF",
              };
            })
            .filter((item) => Boolean(item.url));
          setGifResults(items);
        } else if (TENOR_API_KEY) {
          const endpoint = trimmed
            ? `https://tenor.googleapis.com/v2/search?key=${encodeURIComponent(TENOR_API_KEY)}&q=${encodeURIComponent(trimmed)}&limit=12&contentfilter=medium&media_filter=tinygif,gif`
            : `https://tenor.googleapis.com/v2/featured?key=${encodeURIComponent(TENOR_API_KEY)}&limit=12&contentfilter=medium&media_filter=tinygif,gif`;
          const res = await fetch(endpoint, { signal: controller.signal });
          if (!res.ok) throw new Error("GIF search failed.");
          const json = (await res.json()) as {
            results?: Array<{
              id: string;
              content_description?: string;
              media_formats?: {
                tinygif?: { url?: string };
                gif?: { url?: string };
              };
            }>;
          };
          const items: GifItem[] = (json.results ?? [])
            .map((entry) => {
              const url =
                entry.media_formats?.gif?.url ?? entry.media_formats?.tinygif?.url ?? "";
              const previewUrl = entry.media_formats?.tinygif?.url ?? url;
              return {
                id: entry.id,
                url,
                previewUrl,
                alt: entry.content_description?.trim() || "GIF",
              };
            })
            .filter((item) => Boolean(item.url));
          setGifResults(items);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setGifApiError("Could not load live GIFs right now.");
          setGifResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setGifLoading(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activePicker, gifQuery]);

  const insertEmoji = useCallback(
    (emoji: string) => {
      const input = inputRef.current;
      const start = input?.selectionStart ?? draft.length;
      const end = input?.selectionEnd ?? draft.length;
      const next = `${draft.slice(0, start)}${emoji}${draft.slice(end)}`;
      onDraftChange(next);
      setError("");
      window.requestAnimationFrame(() => {
        if (!input) return;
        input.focus({ preventScroll: true });
        const pos = start + emoji.length;
        try {
          input.setSelectionRange(pos, pos);
        } catch {
          // Ignore selection errors on unsupported browsers
        }
      });
    },
    [draft, inputRef, onDraftChange],
  );

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setProcessingPhoto(true);
    try {
      const result = await prepareCommentPhoto(file);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onAttachmentChange(result.media);
      onActivePickerChange(null);
      inputRef.current?.focus({ preventScroll: true });
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleGifFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    if (!isAllowedGifFile(file)) {
      setError("Please select a .gif file.");
      return;
    }
    if (file.size > MAX_GIF_BYTES) {
      setError("GIF file is too large for local storage (max 1.2 MB). Paste a GIF URL instead.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      onAttachmentChange({ kind: "gif", url: dataUrl, alt: file.name.replace(/\.gif$/i, "") });
      onActivePickerChange(null);
      inputRef.current?.focus({ preventScroll: true });
    } catch {
      setError("Could not attach GIF.");
    }
  };

  const handleAttachGifUrl = () => {
    setError("");
    const parsed = parseHttpUrl(gifUrlDraft);
    if (!parsed) {
      setError("Enter a valid http:// or https:// GIF URL.");
      return;
    }
    onAttachmentChange({ kind: "gif", url: parsed, alt: "GIF" });
    setGifUrlDraft("");
    onActivePickerChange(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const canPost = Boolean(draft.trim() || attachment) && !processingPhoto;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canPost) return;
    setError("");
    const saved = onSubmitComment(draft, attachment ?? undefined);
    if (saved) {
      onDraftChange("");
      onAttachmentChange(null);
      onActivePickerChange(null);
    }
  };

  const currentEmojiList =
    EMOJI_CATEGORIES.find((cat) => cat.id === emojiTab)?.emojis ?? EMOJI_CATEGORIES[0].emojis;

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      className="relative shrink-0 border-t border-zinc-200/80 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 dark:border-white/10"
    >
      {/* Hidden strict file inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        onChange={handlePhotoChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <input
        ref={gifFileInputRef}
        type="file"
        accept="image/gif"
        onChange={handleGifFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Emoji Popover */}
      {activePicker === "emoji" ? (
        <div
          role="dialog"
          aria-label="Choose an emoji"
          className="absolute bottom-[calc(100%+8px)] left-4 right-4 z-20 rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-2xl dark:border-white/15 dark:bg-[#181818]"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {EMOJI_CATEGORIES.map((category) => {
                const active = emojiTab === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setEmojiTab(category.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold transition-colors ${
                      active
                        ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label="Close emoji picker"
              onClick={() => onActivePickerChange(null)}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <StoreIcon name="close" size={13} />
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {currentEmojiList.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`Insert ${emoji}`}
                onClick={() => insertEmoji(emoji)}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl text-[20px] transition-colors hover:bg-zinc-100 active:scale-95 dark:hover:bg-white/10"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* GIF Popover */}
      {activePicker === "gif" ? (
        <div
          role="dialog"
          aria-label="Attach a GIF"
          className="scrollbar-hide absolute bottom-[calc(100%+8px)] left-4 right-4 z-20 max-h-[min(320px,52dvh)] overflow-y-auto rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-2xl dark:border-white/15 dark:bg-[#181818]"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-sans text-[12px] font-semibold tracking-tight text-zinc-950 dark:text-white">
              Attach GIF
            </span>
            <button
              type="button"
              aria-label="Close GIF picker"
              onClick={() => onActivePickerChange(null)}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <StoreIcon name="close" size={13} />
            </button>
          </div>

          {HAS_LIVE_GIF_API ? (
            <div className="mb-3">
              <input
                type="search"
                value={gifQuery}
                onChange={(event) => setGifQuery(event.target.value)}
                placeholder={GIPHY_API_KEY ? "Search GIPHY..." : "Search Tenor..."}
                className="pill-input h-9 w-full rounded-full border border-zinc-200/90 bg-zinc-100/80 px-3.5 font-sans text-[12.5px] text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950/35 focus:bg-white dark:border-white/12 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/30"
              />
              {gifLoading ? (
                <p className="py-5 text-center font-sans text-[12px] text-zinc-400 dark:text-neutral-500">
                  Loading GIFs...
                </p>
              ) : gifApiError ? (
                <p className="py-3 text-center font-sans text-[11.5px] text-zinc-500 dark:text-neutral-400">
                  {gifApiError}
                </p>
              ) : gifResults.length > 0 ? (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {gifResults.map((gif) => (
                    <button
                      key={gif.id}
                      type="button"
                      onClick={() => {
                        onAttachmentChange({ kind: "gif", url: gif.url, alt: gif.alt });
                        onActivePickerChange(null);
                        inputRef.current?.focus({ preventScroll: true });
                      }}
                      className="group relative aspect-square cursor-pointer overflow-hidden rounded-xl border border-zinc-200/70 bg-zinc-100 dark:border-white/10 dark:bg-white/[0.05]"
                    >
                      <Image
                        src={gif.previewUrl}
                        alt={gif.alt}
                        fill
                        unoptimized
                        sizes="140px"
                        className="object-cover transition-transform duration-150 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-center font-sans text-[12px] text-zinc-400 dark:text-neutral-500">
                  No GIFs matched &ldquo;{gifQuery.trim()}&rdquo;.
                </p>
              )}
            </div>
          ) : null}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => gifFileInputRef.current?.click()}
              className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-200/90 bg-zinc-50 font-sans text-[12.5px] font-semibold text-zinc-900 transition-colors hover:border-zinc-950/30 hover:bg-zinc-100 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:hover:border-white/30 dark:hover:bg-white/10"
            >
              <ComposerGifBadge />
              <span>Upload .gif from device</span>
            </button>

            <div className="flex h-9 items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-100/80 pl-3.5 pr-1 transition-colors focus-within:border-zinc-950/35 focus-within:bg-white dark:border-white/12 dark:bg-white/[0.06] dark:focus-within:border-white/30 dark:focus-within:bg-[#121212]">
              <input
                type="url"
                value={gifUrlDraft}
                onChange={(event) => setGifUrlDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAttachGifUrl();
                  }
                }}
                placeholder="Paste direct GIF URL (https://...)"
                className="pill-input h-full min-w-0 flex-1 bg-transparent font-sans text-[12px] text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
              />
              <button
                type="button"
                disabled={!gifUrlDraft.trim()}
                onClick={handleAttachGifUrl}
                className={`h-7 shrink-0 rounded-full px-3 font-sans text-[11.5px] font-semibold transition-all ${
                  gifUrlDraft.trim()
                    ? "cursor-pointer !bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black"
                    : "cursor-not-allowed text-zinc-400 dark:text-neutral-500"
                }`}
              >
                Use
              </button>
            </div>

            {!HAS_LIVE_GIF_API ? (
              <p className="font-sans text-[10.5px] leading-relaxed text-zinc-400 dark:text-neutral-500">
                Add <code className="font-mono text-[10px]">NEXT_PUBLIC_GIPHY_API_KEY</code> or{" "}
                <code className="font-mono text-[10px]">NEXT_PUBLIC_TENOR_API_KEY</code> in{" "}
                <code className="font-mono text-[10px]">.env.local</code> for live GIF search.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Attached Photo / GIF Preview */}
      {attachment ? (
        <div className="mb-2.5 flex items-start gap-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-2 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200/70 bg-black/5 dark:border-white/10 dark:bg-white/[0.06]">
            <Image
              src={attachment.url}
              alt={attachment.kind === "gif" ? attachment.alt || "Attached GIF" : attachment.name || "Attached photo"}
              fill
              unoptimized
              sizes="64px"
              className="object-cover"
            />
            {attachment.kind === "gif" ? (
              <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.06em] !text-white">
                GIF
              </span>
            ) : null}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-sans text-[12px] font-semibold text-zinc-900 dark:text-white">
              {attachment.kind === "gif" ? "GIF attached" : "Photo attached"}
            </p>
            <p className="truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
              {attachment.kind === "gif"
                ? attachment.alt || "Ready to post"
                : attachment.name || "Photo ready to post"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Remove attachment"
            onClick={() => onAttachmentChange(null)}
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200/80 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/15 dark:hover:text-white"
          >
            <StoreIcon name="close" size={13} />
          </button>
        </div>
      ) : null}

      {/* Inline validation / status notice */}
      {error || storageError ? (
        <p className="mb-2 px-1 font-sans text-[11.5px] text-red-600 dark:text-red-400">
          {error || storageError}
        </p>
      ) : null}

      {/* Pill Composer */}
      <div className="flex h-11 items-center gap-1 rounded-full border border-zinc-200/90 bg-zinc-100/80 pl-1.5 pr-1.5 transition-colors focus-within:border-zinc-950/35 focus-within:bg-white dark:border-white/12 dark:bg-white/[0.06] dark:focus-within:border-white/30 dark:focus-within:bg-[#121212]">
        <button
          type="button"
          aria-label="Add emoji"
          aria-expanded={activePicker === "emoji"}
          onClick={() => {
            setError("");
            onActivePickerChange(activePicker === "emoji" ? null : "emoji");
          }}
          className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
            activePicker === "emoji"
              ? "bg-zinc-200/90 text-zinc-950 dark:bg-white/15 dark:text-white"
              : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          }`}
        >
          <ComposerSmileIcon />
        </button>

        <label htmlFor={`modal-comment-${postId}`} className="sr-only">
          Add a comment
        </label>
        <input
          ref={inputRef}
          id={`modal-comment-${postId}`}
          type="text"
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={processingPhoto ? "Preparing photo..." : "Add a comment..."}
          className="pill-input h-full min-w-0 flex-1 bg-transparent px-1 font-sans text-[13.5px] text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
        />

        <button
          type="button"
          aria-label="Attach GIF"
          aria-expanded={activePicker === "gif"}
          title="Attach GIF"
          onClick={() => {
            setError("");
            onActivePickerChange(activePicker === "gif" ? null : "gif");
          }}
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-1.5 transition-colors ${
            activePicker === "gif" || attachment?.kind === "gif"
              ? "bg-zinc-200/90 text-zinc-950 dark:bg-white/15 dark:text-white"
              : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          }`}
        >
          <ComposerGifBadge />
        </button>

        <button
          type="button"
          aria-label="Attach photo"
          title="Attach photo only"
          disabled={processingPhoto}
          onClick={() => {
            setError("");
            onActivePickerChange(null);
            photoInputRef.current?.click();
          }}
          className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
            attachment?.kind === "photo"
              ? "bg-zinc-200/90 text-zinc-950 dark:bg-white/15 dark:text-white"
              : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          } ${processingPhoto ? "opacity-50" : ""}`}
        >
          <ComposerPhotoIcon />
        </button>

        <button
          type="submit"
          disabled={!canPost}
          className={`ml-0.5 h-8 shrink-0 rounded-full px-3.5 font-sans text-[12.5px] font-semibold transition-all ${
            canPost
              ? "cursor-pointer !bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
              : "cursor-not-allowed text-zinc-400 dark:text-neutral-500"
          }`}
        >
          Post
        </button>
      </div>
    </form>
  );
}
