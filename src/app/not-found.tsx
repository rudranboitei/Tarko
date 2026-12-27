import Link from "next/link";
import { Shell } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Shell title="Page not found" sub="This page does not exist or you cannot open it.">
      <Link href="/" className={buttonVariants({ block: true })}>
        Go home
      </Link>
    </Shell>
  );
}
