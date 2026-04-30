const GENGO_OFFSETS: Record<string, number> = {
  明治: 1867,
  大正: 1911,
  昭和: 1925,
  平成: 1988,
  令和: 2018,
};

// Each entry: [gengo name, first seireki year of that era]
const GENGO_STARTS: [string, number][] = [
  ["明治", 1868],
  ["大正", 1912],
  ["昭和", 1926],
  ["平成", 1989],
  ["令和", 2019],
];

const WAREKI_REGEX = /^(明治|大正|昭和|平成|令和)(\d+)/;
const CURRENT_YEAR_KEYWORDS = new Set(["いま", "今", "now"]);
const EXCLUDE_KEYWORDS = new Set(["ヘルプ", "へるぷ", "help"]);

export function isExcluded(text: string): boolean {
  return EXCLUDE_KEYWORDS.has(text.toLowerCase());
}

function warekiToSeireki(gengo: string, year: number): string {
  const offset = GENGO_OFFSETS[gengo];
  if (offset === undefined) return "";
  return String(year + offset);
}

// Overlap years (e.g. 1912, 1926, 1989, 2019) return both era names joined by "/"
function seirekiToWareki(year: number): string {
  const parts: string[] = [];
  for (let i = 0; i < GENGO_STARTS.length; i++) {
    const [gengo, start] = GENGO_STARTS[i];
    const end = i < GENGO_STARTS.length - 1 ? GENGO_STARTS[i + 1][1] : Infinity;
    if (year >= start && year <= end) {
      parts.push(gengo + (year - GENGO_OFFSETS[gengo]));
    }
  }
  return parts.join("/");
}

export function convertYear(input: string): string {
  let output = "";
  input = input.trim();

  if (CURRENT_YEAR_KEYWORDS.has(input.toLowerCase())) {
    const currentYear = new Date().getFullYear().toString();
    output += currentYear + " / ";
    input = currentYear;
  }

  const warekiMatch = WAREKI_REGEX.exec(input);
  if (warekiMatch) {
    output += warekiToSeireki(warekiMatch[1], parseInt(warekiMatch[2], 10));
  } else {
    const digits = input.trim().replace(/[^0-9]/g, "");
    if (digits.length > 0) {
      const year = parseInt(digits, 10);
      if (year >= 1900 && year <= 2099) {
        output += seirekiToWareki(year);
      }
    }
  }

  return output;
}
