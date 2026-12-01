import { Injectable, afterNextRender, signal } from '@angular/core';
import { holidayOverride, isHolidaySeason, seasonKey } from './holiday-season';

// Estado de la temporada navideña. La vista previa «?navidad=…» se lee al cargar y vale mientras no se recargue la página.
@Injectable({ providedIn: 'root' })
export class HolidayService {
  private readonly override = holidayOverride(globalThis.location?.search ?? '');

  // Decoración visible. Solo se enciende en el navegador: en el prerenderizado quedaría grabada la fecha de compilación.
  readonly active = signal(false);
  // El popup está por salir o abierto: el globo del asistente espera.
  readonly popupPending = signal(false);
  // La persona está usando el asistente: el popup no se le pone encima.
  readonly guideBusy = signal(false);

  constructor() {
    afterNextRender(() => this.active.set(this.inSeason()));
  }

  // Indica si esta visita debe mostrar el popup (una vez por temporada) y, si es así, lo deja reservado.
  claimPopup(): boolean {
    const show = this.inSeason() && (this.override === true || !this.popupSeen());
    this.popupPending.set(show);
    return show;
  }

  markPopupSeen(): void {
    try {
      localStorage.setItem(this.storageKey(), '1');
    } catch {
      // Sin almacenamiento el popup puede repetirse; la página sigue igual.
    }
  }

  private inSeason(): boolean {
    return this.override ?? isHolidaySeason(new Date());
  }

  private popupSeen(): boolean {
    try {
      return localStorage.getItem(this.storageKey()) === '1';
    } catch {
      return false;
    }
  }

  private storageKey(): string {
    return `expenses-xmas-popup-${seasonKey(new Date())}`;
  }
}
