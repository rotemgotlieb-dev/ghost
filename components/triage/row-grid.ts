/**
 * One grid definition shared by the column header and every row, so the
 * header can never drift from the values under it.
 *
 * SEVEN fields: severity meter · component · token · delta · instances ·
 * verdict · status. Verdict and status were one 144px cell until 2026-09-07;
 * the verdict's right edge moved with its word length, so status started at a
 * different x on every row and could not be read down the column, and the 23
 * rows a closing verdict had already decided rendered no status at all. They
 * are two fixed sub-columns now, and the grid gap is their gutter.
 *
 * Every width below is measured off the delivered faces against the delivered
 * data, not estimated:
 *   verdict  `FALSE POSITIVE`          Inter 12px / 0.06em      103.66 -> 104
 *   status   `REOPENED`                Mono 11px / 0.06em        58.10 -> 60
 *   header   `EXPECTED -> FOUND`       Mono 11px / 0.06em       124.38
 *   delta    widest hex pair                Mono 12px            ~131
 *   delta    widest composite pair         Mono 12px             175
 *   token    `$font-numeric-tabular`       Mono 12px             152
 *   component widest id                     Mono 13px            289
 *
 * The row cannot hold all of those at once at either width, so the ranking is
 * explicit: the delta column is sized to clear its own header AND the widest
 * hex pair, because the expected value is the one thing on the row that is
 * restated nowhere else. The component and the token truncate first; both are
 * restated at full ink in the pane, the component twice. The widest composite
 * delta (`12px / 500 -> 11px / 400`) still truncates, which is unchanged from
 * the six-field row and is recorded rather than hidden.
 *
 * 1440: 28 + 196 + 140 + 132 + 40 + 104 + 60 = 700, plus six 6px gaps and 8px
 * of padding = 744 inside a 752px column, and the 8px of slack is weighted 3fr
 * to the delta, which lands it near 137.
 * 1280: 28 + 180 + 140 + 72 + 40 + 104 + 60 = 624, plus six 4px gaps and 8px
 * of padding = 656 inside a 664px column. The 1280 row is its own spec
 * (BRIEF-AMENDMENTS-2026-09-06.md section E): the delta collapses to
 * found-only at min 72 and the two truncating text columns give up the width
 * the status sub-column costs, because a value column that renders nothing on
 * 23 rows is worse than a component name that truncates two characters early.
 */
export const ROW_GRID = [
  'grid items-center gap-1 px-1 wide:gap-1.5',
  'grid-cols-[28px_minmax(180px,1fr)_minmax(140px,1fr)_minmax(72px,3fr)_40px_104px_60px]',
  'wide:grid-cols-[28px_minmax(196px,1fr)_minmax(140px,1fr)_minmax(132px,3fr)_40px_104px_60px]',
].join(' ')
