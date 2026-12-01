import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GuideFigureComponent } from '../../pages/demo/guide/guide-figure.component';
import { trackHoliday } from '../analytics';
import { Lang } from '../i18n/lang.service';
import { HOLIDAY_TX } from './holiday.i18n';
import { HolidayService } from './holiday.service';

const OPEN_DELAY_MS = 2500;

// Saludo navideño con la promoción para clientes nuevos. Usa <dialog> nativo: foco contenido, Escape, fondo inactivo y devolución del foco.
@Component({
  standalone: true,
  selector: 'app-holiday-popup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GuideFigureComponent, RouterLink],
  template: `
    <dialog #dialog aria-labelledby="xp-title" aria-describedby="xp-greeting" (close)="onClose()" (click)="onBackdrop($event)">
      <div class="xp-card">
        <div class="xp-top">
          <div class="xp-confetti" aria-hidden="true">@for (c of confetti; track c) { <i></i> }</div>
          <p class="xp-eyebrow">{{ tx().eyebrow }}</p>
          <app-guide-figure class="xp-mascot" pose="wave" [bust]="true" />
          <button type="button" class="xp-x" [attr.aria-label]="tx().close" (click)="close()">×</button>
        </div>
        <div class="xp-body">
          <h2 id="xp-title">{{ tx().title }}</h2>
          <p id="xp-greeting">{{ tx().greeting }}</p>
          <div class="xp-gift">
            <small>{{ tx().giftFor }}</small>
            <strong>{{ tx().gift }}</strong>
            <span>{{ tx().giftNote }}</span>
          </div>
          @if (ctaHref(); as href) {
            <a class="xp-cta" [href]="href" data-wa="navidad" target="_blank" rel="noopener noreferrer" (click)="onCta()">{{ ctaLabel() }}</a>
          } @else {
            <a class="xp-cta" routerLink="/explorar" (click)="onCta()">{{ ctaLabel() }}</a>
          }
          <button type="button" class="xp-later" (click)="close()">{{ tx().later }}</button>
        </div>
      </div>
    </dialog>
  `,
  styles: [
    `
      dialog { width: min(420px, calc(100vw - 2rem)); max-height: calc(100vh - 2rem); max-height: calc(100dvh - 2rem); margin: auto; padding: 0; border: 0; border-radius: 22px; overflow: auto; background: #fff; color: #16324a; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; box-shadow: 0 32px 80px rgba(15, 40, 60, 0.28); }
      dialog[open] { animation: xp-in 0.45s ease-out; }
      dialog::backdrop { background: rgba(12, 30, 46, 0.55); }
      .xp-top { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; gap: 0.4rem; padding: 1rem 1rem 0; background: linear-gradient(135deg, #0b2a5b, #1385b6 60%, #1ab7af); }
      .xp-eyebrow { margin: 0; padding: 0.3rem 0.9rem; border-radius: 999px; background: #ef4444; color: #fff; font-size: 0.78rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
      .xp-mascot { position: relative; width: 112px; margin-top: 0.6rem; }
      .xp-x { position: absolute; top: 0.6rem; right: 0.6rem; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.18); color: #fff; font-size: 1.5rem; line-height: 1; cursor: pointer; }
      .xp-x:hover { background: rgba(255, 255, 255, 0.3); }
      .xp-body { display: grid; gap: 0.75rem; padding: 1.2rem 1.4rem 1.1rem; text-align: center; }
      h2 { margin: 0; color: #11364a; font-size: 1.6rem; font-weight: 800; line-height: 1.2; }
      .xp-body p { margin: 0; color: #4a6270; font-size: 0.98rem; line-height: 1.45; }
      .xp-gift { display: grid; gap: 0.2rem; padding: 0.85rem 1rem; border: 2px dashed #6ac64a; border-radius: 1rem; background: #f1faee; }
      .xp-gift small { color: #1f7a45; font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; }
      .xp-gift strong { color: #0b2a5b; font-size: 1.25rem; line-height: 1.25; }
      .xp-gift span { color: #4a6270; font-size: 0.88rem; }
      .xp-cta { display: flex; align-items: center; justify-content: center; min-height: 48px; padding: 0.7rem 1.2rem; border-radius: 999px; background: #22a447; color: #fff; font-weight: 800; text-decoration: none; box-shadow: 0 6px 16px rgba(34, 164, 71, 0.3); }
      .xp-cta:hover { background: #1b8a3a; }
      .xp-later { min-height: 44px; border: 0; background: none; cursor: pointer; font: inherit; font-size: 0.88rem; color: #5f7b88; text-decoration: underline; }
      a:focus-visible, button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
      .xp-confetti { position: absolute; inset: 0; pointer-events: none; }
      .xp-confetti i { position: absolute; top: -12px; width: 7px; height: 11px; border-radius: 2px; background: #f59e0b; opacity: 0; animation: xp-confetti 2.8s ease-in 3 both; }
      .xp-confetti i:nth-child(3n + 2) { background: #ef4444; }
      .xp-confetti i:nth-child(3n) { background: #6ac64a; }
      .xp-confetti i:nth-child(1) { left: 6%; animation-delay: 0.1s; }
      .xp-confetti i:nth-child(2) { left: 15%; animation-delay: 0.9s; }
      .xp-confetti i:nth-child(3) { left: 24%; animation-delay: 0.4s; }
      .xp-confetti i:nth-child(4) { left: 33%; animation-delay: 1.3s; }
      .xp-confetti i:nth-child(5) { left: 42%; animation-delay: 0.2s; }
      .xp-confetti i:nth-child(6) { left: 51%; animation-delay: 1.1s; }
      .xp-confetti i:nth-child(7) { left: 60%; animation-delay: 0.6s; }
      .xp-confetti i:nth-child(8) { left: 69%; animation-delay: 1.5s; }
      .xp-confetti i:nth-child(9) { left: 77%; animation-delay: 0.3s; }
      .xp-confetti i:nth-child(10) { left: 84%; animation-delay: 1s; }
      .xp-confetti i:nth-child(11) { left: 91%; animation-delay: 0.7s; }
      .xp-confetti i:nth-child(12) { left: 96%; animation-delay: 1.4s; }
      @keyframes xp-confetti { 0% { opacity: 1; transform: translateY(0) rotate(0); } 100% { opacity: 0; transform: translateY(190px) rotate(420deg); } }
      @keyframes xp-in { from { opacity: 0; transform: translateY(16px) scale(0.95); } to { opacity: 1; transform: none; } }
      @media (max-height: 640px) { .xp-mascot { width: 72px; } .xp-body { gap: 0.5rem; padding-top: 0.8rem; } }
      @media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } .xp-confetti { display: none; } }
    `
  ]
})
export class HolidayPopupComponent {
  readonly lang = input.required<Lang>();
  // Enlace de WhatsApp de la promoción; null si no hay número configurado (entonces el botón lleva a la demostración).
  readonly ctaHref = input<string | null>(null);
  readonly ctaLabel = input.required<string>();

  readonly tx = computed(() => HOLIDAY_TX[this.lang()]);
  readonly confetti = Array.from({ length: 12 }, (_, i) => i);

  private readonly holiday = inject(HolidayService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private prevOverflow: string | null = null;
  private usedCta = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const timer = setTimeout(() => this.open(), OPEN_DELAY_MS);
      destroyRef.onDestroy(() => clearTimeout(timer));
    });
    // Si se cambia de página con el popup abierto, la página no puede quedar sin desplazamiento.
    destroyRef.onDestroy(() => this.release());
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  onCta(): void {
    this.usedCta = true;
    trackHoliday('xmas_popup_cta', this.lang());
    this.close();
  }

  // Un clic sobre el propio <dialog> (fuera de la tarjeta) es un clic en el fondo.
  onBackdrop(event: Event): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  onClose(): void {
    if (!this.usedCta) trackHoliday('xmas_popup_close', this.lang());
    this.release();
  }

  private open(): void {
    const el = this.dialog().nativeElement;
    // No interrumpe a quien ya está usando el asistente o escribiendo: se deja para otra visita.
    const typing = ['INPUT', 'TEXTAREA', 'IFRAME'].includes(document.activeElement?.tagName ?? '');
    if (this.holiday.guideBusy() || typing || typeof el.showModal !== 'function') {
      this.holiday.popupPending.set(false);
      return;
    }
    el.showModal();
    this.prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.holiday.markPopupSeen();
    trackHoliday('xmas_popup_view', this.lang());
  }

  private release(): void {
    if (this.prevOverflow !== null) {
      document.body.style.overflow = this.prevOverflow;
      this.prevOverflow = null;
    }
    this.holiday.popupPending.set(false);
  }
}
