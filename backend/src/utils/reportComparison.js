export function compareReportParameters(paramsA = [], paramsB = []) {
  const mapA = new Map();
  for (const p of paramsA) {
    const key = (p.canonicalName || p.originalName || '').trim().toLowerCase();
    if (key) mapA.set(key, p);
  }

  const mapB = new Map();
  for (const p of paramsB) {
    const key = (p.canonicalName || p.originalName || '').trim().toLowerCase();
    if (key) mapB.set(key, p);
  }

  const allKeys = Array.from(new Set([...mapA.keys(), ...mapB.keys()])).sort();
  return allKeys.map((key) => {
    const a = mapA.get(key) || null;
    const b = mapB.get(key) || null;
    const displayName = a?.canonicalName || b?.canonicalName || key;

    const unitA = a?.unit || '';
    const unitB = b?.unit || '';
    const unitCompatible = Boolean(a && b && unitA.toLowerCase() === unitB.toLowerCase());

    let difference = null;
    if (
      unitCompatible &&
      typeof a?.numericValue === 'number' &&
      typeof b?.numericValue === 'number'
    ) {
      difference = Number((b.numericValue - a.numericValue).toFixed(4));
    }

    return {
      parameter: displayName,
      reportA: a ? { value: a.value, unit: a.unit, status: a.status } : null,
      reportB: b ? { value: b.value, unit: b.unit, status: b.status } : null,
      unitCompatible,
      difference,
    };
  });
}
