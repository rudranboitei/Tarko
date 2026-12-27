import { cn } from "@/lib/utils";
import { Glyph, type IconName } from "../icons";
import { cardVariants } from "../ui/card";
import { Go } from "./go";
import { ListRow } from "./list-row";

export function CardLink(props: { href: string; icon: IconName; title: string; text: string; className?: string }) {
  return (
    <Go href={props.href} className={cn(cardVariants({ interactive: true }), "flex-row items-center", props.className)}>
      <ListRow icon={<Glyph name={props.icon} />} title={props.title} sub={props.text} />
      <Glyph name="arrow" className="opacity-40" />
    </Go>
  );
}
