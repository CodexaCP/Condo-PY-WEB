import { SUPPORT_CONTACT } from '../../../config/support.config';
import { pluralTerm } from '../../../core/locale/locale.state';

// El mensaje con el que llega a WhatsApp quien pide soporte especializado:
// «Hola, soy Ana Pérez, escribo desde el edificio Aurora y tengo dudas sobre cómo creo un periodo.»

export interface SupportContext {
    name: string;
    building?: string | null;
    company?: string | null;
    // Lo último que preguntó o eligió en el asistente; vacío si pidió soporte sin preguntar nada.
    question?: string;
    // Dirección de la pantalla en la que está.
    path: string;
}

function screenName(path: string): string | undefined {
    const names: Record<string, string> = {
        buildings: 'Edificios',
        'building-config': 'Centro de configuración',
        condominiums: 'Condominios',
        units: pluralTerm('unidad', 'Unidad'),
        assignments: 'Asignaciones',
        propietarios: pluralTerm('propietario', 'Propietario'),
        residents: pluralTerm('residente', 'Residente'),
        users: 'Usuarios',
        'period-ledger': 'Gastos y cargos',
        'expense-periods': 'Periodos',
        'account-statements': 'Estado de cuenta',
        morosity: 'Morosidad',
        collections: 'Cobranza',
        'owner-payments': 'Pagos',
        'online-payments': 'Cobros online',
        'invoice-series': 'Timbrados',
        invoices: 'Facturas',
        'credit-notes': 'Notas de Crédito',
        'unbilled-payments': 'Pagos sin facturar',
        finance: 'Finanzas',
        reportes: 'Reportes',
        notificaciones: 'Notificaciones',
        comunicados: 'Comunicados',
        claims: 'Reclamos',
        votaciones: 'Votaciones',
        amenities: 'Amenities y reservas',
        'marketplace-payments': 'Marketplace',
        'marketplace-followup': 'Marketplace',
        'marketplace-account': 'Marketplace',
        'my-plan': 'Mi plan'
    };
    return names[path.split(/[?#]/)[0].split('/')[1] ?? ''];
}

function place(building?: string | null, company?: string | null): string {
    if (building) return /^(edificio|condominio|consorcio)\b/i.test(building) ? `el ${building}` : `el edificio ${building}`;
    return company ? `la empresa ${company}` : '';
}

function subject(question: string, path: string): string {
    const q = question.trim();
    // «¿Cómo creo un periodo?» se lee bien dentro de la frase; lo demás va citado tal cual.
    if (/^¿(cómo|dónde|qué|para qué|en qué)(?=\s)/i.test(q)) {
        const text = q.slice(1).replace(/\?$/, '');
        return text.charAt(0).toLowerCase() + text.slice(1);
    }
    if (q) return `«${q.replace(/[.!]+$/, '')}»`;
    const screen = screenName(path);
    return screen ? `la pantalla «${screen}»` : 'el uso del panel';
}

export function supportUrl(context: SupportContext): string {
    const from = place(context.building, context.company);
    const message = `Hola, soy ${context.name}${from ? `, escribo desde ${from}` : ''} y tengo dudas sobre ${subject(context.question ?? '', context.path)}.`;
    return `https://wa.me/${SUPPORT_CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}
