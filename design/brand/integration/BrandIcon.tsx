import type { ImgHTMLAttributes } from 'react';

export const brandIconNames = ["panel", "estudiantes", "asistencia", "calificaciones", "planificacion", "calendario", "mensajes", "reportes", "configuracion", "recursos", "instituciones", "clases", "evaluaciones", "horarios", "actividades", "estadisticas"] as const;
export type BrandIconName = typeof brandIconNames[number];
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  name: BrandIconName; theme?: 'light' | 'dark'; label?: string;
};
export function BrandIcon({ name, theme = 'light', label = '', width = 24, height = 24, ...props }: Props) {
  return <img {...props} src={`${import.meta.env.BASE_URL}brand/icons/${theme}/${name}.svg`} alt={label} width={width} height={height} />;
}
