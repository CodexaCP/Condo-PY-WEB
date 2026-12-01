// Temporada navideña: del 1 de diciembre al 6 de enero (según la fecha del visitante), todos los años.

export function isHolidaySeason(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6);
}

// Año en que empezó la temporada: enero pertenece a la que arrancó en diciembre.
export function seasonKey(date: Date): number {
  return date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
}

// Vista previa para probar fuera de fecha: «?navidad=1» la enciende y «?navidad=0» la apaga. null si no se pidió nada.
export function holidayOverride(search: string): boolean | null {
  const value = new URLSearchParams(search).get('navidad');
  if (value === '1') return true;
  if (value === '0') return false;
  return null;
}
