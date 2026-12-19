declare module 'wcag-contrast' {
  export function hex(a: string, b: string): number;
  export function rgb(a: string, b: string): number;
  export function luminance(color: string): number;
  export function score(ratio: number): string;
}