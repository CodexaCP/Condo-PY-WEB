import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../auth/auth.service';
import { STEPS_BY_TOPIC } from '../../demo/guide/guide.script';
import { PANEL_GUIDE_TX, panelSteps } from '../../demo/guide/guide.panel';
import { PanelAssistantComponent } from './panel-assistant.component';

describe('PanelAssistantComponent', () => {
    let fixture: ComponentFixture<PanelAssistantComponent>;
    const el = () => fixture.nativeElement as HTMLElement;

    const click = async (text: string) => {
        const button = Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes(text));
        expect(button).withContext(text).toBeDefined();
        button!.click();
        await fixture.whenStable();
    };

    const write = async (text: string) => {
        fixture.componentInstance.question = text;
        fixture.componentInstance.ask();
        await fixture.whenStable();
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [PanelAssistantComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: { currentUser: signal({ role: 'CompanyOperator' }) } }]
        });
        fixture = TestBed.createComponent(PanelAssistantComponent);
        await fixture.whenStable();
        el().querySelector<HTMLButtonElement>('.pa-fab')!.click();
        await fixture.whenStable();
    });

    it('abre, muestra categorías y responde un tema con sus pasos', async () => {
        expect(el().querySelector('[role="dialog"]')).not.toBeNull();
        await click('Expensas básicas');
        await click('¿Cómo creo un periodo?');
        expect(el().querySelectorAll('.pa-msg ol li').length).toBeGreaterThan(1);
        expect(el().textContent).toContain('Ver cómo se hace');
    });

    it('ofrece soporte y, con «sí», abre el WhatsApp con la consulta', async () => {
        const open = spyOn(window, 'open');
        await write('quiero emitir una factura');
        expect(el().textContent).toContain('¿Querés que te conectemos?');
        await write('sí');
        const url = open.calls.mostRecent().args[0] as string;
        expect(url).toContain('https://wa.me/595986645450?text=');
        expect(decodeURIComponent(url)).toContain('quiero emitir una factura');
    });

    it('abre la animación del panel sin errores', async () => {
        await click('Expensas básicas');
        await click('¿Cómo creo un periodo?');
        await click('Ver cómo se hace');
        expect(el().querySelector('app-guide-scene')).not.toBeNull();
        expect(el().textContent).toContain('Es un ejemplo');
        await click('Siguiente');
        expect(el().textContent).not.toContain('contraseña');
        fixture.destroy();
    });
});

describe('Animaciones del panel', () => {
    it('no incluyen los pasos de ingreso ni tutean', () => {
        for (const topic of ['create-period', 'clone-period'] as const) {
            const steps = panelSteps(STEPS_BY_TOPIC[topic]);
            for (const step of steps) {
                const text = PANEL_GUIDE_TX.say[step.say];
                expect(['openWeb', 'user', 'pass']).not.toContain(step.say);
                expect(text).not.toMatch(/\b(puedes|tienes|quieres|tú|aquí)\b/i);
            }
        }
    });
});
