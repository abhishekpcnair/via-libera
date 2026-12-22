export interface FigureTextFault {
  key: string;
  detail: string;
}
export function figurePage(svg: string, font: 'archivo' | 'system' | 'wide'): string;
export function figureTextFaults(): FigureTextFault[];
