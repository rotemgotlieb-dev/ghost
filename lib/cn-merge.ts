export type CnInput = string | number | false | null | undefined

export function cnMerge(...parts: CnInput[]): string {
  return parts
    .filter((p): p is string | number => p !== false && p != null && p !== '')
    .flatMap((p) => String(p).split(/\s+/).filter(Boolean))
    .join(' ')
}
