import { GUIDE_TX, GuideTx } from './guide.i18n';
import { GuideSayKey, GuideStep } from './guide.script';

// Variante de las animaciones para el panel con sesión: la persona ya ingresó (sin pasos de acceso) y se le habla con voseo,
// como en el resto del panel. El panel está solo en español.

const LOGIN_STEPS: GuideSayKey[] = ['openWeb', 'user', 'pass'];

export function panelSteps(steps: GuideStep[]): GuideStep[] {
    return steps.filter((s) => !LOGIN_STEPS.includes(s.say));
}

const SAY: Partial<Record<GuideSayKey, string>> = {
    hello: '¡Hola! Te muestro cómo crear un periodo. Es un ejemplo: no cambia nada de tus datos.',
    panel: 'Partimos del panel. Los periodos están en el menú, dentro de «Períodos y cobros».',
    periods: 'Entro a «Periodos». Acá ves los ciclos mensuales de cada edificio.',
    newPeriod: 'Toco «Nuevo periodo» y se abre el formulario.',
    building: 'Primero elegí el edificio.',
    yearMonth: 'Después completá el año, el mes y un nombre fácil de reconocer.',
    dates: 'Ahora las fechas: inicio y fin del periodo, y el vencimiento, que es el día límite para pagar.',
    lateFee: 'El corte de mora es opcional: podés dejarlo vacío.',
    create: 'Por último, tocá «Crear periodo».',
    done: '¡Listo! El periodo queda en Borrador. Después cargás los gastos.',
    cloneHello: '¡Hola! Te muestro un atajo: clonar el periodo del mes anterior. Es un ejemplo: no cambia nada de tus datos.',
    cloneIntro: 'Estamos en «Periodos». Noviembre está publicado y querés armar diciembre.',
    cloneFind: 'En la tarjeta de noviembre tenés el botón «Clonar al mes siguiente».',
    cloneClick: 'Al tocarlo, el sistema te pide confirmación y avisa que copia los gastos del edificio como base.',
    cloneConfirm: 'Aceptás y aparece diciembre en Borrador, con las fechas movidas un mes.',
    cloneCopied: 'No hace falta cargar todo a mano: se copian los gastos con su proveedor, rubro y reparto.',
    cloneOpenLedger: 'Abrí «Gastos y cargos del periodo» de diciembre.',
    cloneRows: 'Acá están los gastos del mes anterior, cargados como base.',
    cloneEdit: 'Editá solo lo que cambió. Por ejemplo, si subió la luz, tocá el lápiz.',
    cloneAmount: 'Cambiá el monto y guardá. El total se actualiza solo.',
    cloneAttach: 'Adjuntá la factura nueva con el clip: las facturas no se copian.',
    cloneBenefits: 'Al clonar ahorrás la carga, las fechas avanzan solas y todo queda en Borrador para ajustar.',
    cloneDone: '¡Listo! Revisá los montos y adjuntá las facturas del mes.'
};

export const PANEL_GUIDE_TX: GuideTx = {
    ...GUIDE_TX.es,
    chatName: 'Asistente Expenses',
    chatInput: 'Escribí tu mensaje…',
    say: { ...GUIDE_TX.es.say, ...SAY }
};
