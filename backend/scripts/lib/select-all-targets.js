// Builds the scheme-code list for `monthly-sync.js --all`.
//
// "All" means: every scheme the tracker has a disclosure source for, i.e.
//   (a) every code in the static VERIFIED_SOURCES registry, plus
//   (b) every scheme in the database whose portfolio status is not
//       PORTFOLIO_UNAVAILABLE (these resolve through the AMC adapters).
// Schemes that exist only in the AMFI master (no source anywhere) are NOT
// queued: doing so would write ~12,000 "NO_SOURCE" failure rows on every run.
// They are only counted so the operator can see how many are not covered.

export async function selectAllTargetCodes({
  prisma,
  verifiedSources = {},
  amfiMap = new Map(),
  limit = Number.POSITIVE_INFINITY,
}) {
  const fromRegistry = Object.keys(verifiedSources).map((c) => String(c).trim());

  const rows = await prisma.mutualFund.findMany({
    where: { portfolioStatus: { not: 'PORTFOLIO_UNAVAILABLE' } },
    select: { schemeCode: true },
  });
  const fromDb = rows.map((r) => String(r.schemeCode).trim());

  const unique = Array.from(new Set([...fromRegistry, ...fromDb].filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  const codes = Number.isFinite(limit) ? unique.slice(0, limit) : unique;

  return {
    codes,
    stats: {
      registryCount: fromRegistry.length,
      dbCount: fromDb.length,
      uniqueCount: unique.length,
      selectedCount: codes.length,
      amfiMasterCount: amfiMap.size,
      amfiWithoutSourceCount: Math.max(0, amfiMap.size - unique.length),
    },
  };
}