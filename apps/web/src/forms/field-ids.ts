/** The id of the hint or error under a field, for aria-describedby. */
export function fieldMessageId(fieldId: string): string {
  return `${fieldId}-message`;
}
