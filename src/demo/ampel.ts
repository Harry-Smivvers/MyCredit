/**
 * Kreis in Ampelfarbe vor dem Status (A-98); alles noch Offene ist gelb. Er ist Zierde, den Stand
 * sagt der Text daneben.
 */
export function ampelHtml(status: unknown): string {
  const farbe = status === 'ZUGESAGT' ? 'gruen' : status === 'ABGELEHNT' ? 'rot' : 'gelb';
  return `<span class="ampel ampel--${farbe}" aria-hidden="true"></span>`;
}
