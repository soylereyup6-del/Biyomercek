// gorsel-indir.mjs ile indirilen görseller: madde adı -> [yerel yol, kaynak sayfası]
const liste: Promise<Record<string, [string, string]>> = fetch("/gorsel/liste.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
export const yerel = async (ad: string) => (await liste)[ad];
