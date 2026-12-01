import { holidayOverride, isHolidaySeason, seasonKey } from './holiday-season';

describe('temporada navideña', () => {
  it('va del 1 de diciembre al 6 de enero, ambos incluidos', () => {
    expect(isHolidaySeason(new Date(2026, 10, 30, 23, 59))).toBeFalse();
    expect(isHolidaySeason(new Date(2026, 11, 1, 0, 0))).toBeTrue();
    expect(isHolidaySeason(new Date(2026, 11, 31))).toBeTrue();
    expect(isHolidaySeason(new Date(2027, 0, 6, 23, 59))).toBeTrue();
    expect(isHolidaySeason(new Date(2027, 0, 7, 0, 0))).toBeFalse();
  });

  it('usa la misma clave en diciembre y en el enero siguiente', () => {
    expect(seasonKey(new Date(2026, 11, 24))).toBe(2026);
    expect(seasonKey(new Date(2027, 0, 2))).toBe(2026);
  });

  it('permite forzar la vista previa desde la dirección', () => {
    expect(holidayOverride('?navidad=1')).toBeTrue();
    expect(holidayOverride('?navidad=0')).toBeFalse();
    expect(holidayOverride('?otro=1')).toBeNull();
    expect(holidayOverride('')).toBeNull();
  });
});
