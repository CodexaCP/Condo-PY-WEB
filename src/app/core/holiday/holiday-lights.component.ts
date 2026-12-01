import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Guirnalda de luces: se cuelga del borde de su contenedor (que debe estar posicionado) sin ocupar espacio ni recibir clics.
@Component({
  standalone: true,
  selector: 'app-holiday-lights',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.inside]': 'inside()' },
  template: `@for (b of bulbs; track b) { <i></i> }`,
  styles: [
    `
      :host { position: absolute; top: 100%; left: 0; right: 0; z-index: 1; display: flex; flex-wrap: wrap; height: 22px; overflow: hidden; pointer-events: none; }
      :host(.inside) { top: 0; }
      i { position: relative; flex: 1 0 44px; height: 22px; }
      i::before { content: ''; position: absolute; left: 0; right: 0; top: -9px; height: 16px; border-bottom: 1.5px solid #2f6b57; border-radius: 0 0 50% 50%; }
      i::after { content: ''; position: absolute; left: calc(50% - 4px); top: 8px; width: 8px; height: 11px; border-radius: 45% 45% 50% 50%; background: var(--bulb, #ef4444); box-shadow: 0 0 8px 2px var(--bulb, #ef4444); animation: hl-twinkle 2.4s ease-in-out infinite; }
      i:nth-child(4n + 2) { --bulb: #f59e0b; }
      i:nth-child(4n + 3) { --bulb: #1ab7af; }
      i:nth-child(4n) { --bulb: #6ac64a; }
      i:nth-child(3n + 2)::after { animation-delay: 0.8s; }
      i:nth-child(3n)::after { animation-delay: 1.6s; }
      @keyframes hl-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
      @media (prefers-reduced-motion: reduce) { i::after { animation: none; } }
      @media print { :host { display: none; } }
    `
  ]
})
export class HolidayLightsComponent {
  // true: dentro del borde superior del contenedor; false: colgando por debajo.
  readonly inside = input(false);
  // Alcanzan para pantallas muy anchas; las que no entran en la primera fila quedan ocultas.
  readonly bulbs = Array.from({ length: 90 }, (_, i) => i);
}
