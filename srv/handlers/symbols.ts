// srv/handlers/symbols.ts
import * as cds from "@sap/cds";

const { SELECT, UPDATE } = cds.ql as any;
const { Symbol, SymbolTranslation } = cds.entities as any;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Bound action handler (called as AdminService.translateSymbolBound on entity Symbols)
 * Translates Symbol.Value to Symbol.Translation using the mapping rows in SymbolTranslation.
 * Works for whole strings (longest patterns first), not just single characters.
 */
export const translate = async (req: cds.Request) => {
  const tx = cds.transaction(req);

  const ids: string[] = (req.params ?? [])
    .map((p: any) => (typeof p === "object" ? p.ID ?? p.id : p))
    .filter(Boolean);

  if (!ids.length) return { count: 0 };

  // 1) Load the symbols we need to translate
  const symbols = (await tx.run(
    SELECT.from(Symbol).where({ ID: { in: ids } })
  )) as any[];

  // 2) Load all mapping rules (CSV-backed)
  const mappings = (await tx.run(SELECT.from(SymbolTranslation))) as any[];

  // Infer column names commonly used in mapping CSVs
  const fromOf = (m: any) =>
    m.From ?? m.Source ?? m.Original ?? m.Value ?? m.Pattern;
  const toOf = (m: any) =>
    m.To ?? m.Target ?? m.Translated ?? m.Translation ?? m.Result;

  // Build rules, longest pattern first so multi-char patterns win
  const rules = mappings
    .map((m) => ({
      from: String(fromOf(m) ?? ""),
      to: String(toOf(m) ?? ""),
    }))
    .filter((r) => r.from.length > 0)
    .sort((a, b) => b.from.length - a.from.length);

  // 3) Translate each symbol and persist Translation
  for (const s of symbols) {
    let out = String(s.Value ?? ""); 
    for (const r of rules) out = out.replace(new RegExp(esc(r.from), "g"), r.to);

    await tx.run(
      UPDATE(Symbol).set({ Translation: out }).where({ ID: s.ID })
    );
  }

  return { count: symbols.length };
};
