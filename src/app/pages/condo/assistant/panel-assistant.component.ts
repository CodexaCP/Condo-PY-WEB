import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, viewChild, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BuildingsApiService } from '../../../api/buildings-api.service';
import { Building } from '../../../api/models';
import { AuthService } from '../../../auth/auth.service';
import { trackAssistant } from '../../../core/analytics';
import { HolidayService } from '../../../core/holiday/holiday.service';
import { currentLocale } from '../../../core/locale/locale.state';
import { GuideFigureComponent } from '../../demo/guide/guide-figure.component';
import { GuideSceneComponent } from '../../demo/guide/guide-scene.component';
import { AssistantRole, AssistantTopic, answerQuestion, canDo, normalizeQuestion, topicsFor, whoCanDo } from './assistant.knowledge';
import { supportUrl } from './support-message';

interface ChatMessage {
    from: 'bot' | 'user';
    text?: string;
    steps?: string[];
    topic?: AssistantTopic;
    offer?: boolean; // muestra «Sí, conectar / No por ahora»
    link?: string;
    buildings?: Building[]; // para elegir desde cuál escribe
}

const TEASER_KEY = 'expenses-assistant-teaser';
const YES = ['si', 'si por favor', 'si conectar', 'si quiero', 'dale', 'ok', 'claro', 'bueno', 'conectar', 'conectame'];
const NO = ['no', 'no por ahora', 'no gracias'];

// Asistente del panel: la minifigura en la esquina y, al abrirlo, una ventana grande con temas y preguntas.
// Con `embedded` va siempre abierto como parte de la página (pantalla Soporte).
@Component({
    standalone: true,
    selector: 'app-panel-assistant',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, GuideFigureComponent, GuideSceneComponent],
    host: { '(document:keydown.escape)': 'close()' },
    template: `
        @if (!embedded() && !open() && !scene()) {
            <button type="button" class="pa-fab" aria-label="Abrir el asistente de Expenses" (click)="show()">
                <app-guide-figure pose="idle" />
            </button>
            @if (teaser()) {
                <div class="pa-teaser">
                    <button type="button" class="pa-teaser-text" (click)="show()">¿Te ayudo con algo?</button>
                    <button type="button" class="pa-teaser-x" aria-label="Cerrar aviso" (click)="teaser.set(false)">×</button>
                </div>
            }
        }

        @if (open() || embedded()) {
            @if (!embedded()) {
                <div class="pa-backdrop" (click)="close()"></div>
            }
            <div class="pa-dialog" [class.embedded]="embedded()" [attr.role]="embedded() ? 'region' : 'dialog'" [attr.aria-modal]="embedded() ? null : 'true'" aria-label="Asistente de Expenses">
                <aside class="pa-side">
                    <app-guide-figure [pose]="pose()" />
                    <b>Asistente Expenses</b>
                    <small>Tu ayuda para las tareas de todos los días</small>
                    <button type="button" class="pa-support" (click)="connect()"><i class="pi pi-whatsapp"></i> Hablar con soporte especializado</button>
                </aside>

                <section class="pa-chat">
                    @if (!embedded()) {
                        <button type="button" class="pa-x" aria-label="Cerrar" (click)="close()"><i class="pi pi-times"></i></button>
                    }

                    <div class="pa-log" #log aria-live="polite">
                        <div class="pa-msg bot">¡Hola! Soy el asistente virtual de Expenses. Te ayudo con las tareas de todos los días. Elegí un tema o escribí tu pregunta.</div>

                        @for (m of messages(); track $index) {
                            <div class="pa-msg" [class.bot]="m.from === 'bot'" [class.user]="m.from === 'user'">
                                @if (m.text) {
                                    <p>{{ m.text }}</p>
                                }
                                @if (m.steps) {
                                    <ol>
                                        @for (s of m.steps; track $index) {
                                            <li>{{ s }}</li>
                                        }
                                    </ol>
                                }
                                @if (m.topic; as t) {
                                    <div class="pa-actions">
                                        @if (t.route) {
                                            <button type="button" class="pa-btn primary" (click)="go(t)">Ir a la pantalla</button>
                                        }
                                        @if (t.scene && showExamples()) {
                                            <button type="button" class="pa-btn" (click)="watch(t)">Ver cómo se hace</button>
                                        }
                                    </div>
                                }
                                @if (m.offer && $last) {
                                    <div class="pa-actions">
                                        <button type="button" class="pa-btn primary" (click)="connect()">Sí, conectar</button>
                                        <button type="button" class="pa-btn" (click)="decline()">No por ahora</button>
                                    </div>
                                }
                                @if (m.buildings && $last) {
                                    <div class="pa-actions pa-buildings">
                                        @for (b of m.buildings; track b.id) {
                                            <button type="button" class="pa-btn" (click)="openWhatsApp(b)">{{ b.name }}</button>
                                        }
                                    </div>
                                }
                                @if (m.link) {
                                    <a [href]="m.link" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>
                                }
                            </div>
                        }
                    </div>

                    <div class="pa-topics">
                        @if (category(); as c) {
                            <button type="button" class="pa-chip back" (click)="category.set(null)"><i class="pi pi-arrow-left"></i> Temas</button>
                            @for (t of categoryTopics(); track t.id) {
                                <button type="button" class="pa-chip" (click)="choose(t)">{{ t.question }}</button>
                            }
                        } @else {
                            @for (c of categories(); track c) {
                                <button type="button" class="pa-chip" (click)="category.set(c)">{{ c }}</button>
                            }
                        }
                    </div>

                    <form class="pa-form" (ngSubmit)="ask()">
                        <input #box name="q" [(ngModel)]="question" placeholder="Escribí tu pregunta…" aria-label="Tu pregunta" maxlength="200" autocomplete="off" />
                        <button type="submit" aria-label="Enviar"><i class="pi pi-send"></i></button>
                    </form>
                </section>
            </div>
        }

        @if (scene(); as s) {
            <app-guide-scene [topic]="s" placement="panel" (closed)="scene.set(null)" />
        }
    `,
    styles: [
        `
            .pa-fab {
                position: fixed;
                right: 16px;
                bottom: calc(12px + env(safe-area-inset-bottom));
                z-index: 990;
                width: 88px;
                padding: 0;
                border: 0;
                background: none;
                cursor: pointer;
                filter: drop-shadow(0 6px 10px rgba(17, 54, 74, 0.3));
            }
            .pa-teaser {
                position: fixed;
                right: 16px;
                bottom: 164px;
                z-index: 990;
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 8px 10px 8px 14px;
                border: 2px solid var(--p-primary-color);
                border-radius: 16px;
                background: var(--p-content-background);
                color: var(--p-text-color);
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
            }
            .pa-teaser button {
                border: 0;
                background: none;
                color: inherit;
                font: inherit;
                font-weight: 600;
                cursor: pointer;
            }
            .pa-backdrop {
                position: fixed;
                inset: 0;
                z-index: 1000;
                background: rgba(8, 25, 40, 0.55);
            }
            .pa-dialog {
                position: fixed;
                z-index: 1001;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                display: grid;
                grid-template-columns: 290px minmax(0, 1fr);
                width: min(960px, 92vw);
                height: 90vh;
                overflow: hidden;
                border-radius: 20px;
                background: var(--p-content-background);
                color: var(--p-text-color);
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);
            }
            .pa-side {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-end;
                gap: 0.5rem;
                padding: 1.25rem;
                text-align: center;
                background: var(--p-highlight-background);
            }
            .pa-side app-guide-figure {
                width: 100%;
                max-width: 230px;
                margin-bottom: auto;
                margin-top: auto;
            }
            .pa-side small {
                color: var(--p-text-muted-color);
            }
            .pa-support {
                margin-top: 0.75rem;
                padding: 0.6rem 0.8rem;
                border: 1px solid var(--p-primary-color);
                border-radius: 12px;
                background: var(--p-content-background);
                color: var(--p-primary-color);
                font: inherit;
                font-weight: 700;
                cursor: pointer;
            }
            .pa-chat {
                position: relative;
                display: flex;
                flex-direction: column;
                min-height: 0;
                padding: 1rem;
                gap: 0.6rem;
            }
            .pa-x {
                position: absolute;
                top: 0.6rem;
                right: 0.6rem;
                z-index: 1;
                width: 2rem;
                height: 2rem;
                border: 0;
                border-radius: 50%;
                background: var(--p-content-hover-background);
                color: inherit;
                cursor: pointer;
            }
            .pa-log {
                flex: 1;
                min-height: 0;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 0.6rem;
                padding-top: 2.2rem;
            }
            .pa-msg {
                max-width: 90%;
                padding: 0.65rem 0.9rem;
                border-radius: 14px;
                line-height: 1.45;
            }
            .pa-msg p {
                margin: 0;
            }
            .pa-msg ol {
                margin: 0.4rem 0 0;
                padding-left: 1.2rem;
                list-style: decimal;
            }
            .pa-msg.bot {
                align-self: flex-start;
                background: var(--p-content-hover-background);
            }
            .pa-msg.user {
                align-self: flex-end;
                background: var(--p-primary-color);
                color: var(--p-primary-contrast-color);
            }
            .pa-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
                margin-top: 0.6rem;
            }
            .pa-btn,
            .pa-chip {
                border: 1px solid var(--p-primary-color);
                border-radius: 999px;
                background: transparent;
                color: var(--p-primary-color);
                font: inherit;
                font-weight: 600;
                cursor: pointer;
            }
            .pa-btn {
                padding: 0.35rem 0.9rem;
            }
            .pa-buildings {
                max-height: 9.5rem;
                overflow-y: auto;
            }
            .pa-btn.primary {
                background: var(--p-primary-color);
                color: var(--p-primary-contrast-color);
            }
            .pa-topics {
                display: flex;
                flex-wrap: wrap;
                gap: 0.4rem;
                max-height: 28%;
                overflow-y: auto;
            }
            .pa-chip {
                padding: 0.35rem 0.8rem;
                font-size: 0.86rem;
                text-align: left;
            }
            .pa-chip.back {
                border-style: dashed;
            }
            .pa-form {
                display: flex;
                gap: 0.5rem;
            }
            .pa-form input {
                flex: 1;
                min-width: 0;
                padding: 0.65rem 0.8rem;
                border: 1px solid var(--p-content-border-color);
                border-radius: 12px;
                background: transparent;
                color: inherit;
                font: inherit;
            }
            .pa-form button {
                width: 3rem;
                border: 0;
                border-radius: 12px;
                background: var(--p-primary-color);
                color: var(--p-primary-contrast-color);
                cursor: pointer;
            }
            @media (max-width: 720px) {
                .pa-dialog {
                    top: 0;
                    left: 0;
                    transform: none;
                    grid-template-columns: minmax(0, 1fr);
                    grid-template-rows: auto minmax(0, 1fr);
                    width: 100vw;
                    height: 100dvh;
                    border-radius: 0;
                }
                .pa-side {
                    flex-direction: row;
                    justify-content: flex-start;
                    gap: 0.6rem;
                    padding: 0.5rem 0.75rem;
                    text-align: left;
                }
                .pa-side app-guide-figure {
                    width: 48px;
                    margin: 0;
                }
                .pa-side small {
                    display: none;
                }
                .pa-support {
                    margin: 0 0 0 auto;
                    font-size: 0.78rem;
                }
                .pa-fab {
                    width: 68px;
                }
                .pa-teaser {
                    bottom: 132px;
                }
            }
            .pa-dialog.embedded {
                position: static;
                transform: none;
                z-index: auto;
                grid-template-columns: 340px minmax(0, 1fr);
                width: 100%;
                height: calc(100dvh - 17rem);
                min-height: 560px;
                border: 1px solid var(--p-content-border-color);
                box-shadow: none;
            }
            .embedded .pa-side app-guide-figure {
                max-width: 300px;
            }
            .embedded .pa-log {
                padding-top: 0;
            }
            @media (max-width: 1100px) {
                .pa-dialog.embedded {
                    grid-template-columns: 240px minmax(0, 1fr);
                }
            }
            @media (max-width: 720px) {
                .pa-dialog.embedded {
                    grid-template-columns: minmax(0, 1fr);
                    height: calc(100dvh - 8rem);
                }
                .embedded .pa-side app-guide-figure {
                    width: 64px;
                }
            }
        `
    ]
})
export class PanelAssistantComponent {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly buildingsApi = inject(BuildingsApiService);
    private buildings: Building[] = [];
    private readonly holiday = inject(HolidayService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly log = viewChild<ElementRef<HTMLElement>>('log');
    private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

    readonly embedded = input(false);
    readonly open = signal(false);
    readonly teaser = signal(false);
    readonly scene = signal<AssistantTopic['scene'] | null>(null);
    readonly category = signal<string | null>(null);
    readonly messages = signal<ChatMessage[]>([]);
    readonly pose = computed(() => (this.messages().length ? 'point' : 'wave'));
    question = '';
    private pendingQuestion = '';

    // El layout solo monta el asistente para estos tres roles.
    private readonly role = computed(() => this.auth.currentUser()?.role as AssistantRole);
    private readonly topics = computed(() => topicsFor(this.role()));
    // Las animaciones muestran importes en guaraníes: solo se ofrecen a empresas que trabajan en esa moneda.
    readonly showExamples = computed(() => currentLocale().currencyCode === 'PYG');
    readonly categories = computed(() => [...new Set(this.topics().map((t) => t.category))]);
    readonly categoryTopics = computed(() => this.topics().filter((t) => t.category === this.category()));

    constructor() {
        effect(() => this.holiday.guideBusy.set(this.open() || !!this.scene()));
        // Cada mensaje nuevo deja la conversación al final.
        effect(() => {
            this.messages();
            const el = this.log()?.nativeElement;
            if (el) setTimeout(() => (el.scrollTop = el.scrollHeight));
        });
        // En pantallas táctiles no se enfoca solo: el teclado taparía los temas.
        effect(() => {
            const input = this.box()?.nativeElement;
            if (input && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
        });

        let timer: ReturnType<typeof setTimeout> | undefined;
        // El globo de invitación sale una vez por sesión del navegador.
        afterNextRender(() => {
            if (this.embedded()) return this.loadBuildings();
            try {
                if (sessionStorage.getItem(TEASER_KEY)) return;
                sessionStorage.setItem(TEASER_KEY, '1');
            } catch {
                return;
            }
            this.teaser.set(true);
            timer = setTimeout(() => this.teaser.set(false), 12000);
        });
        this.destroyRef.onDestroy(() => {
            clearTimeout(timer);
            this.holiday.guideBusy.set(false);
        });
    }

    show(): void {
        this.teaser.set(false);
        this.open.set(true);
        this.loadBuildings();
        trackAssistant('assistant_open', { placement: 'panel' });
    }

    close(): void {
        this.open.set(false);
    }

    choose(topic: AssistantTopic): void {
        this.pendingQuestion = topic.question;
        this.push({ from: 'user', text: topic.question });
        trackAssistant('assistant_question', { placement: 'panel', topic: topic.id, source: 'chip' });
        this.reply(topic, canDo(topic, this.role()));
    }

    ask(): void {
        const q = this.question.trim();
        if (!q) return;
        this.question = '';
        this.push({ from: 'user', text: q });

        const offered = this.messages().at(-2)?.offer;
        const plain = normalizeQuestion(q);
        if (offered && YES.includes(plain)) return this.connect();
        if (offered && NO.includes(plain)) return this.decline();

        this.pendingQuestion = q;
        const answer = answerQuestion(q, this.role());
        // Lo que escribe la persona no se envía a la analítica.
        trackAssistant('assistant_question', { placement: 'panel', topic: answer.kind === 'support' ? 'soporte' : answer.topic.id, source: 'texto' });
        if (answer.kind === 'support') {
            this.push({ from: 'bot', text: 'Esto conviene verlo con soporte especializado. ¿Querés que te conectemos?', offer: true });
            return;
        }
        this.reply(answer.topic, answer.kind === 'topic');
    }

    private reply(topic: AssistantTopic, allowed: boolean): void {
        if (allowed) {
            this.push({ from: 'bot', text: topic.question, steps: topic.steps, topic });
            return;
        }
        this.push({ from: 'bot', text: `${whoCanDo(topic)} Si querés, lo pedimos a soporte especializado. ¿Querés que te conectemos?`, offer: true });
    }

    // El mensaje dice desde qué edificio escribe: el de la pantalla o el único; si hay varios, se pregunta.
    connect(): void {
        const building = this.buildingInScreen() ?? (this.buildings.length === 1 ? this.buildings[0] : undefined);
        if (!building && this.buildings.length > 1) {
            this.push({ from: 'bot', text: '¿Desde qué edificio es tu consulta?', buildings: this.buildings });
            return;
        }
        this.openWhatsApp(building);
    }

    openWhatsApp(building?: Building): void {
        const user = this.auth.currentUser();
        const url = supportUrl({ name: user?.fullName ?? '', building: building?.name, company: user?.companyName, question: this.pendingQuestion, path: this.router.url });
        window.open(url, '_blank', 'noopener,noreferrer');
        this.push({ from: 'bot', text: 'Te abro WhatsApp con soporte. Si no se abrió, usá este enlace:', link: url });
    }

    private buildingInScreen(): Building | undefined {
        const tree = this.router.parseUrl(this.router.url);
        const [first, second] = tree.root.children['primary']?.segments.map((s) => s.path) ?? [];
        const id = tree.queryParams['buildingId'] ?? (first === 'buildings' ? second : undefined);
        return this.buildings.find((b) => b.id === id);
    }

    private loadBuildings(): void {
        this.buildingsApi
            .getAll()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (all) => (this.buildings = all.filter((b) => b.isActive).sort((a, b) => a.name.localeCompare(b.name))),
                // Sin la lista, el mensaje sale con el nombre de la empresa.
                error: () => (this.buildings = [])
            });
    }

    decline(): void {
        this.push({ from: 'bot', text: 'De acuerdo. Si lo necesitás, tenés «Hablar con soporte especializado» siempre a mano.' });
    }

    go(topic: AssistantTopic): void {
        this.close();
        void this.router.navigate([topic.route], { queryParams: topic.queryParams });
    }

    watch(topic: AssistantTopic): void {
        this.open.set(false);
        this.scene.set(topic.scene);
    }

    private push(message: ChatMessage): void {
        this.messages.update((list) => [...list, message]);
    }
}
