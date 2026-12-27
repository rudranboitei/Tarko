import Link from "next/link";
import type { ComponentProps } from "react";
import { Pending } from "../pending";

/** A link that shows a spinner while its page is on the way. */
export function Go({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <Pending />
    </Link>
  );
}

