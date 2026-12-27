import { themeFor } from "@/lib/themes";
import { Sticker } from "./art";
import { Go } from "./shared/go";
import { ListRow } from "./shared/list-row";
import { T } from "./t";
import { cardVariants } from "./ui/card";

/** Shows only during a themed week. */
export function ThemeBanner({ day }: { day: string }) {
  const theme = themeFor(day);
  if (!theme) return null;
  return (
    <Go href={`/quiz/${theme.round}`} className={cardVariants({ interactive: true })}>
      <ListRow icon={<Sticker name="star" className="size-6" />} title={<T>{theme.title}</T>} sub={<T>{theme.text}</T>} />
    </Go>
  );
}
