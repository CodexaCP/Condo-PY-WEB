import { ChangeDetectionStrategy, Component } from '@angular/core';

// Nieve suave dentro de su contenedor (que debe estar posicionado). Pensada para fondos oscuros; no recibe clics.
@Component({
  standalone: true,
  selector: 'app-holiday-snow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @for (f of flakes; track $index) {
      <span [style.left.%]="f.left" [style.animation-duration.s]="f.duration" [style.animation-delay.s]="f.delay">
        <i [style.width.px]="f.size" [style.height.px]="f.size" [style.opacity]="f.opacity"></i>
      </span>
    }
  `,
  styles: [
    `
      :host { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
      span { position: absolute; top: 0; height: 100%; animation: hs-fall linear infinite; }
      i { display: block; border-radius: 50%; background: #fff; box-shadow: 0 0 6px rgba(255, 255, 255, 0.8); }
      @keyframes hs-fall { from { transform: translate(0, -4%); } 50% { transform: translate(18px, 48%); } to { transform: translate(0, 101%); } }
      @media (max-width: 640px) { span:nth-child(2n) { display: none; } }
      @media (prefers-reduced-motion: reduce) { :host { display: none; } }
      @media print { :host { display: none; } }
    `
  ]
})
export class HolidaySnowComponent {
  // Posiciones fijas (sin azar): repartidas a lo ancho y con ritmos distintos. El retraso negativo hace que ya esté nevando al abrir.
  readonly flakes = Array.from({ length: 28 }, (_, i) => ({
    left: (i * 37 + 5) % 100,
    size: 3 + (i % 4),
    opacity: 0.4 + (i % 5) * 0.1,
    duration: 9 + ((i * 7) % 8),
    delay: -((i * 13) % 17)
  }));
}
