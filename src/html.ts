// Maskierung für alles, was als Text oder Attributwert in HTML eingesetzt wird.
const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (text: string): string => text.replace(/[&<>"']/g, (z) => ESCAPES[z] ?? z);

/**
 * Zeigt ein Ergebnis von oben (A-103). `focus()` allein reicht nicht: Safari lässt die Seite dabei
 * am Ende stehen, wenn dort der Knopf war.
 */
export function zeigeAnfang(ueberschrift: HTMLElement | null | undefined): void {
  if (!ueberschrift) return;
  ueberschrift.focus({ preventScroll: true });
  ueberschrift.ownerDocument.defaultView?.scrollTo(0, 0);
}
