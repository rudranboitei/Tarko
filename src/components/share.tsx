"use client";
import { useEffect, useState } from "react";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

/**
 * Shows the picture card and sends it. The picture is fetched once, up front,
 * so the share sheet can open straight from the tap.
 */
export function ShareCard({ card, path, text }: { card: string; path: string; text: string }) {
  const [image, setImage] = useState<{ src: string; file: File; url: string } | "failed" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let src = "";
    fetch(card, { signal: controller.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error())))
      .then((blob) => {
        src = URL.createObjectURL(blob);
        setImage({ src, url: card, file: new File([blob], "tarko.png", { type: "image/png" }) });
      })
      .catch(() => {
        if (!controller.signal.aborted) setImage("failed");
      });
    return () => {
      controller.abort();
      if (src) URL.revokeObjectURL(src);
    };
  }, [card]);

  const ready = image && image !== "failed" && image.url === card ? image : null;
  const message = () => `${text} ${location.origin}${path}`;

  async function send() {
    setBusy(true);
    setNote("");
    try {
      if (ready && navigator.canShare?.({ files: [ready.file] })) {
        await navigator.share({ files: [ready.file], text: message() });
      } else {
        // No file sharing here (most computers): WhatsApp gets the link, which previews the card.
        const wa = `https://wa.me/?text=${encodeURIComponent(message())}`;
        // No "noopener" feature here: it makes open() return null even when the tab did open.
        const tab = window.open(wa, "_blank");
        if (tab) tab.opener = null;
        else location.assign(wa);
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setNote("Could not open sharing. Copy the link instead.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message());
      setNote("Copied");
    } catch {
      setNote(message());
    }
  }

  return (
    <section className="flex flex-col gap-2">
      {ready ? (
        // eslint-disable-next-line @next/next/no-img-element -- generated on the server
        <img src={ready.src} width={1200} height={630} alt={text} className="h-auto w-full rounded-3xl" />
      ) : image === "failed" ? (
        <Alert>The picture card could not load. You can still send the link.</Alert>
      ) : (
        <div className="flex aspect-[1200/630] items-center justify-center gap-2 rounded-3xl bg-foreground/8 text-sm" role="status">
          <Spinner /> Making your card…
        </div>
      )}
      <Button block onClick={send} disabled={busy || image === null}>
        {busy && <Spinner />}
        Share on WhatsApp
      </Button>
      <Button variant="glass" block onClick={copy}>
        Copy link
      </Button>
      {note && (
        <p className="text-center text-sm break-all text-muted-foreground" role="status">
          {note}
        </p>
      )}
    </section>
  );
}
