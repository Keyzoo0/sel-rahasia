// Hook tes: impor tanpa ekstensi (gaya Metro) diarahkan ke file .ts.
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); }
  catch (e) { if ((spec.startsWith('.') || spec.startsWith('/')) && !/\.[cm]?[jt]sx?$/.test(spec)) return next(spec + '.ts', ctx); throw e; }
}
