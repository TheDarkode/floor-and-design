export function formatDzd(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(amount))} DZD`;
}
