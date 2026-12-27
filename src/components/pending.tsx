"use client";
import { useLinkStatus } from "next/link";
import { Spinner } from "./ui/spinner";

/** Spinner inside a link while its page is on the way. */
export function Pending() {
  return useLinkStatus().pending ? <Spinner /> : null;
}
