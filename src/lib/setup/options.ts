/**
 * Choice lists for organization setup, built from the runtime's Intl data so
 * they are complete and correctly named without a hand-kept list.
 */

const regionNames = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const currencyNames = new Intl.DisplayNames(["en"], { type: "currency", fallback: "none" });

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Country names (ISO 3166-1 regions known to Intl), alphabetical. */
export const COUNTRIES: string[] = (() => {
  const names = new Set<string>();
  for (const a of LETTERS)
    for (const b of LETTERS) {
      const code = a + b;
      // Skip private-use / reserved / grouping codes.
      if (
        [
          "AA",
          "QM",
          "QN",
          "QO",
          "QP",
          "QQ",
          "QR",
          "QS",
          "QT",
          "QU",
          "QV",
          "QW",
          "QX",
          "QY",
          "QZ",
          "XA",
          "XB",
          "XK",
          "ZZ",
          "EU",
          "EZ",
          "UN",
        ].includes(code) ||
        code.startsWith("X")
      )
        continue;
      const name = regionNames.of(code);
      if (name && name !== code) names.add(name);
    }
  return [...names].sort((x, y) => x.localeCompare(y));
})();

export type CurrencyOption = { code: string; label: string };

/** Currencies in current use, labelled "Nigerian Naira (NGN)". */
export const CURRENCIES: CurrencyOption[] = Intl.supportedValuesOf("currency")
  .map((code) => ({ code, name: currencyNames.of(code) }))
  .filter((c): c is { code: string; name: string } => !!c.name && c.name !== c.code)
  .map((c) => ({ code: c.code, label: `${c.name} (${c.code})` }))
  .sort((a, b) => a.label.localeCompare(b.label));

export const TIME_ZONES: string[] = Intl.supportedValuesOf("timeZone");

export const DATE_FORMATS = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

/** 0 = Sunday … 6 = Saturday (JavaScript / Postgres numbering). */
export const WEEKDAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
] as const;

/**
 * Starting values for a new organization. Provisional (DECISIONS.md D-27):
 * chosen for the first pilot in Nigeria; every value can be changed.
 */
export const SETUP_DEFAULTS = {
  currencyCode: "NGN",
  timeZone: "Africa/Lagos",
  dateFormat: "DD/MM/YYYY" as DateFormat,
  weekStartsOn: 1,
  workingDays: [1, 2, 3, 4, 5],
  country: "Nigeria",
};

/** Suggestions only — people can type any company type. */
export const COMPANY_TYPE_SUGGESTIONS = [
  "Private limited company",
  "Public limited company",
  "Sole proprietorship",
  "Partnership",
  "Non-profit organization",
  "Government agency",
];

/** Shows a date in the organization's chosen format (e.g. for previews). */
export function formatDate(date: Date, format: DateFormat): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = String(date.getFullYear());
  return format === "DD/MM/YYYY"
    ? `${dd}/${mm}/${yyyy}`
    : format === "MM/DD/YYYY"
      ? `${mm}/${dd}/${yyyy}`
      : `${yyyy}-${mm}-${dd}`;
}
