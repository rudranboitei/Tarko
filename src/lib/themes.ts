/** Themed weeks. Festival dates follow the lunar calendar, so add next year's here. */
export const THEMES = [
  { from: "2027-03-28", to: "2027-04-03", title: "Utkala Dibasa week", text: "Celebrate Odisha Day with a history round.", round: "history" },
  { from: "2027-04-25", to: "2027-05-01", title: "Odia cinema week", text: "The first Odia talkie opened in April 1936. Warm up on culture.", round: "culture" },
  { from: "2027-07-01", to: "2027-07-13", title: "Rath Yatra special", text: "From Rath Yatra to Bahuda. Try the temples and culture round.", round: "culture" },
  { from: "2027-11-10", to: "2027-11-16", title: "Boita Bandana week", text: "Remember the sailors of Kalinga with a geography round.", round: "geography" },
] as const;

export const themeFor = (day: string) => THEMES.find((t) => day >= t.from && day <= t.to) ?? null;
