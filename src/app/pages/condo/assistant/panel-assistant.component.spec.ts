import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { BuildingsApiService } from '../../../api/buildings-api.service';
import { AuthService } from '../../../auth/auth.service';
import { STEPS_BY_TOPIC } from '../../demo/guide/guide.script';
import { PANEL_GUIDE_TX, panelSteps } from '../../demo/guide/guide.panel';
import { PanelAssistantComponent } from './panel-assistant.component';

const building = (id: string, name: string) => ({ id, name, isActive: true });
const session = (role: string) => ({ provide: AuthService, useValue: { currentUser: signal({ role, fullName: 'Ana Pérez', companyName: 'Administradora Sur' }) } });
const buildings = (...list: ReturnType<typeof building>[]) => ({ provide: BuildingsApiService, useValue: { getAll: () => of(list) } });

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
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), session('CompanyOperator'), buildings(building('1', 'Aurora'))]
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
        expect(decodeURIComponent(url)).toContain('Hola, soy Ana Pérez, escribo desde el edificio Aurora y tengo dudas sobre «quiero emitir una factura».');
    });

    it('dice en el mensaje el tema elegido', async () => {
        const open = spyOn(window, 'open');
        await click('Expensas básicas');
        await click('¿Cómo creo un periodo?');
        await click('Hablar con soporte especializado');
        expect(decodeURIComponent(open.calls.mostRecent().args[0] as string)).toContain('tengo dudas sobre cómo creo un periodo.');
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

describe('PanelAssistantComponent incrustado en Soporte', () => {
    it('se ve abierto sin tocar nada, sin botón flotante ni cierre, y responde', async () => {
        TestBed.configureTestingModule({
            imports: [PanelAssistantComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), session('CompanyAdmin'), buildings()]
        });
        const fixture = TestBed.createComponent(PanelAssistantComponent);
        fixture.componentRef.setInput('embedded', true);
        await fixture.whenStable();
        const el = fixture.nativeElement as HTMLElement;

        expect(el.querySelector('[role="region"]')).not.toBeNull();
        expect(el.querySelector('.pa-fab, .pa-backdrop, .pa-x')).toBeNull();

        fixture.componentInstance.question = 'como creo un periodo';
        fixture.componentInstance.ask();
        await fixture.whenStable();
        expect(el.querySelectorAll('.pa-msg ol li').length).toBeGreaterThan(1);
    });
});

describe('PanelAssistantComponent con varios edificios', () => {
    it('pregunta desde cuál escribe antes de abrir WhatsApp', async () => {
        TestBed.configureTestingModule({
            imports: [PanelAssistantComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), session('CompanyAdmin'), buildings(building('1', 'Edificio Aurora'), building('2', 'Torre Norte'))]
        });
        const fixture = TestBed.createComponent(PanelAssistantComponent);
        const el = fixture.nativeElement as HTMLElement;
        const click = async (text: string) => {
            Array.from(el.querySelectorAll('button'))
                .find((b) => b.textContent?.includes(text))!
                .click();
            await fixture.whenStable();
        };
        const open = spyOn(window, 'open');
        await fixture.whenStable();
        el.querySelector<HTMLButtonElement>('.pa-fab')!.click();
        await fixture.whenStable();

        await click('Hablar con soporte especializado');
        expect(open).not.toHaveBeenCalled();
        expect(el.textContent).toContain('¿Desde qué edificio es tu consulta?');

        await click('Edificio Aurora');
        expect(decodeURIComponent(open.calls.mostRecent().args[0] as string)).toContain('escribo desde el Edificio Aurora y tengo dudas sobre el uso del panel.');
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
