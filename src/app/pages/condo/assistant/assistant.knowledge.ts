import { pluralTerm, term } from '../../../core/locale/locale.state';

// Lo que sabe el asistente del panel: temas guionados y la regla que decide qué va a soporte.
// Para sumar un modelo de IA más adelante, el único punto a reemplazar es `answerQuestion`.

export type AssistantRole = 'CompanyAdmin' | 'CompanyOperator' | 'BuildingManager';

export interface AssistantTopic {
    id: string;
    category: string;
    question: string;
    // Frases que lo identifican: cada palabra es un prefijo y tienen que estar todas. Gana la frase con más palabras.
    match: string[];
    steps: string[];
    roles: (AssistantRole | 'SuperAdmin')[];
    route?: string;
    queryParams?: Record<string, string>;
    scene?: 'create-period' | 'clone-period';
}

export type AssistantAnswer = { kind: 'topic' | 'restricted'; topic: AssistantTopic } | { kind: 'support' };

const ALL: AssistantRole[] = ['CompanyAdmin', 'CompanyOperator', 'BuildingManager'];
const ADMIN: AssistantRole[] = ['CompanyAdmin'];
const FIELD: AssistantRole[] = ['CompanyOperator', 'BuildingManager'];
const PLATFORM: 'SuperAdmin'[] = ['SuperAdmin'];

export function assistantTopics(): AssistantTopic[] {
    const expensas = term('expensas', 'Expensas').toLowerCase();
    const unidad = term('unidad', 'Unidad').toLowerCase();
    const unidades = pluralTerm('unidad', 'Unidad');
    const propietario = term('propietario', 'Propietario').toLowerCase();
    const propietarios = pluralTerm('propietario', 'Propietario');
    const residente = term('residente', 'Residente').toLowerCase();
    const residentes = pluralTerm('residente', 'Residente');
    const gastos = 'Períodos y cobros → Gastos y cargos';
    const inmuebles = 'Inmuebles y personas';

    const t = (category: string, id: string, question: string, match: string[], steps: string[], extra: Partial<AssistantTopic> = {}): AssistantTopic => ({ category, id, question, match, steps, roles: ALL, ...extra });

    const start = 'Primeros pasos';
    const access = 'Acceso y usuarios';
    const buildings = 'Edificios';
    const units = unidades;
    const people = 'Personas';
    const news = 'Comunicados y avisos';
    const community = 'Reclamos, votaciones y amenities';
    const docs = 'Proveedores y documentos';
    const basics = 'Expensas básicas';

    return [
        // Primeros pasos
        t(
            start,
            'help',
            '¿En qué me podés ayudar?',
            ['que haces', 'ayud', 'que pod'],
            [
                'Te explico las tareas de todos los días: usuarios, edificios, personas, comunicados, reclamos, votaciones y las expensas básicas.',
                'Todo lo que sea dinero, errores o borrados definitivos lo ve el soporte especializado, y te conecto si querés.'
            ]
        ),
        t(
            start,
            'menu',
            '¿Para qué sirve cada parte del menú?',
            ['menu', 'recorrido', 'para que sirve'],
            [
                `${inmuebles}: edificios, ${unidades.toLowerCase()}, asignaciones y personas.`,
                'Períodos y cobros: periodos, gastos y estado de cuenta.',
                'Reportes: libro de movimientos, estado de resultados y comparativo.',
                'Comunidad: notificaciones, comunicados, reclamos, votaciones y amenities.',
                'Mi cuenta: tu plan.'
            ]
        ),
        t(
            start,
            'order',
            '¿En qué orden configuro un edificio nuevo?',
            ['orden', 'empez', 'configur edific nuev', 'primeros pasos'],
            [
                `Primero el edificio y sus ${unidades.toLowerCase()} (las altas las hace el equipo de Expenses).`,
                `Después los ${propietarios.toLowerCase()} y ${residentes.toLowerCase()}.`,
                `Luego, en Asignaciones, vinculá cada persona con su ${unidad}.`,
                'Por último creá el primer periodo y cargá sus gastos.'
            ]
        ),
        t(
            start,
            'roles',
            '¿Qué puede hacer cada rol?',
            ['rol', 'que hace encargad', 'que hace operador', 'permis'],
            [
                'Administrador de empresa: administra la empresa y sus usuarios, y publica las liquidaciones.',
                'Operador: carga gastos y calcula. En votaciones solo carga votos.',
                'Encargado: aprueba las liquidaciones y gestiona su edificio.',
                `Los datos de edificios, condominios y ${unidades.toLowerCase()} solo los cambia el equipo de Expenses.`,
                `${propietarios} y ${residentes.toLowerCase()} usan la app del celular.`
            ]
        ),

        // Acceso y usuarios
        t(
            access,
            'user-create',
            '¿Cómo creo un usuario?',
            ['cre usuari', 'nuev usuari', 'alta usuari', 'usuari'],
            [`Entrá en ${inmuebles} → Usuarios y tocá «Nuevo usuario».`, 'Completá nombre, apellidos, nombre de usuario y correo.', 'Elegí el rol y guardá. El formulario muestra la clave inicial, que se cambia en el primer ingreso.'],
            { roles: ADMIN, route: '/users' }
        ),
        t(
            access,
            'user-scope',
            '¿Cómo defino a qué edificios accede un usuario?',
            ['acceso edific', 'alcance', 'usuari edific', 'permis usuari'],
            ['Abrí el usuario desde Usuarios.', 'En «Alcance de acceso» elegí el condominio o los edificios. Para un Encargado el edificio es obligatorio.', 'Guardá los cambios.'],
            { roles: ADMIN, route: '/users' }
        ),
        t(access, 'user-disable', '¿Cómo desactivo un usuario?', ['desactiv usuari', 'bloque usuari', 'baja usuari'], ['Abrí el usuario desde Usuarios.', 'Destildá «Usuario activo» y guardá. No hace falta eliminarlo.'], {
            roles: ADMIN,
            route: '/users'
        }),
        t(
            access,
            'owner-access',
            `¿Cómo le doy acceso a un ${propietario}?`,
            ['acceso propietari', 'propietari app', 'propietari entr', 'propietari ingres'],
            [`El acceso se crea en la ficha del ${propietario}, en «Acceso al sistema»: nombre de usuario y correo.`, 'Con «Propietario activo» puede ingresar. La ficha muestra la clave inicial, que se cambia en el primer ingreso.'],
            { route: '/propietarios' }
        ),
        t(
            access,
            'password',
            'Olvidé mi contraseña',
            ['contrasen', 'clave', 'password', 'no puedo entrar', 'no puedo ingresar'],
            ['Cerrá sesión y, en la pantalla de ingreso, tocá «¿Olvidaste tu contraseña?».', 'Seguí las instrucciones que te llegan al correo.']
        ),
        t(
            access,
            'missing-option',
            'No veo una opción del menú',
            ['no veo', 'no aparec', 'falta opcion', 'no encuentr opcion'],
            ['Las opciones dependen de tu rol, del plan contratado y del país de la empresa.', 'Revisá que el grupo del menú esté desplegado.', 'Si igual creés que debería estar, consultalo con soporte.']
        ),
        t(access, 'logout', '¿Cómo cierro sesión?', ['cerr sesion', 'cierr sesion', 'salir', 'logout', 'desloguear'], ['Tocá el ícono de salida en la barra de arriba, o tu nombre → «Cerrar sesión».']),

        // Edificios
        t(buildings, 'building-create', '¿Cómo creo un edificio?', ['cre edific', 'nuev edific', 'alta edific'], ['Las altas de edificios las hace el equipo de Expenses.'], { roles: PLATFORM }),
        t(
            buildings,
            'building-view',
            '¿Dónde veo los datos de un edificio?',
            ['donde veo edific', 'veo edific', 'ver edific', 'ubicacion', 'emergenc', 'edific'],
            [`Entrá en ${inmuebles} → Edificios y tocá el nombre del edificio: ves su ficha en modo consulta.`, 'Si hay algo para corregir, lo hace el equipo de Expenses: pedilo a soporte.'],
            { route: '/buildings' }
        ),
        t(
            buildings,
            'building-edit',
            '¿Cómo cambio los datos de un edificio?',
            ['cambi dato edific', 'dato edific', 'edit edific', 'cambi edific', 'modific edific', 'complet edific'],
            ['Los datos del edificio los carga y modifica el equipo de Expenses.'],
            { roles: PLATFORM }
        ),
        t(buildings, 'building-logo', '¿Cómo cargo el logo del edificio?', ['adjunt logo', 'carg logo', 'logo'], ['El logo del edificio lo carga el equipo de Expenses.'], { roles: PLATFORM }),
        t(buildings, 'building-docs', '¿Cómo adjunto el reglamento o la personería?', ['adjunt reglamento', 'adjunt personeria', 'reglamento', 'personeria'], ['El reglamento y la personería los carga el equipo de Expenses.'], { roles: PLATFORM }),
        t(buildings, 'condominium', '¿Cómo agrupo edificios en un condominio?', ['condomini', 'agrup edific'], ['Los condominios los crea y modifica el equipo de Expenses.'], { roles: PLATFORM }),
        t(buildings, 'building-disable', '¿Cómo desactivo un edificio?', ['desactiv edific', 'baja edific'], ['Los edificios los desactiva el equipo de Expenses.'], { roles: PLATFORM }),
        t(
            buildings,
            'building-config',
            '¿Qué hay en el Centro de configuración?',
            ['centro configur', 'configur'],
            [
                `Entrá en ${inmuebles} → Centro de configuración y elegí el edificio.`,
                'Reúne lo que el edificio necesita para operar, entre otras cosas proveedores, avisos automáticos e historial de cambios.',
                'Los ajustes de dinero conviene verlos con soporte antes de cambiarlos.'
            ],
            { route: '/building-config' }
        ),

        // Unidades
        t(units, 'unit-create', `¿Cómo creo una ${unidad}?`, ['cre unidad', 'nuev unidad', 'alta unidad', 'import unidad'], [`Las altas e importaciones de ${unidades.toLowerCase()} las hace el equipo de Expenses.`], { roles: PLATFORM }),
        t(
            units,
            'unit-edit',
            `¿Cómo edito o doy de baja una ${unidad}?`,
            ['edit unidad', 'baja unidad', 'desactiv unidad', 'modific unidad', 'cambi unidad', 'edit coeficiente', 'cambi coeficiente', 'modific coeficiente'],
            [`Los cambios en las ${unidades.toLowerCase()} los hace el equipo de Expenses.`],
            { roles: PLATFORM }
        ),
        t(
            units,
            'unit-view',
            `¿Dónde veo las ${unidades.toLowerCase()}?`,
            ['donde veo unidad', 'veo unidad', 'ver unidad', 'busc unidad', 'unidad', 'coeficiente'],
            [`Entrá en ${inmuebles} → ${unidades}.`, 'Filtrá por edificio o escribí el código en «Buscar».', 'Tocá el código para ver la ficha.'],
            { route: '/units' }
        ),

        // Personas
        t(
            people,
            'owner-create',
            `¿Cómo creo un ${propietario}?`,
            ['cre propietari', 'nuev propietari', 'alta propietari', 'propietari'],
            [`Entrá en ${inmuebles} → ${propietarios} y tocá «Nuevo propietario».`, 'Completá datos personales, acceso al sistema (usuario y correo) y contacto.', 'Guardá y después asignalo a su unidad en Asignaciones.'],
            { route: '/propietarios' }
        ),
        t(
            people,
            'owner-import',
            `¿Cómo importo ${propietarios.toLowerCase()} desde Excel?`,
            ['import propietari', 'excel propietari'],
            [`En ${propietarios} tocá «Importar desde Excel».`, 'Descargá la plantilla, completala y subila para revisarla antes de guardar.'],
            { roles: ADMIN, route: '/propietarios' }
        ),
        t(
            people,
            'resident-create',
            `¿Cómo creo un ${residente}?`,
            ['cre residente', 'nuev residente', 'alta residente', 'residente', 'inquilin'],
            [`Entrá en ${inmuebles} → ${residentes} y completá la ficha.`, `Si el ${propietario} vive en el edificio, alcanza con tildar «También es residente» en su ficha.`, 'Guardá y asignalo a su unidad en Asignaciones.'],
            { roles: FIELD, route: '/residents' }
        ),
        t(
            people,
            'resident-import',
            `¿Cómo importo ${residentes.toLowerCase()} desde Excel?`,
            ['import residente', 'excel residente'],
            [`En ${residentes} tocá «Importar desde Excel».`, 'Descargá la plantilla, completala y subila para revisarla antes de guardar.'],
            { roles: ADMIN, route: '/residents' }
        ),
        t(
            people,
            'assign',
            `¿Cómo asigno una persona a una ${unidad}?`,
            ['asign', 'vincul unidad'],
            [`Entrá en ${inmuebles} → Asignaciones, elegí el edificio y abrí la ${unidad}.`, `Agregá el ${propietario} o el ${residente} e indicá desde cuándo está vigente.`],
            { route: '/assignments' }
        ),
        t(
            people,
            'change-person',
            `Cambió el ${propietario} o el inquilino, ¿qué hago?`,
            ['cambi propietari', 'cambi inquilin', 'cambi residente', 'mud', 'vendi'],
            ['Si la persona nueva no existe, creá primero su ficha.', `En Asignaciones abrí la ${unidad}, finalizá el vínculo anterior y cargá el nuevo con su fecha.`, 'Si la venta incluye deudas o saldos, consultalo con soporte.'],
            { route: '/assignments' }
        ),
        t(
            people,
            'president',
            '¿Cómo marco al presidente del consorcio?',
            ['president', 'firma'],
            [`Abrí la ficha del ${propietario}.`, 'En «Presidente de consorcio» tildá la opción y elegí el edificio.', 'En «Firma digital» podés cargar su firma.'],
            { route: '/propietarios' }
        ),

        // Comunicados y avisos
        t(
            news,
            'announce-all',
            '¿Cómo publico un comunicado en todos los edificios?',
            ['comunicad todos', 'aviso todos', 'difusion'],
            ['Entrá en Comunidad → Comunicados y tocá «Publicar en todos» (aparece si tenés más de un edificio).', 'Escribí título y contenido, y publicá.'],
            { route: '/comunicados' }
        ),
        t(
            news,
            'announce',
            '¿Cómo publico un comunicado?',
            ['comunicad', 'aviso', 'anuncio'],
            ['Entrá en Comunidad → Comunicados, elegí el edificio y tocá «Nuevo comunicado».', 'Completá título, contenido y categoría.', 'Si querés, poné fecha de publicación y de vencimiento, y guardá.'],
            { route: '/comunicados' }
        ),
        t(news, 'notifications', '¿Dónde veo mis notificaciones?', ['notificac', 'campan', 'leid'], ['Entrá en Comunidad → Notificaciones.', 'Con «Marcar todas leídas» limpiás las pendientes.'], { route: '/notificaciones' }),

        // Reclamos, votaciones y amenities
        t(
            community,
            'claims',
            '¿Cómo atiendo un reclamo?',
            ['reclamo', 'queja'],
            ['Entrá en Comunidad → Reclamos y filtrá por edificio o estado.', 'En cada reclamo elegí Pendiente, En proceso o Resuelto.', 'Tocá «Actualizar» para guardar el estado.'],
            { route: '/claims' }
        ),
        t(
            community,
            'vote-create',
            '¿Cómo creo una votación?',
            ['cre votac', 'nuev votac', 'votac', 'encuesta', 'quorum'],
            ['Entrá en Comunidad → Votaciones y tocá «Nueva votación».', 'Completá título, opciones, quórum, peso del voto y regla de mayoría, y guardá: queda en Borrador.', 'Abrila y tocá «Abrir votación» para que se pueda votar.'],
            { roles: ['CompanyAdmin', 'BuildingManager'], route: '/votaciones' }
        ),
        t(
            community,
            'vote-close',
            '¿Cómo cierro o anulo una votación?',
            ['cerr votac', 'cierr votac', 'anul votac', 'resultad votac', 'particip'],
            ['Abrí la votación desde Comunidad → Votaciones: ahí ves la participación y los resultados.', '«Cerrar votación» la finaliza. «Anular» la deja sin efecto y pide el motivo.'],
            { roles: ['CompanyAdmin', 'BuildingManager'], route: '/votaciones' }
        ),
        t(community, 'vote-cast', '¿Cómo cargo un voto?', ['carg voto', 'registr voto', 'votac', 'voto'], ['Abrí la votación desde Comunidad → Votaciones.', 'Mientras esté abierta podés cargar los votos desde el detalle.'], {
            roles: ['CompanyOperator'],
            route: '/votaciones'
        }),
        t(
            community,
            'amenity-create',
            '¿Cómo creo un espacio común?',
            ['amenit', 'quincho', 'piscina', 'salon', 'espacio comun'],
            ['Entrá en Comunidad → Amenities y reservas y tocá «Nuevo amenity».', 'Elegí el edificio y completá nombre, descripción y monto por reserva (0 si es gratis).', 'Guardá.'],
            { route: '/amenities' }
        ),
        t(
            community,
            'reservation',
            '¿Cómo apruebo o rechazo una reserva?',
            ['reserva', 'aprob reserva', 'rechaz reserva'],
            ['Entrá en Comunidad → Amenities y reservas y bajá hasta «Reservas».', 'En la reserva pendiente tocá «Aprobar» o «Rechazar». Al rechazar podés escribir el motivo.'],
            { route: '/amenities' }
        ),

        // Proveedores y documentos
        t(
            docs,
            'supplier',
            '¿Cómo doy de alta un proveedor?',
            ['proveedor', 'cre proveedor', 'alta proveedor'],
            [`Entrá en ${inmuebles} → Centro de configuración y elegí el edificio.`, 'Abrí la sección «Proveedores» y cargá sus datos.', 'Después lo vas a poder elegir al registrar un gasto.'],
            { route: '/building-config' }
        ),
        t(docs, 'statement', `¿Cómo saco el estado de cuenta de una ${unidad}?`, ['estado cuenta', 'extracto unidad'], [`Entrá en Períodos y cobros → Estado de cuenta y elegí la ${unidad}.`, 'Tocá «Exportar PDF».'], { route: '/account-statements' }),
        t(
            docs,
            'reports',
            '¿Qué reportes hay?',
            ['reporte', 'informe', 'libro movimiento', 'estado resultado', 'comparativ'],
            ['Libro de movimientos: el detalle de movimientos.', 'Estado de resultados: ingresos y gastos.', 'Comparativo de edificios: un edificio frente a otro.', 'Están en el grupo Reportes del menú.'],
            { route: '/reportes/libro-movimientos' }
        ),

        // Expensas básicas
        t(
            basics,
            'period-all',
            '¿Cómo creo el periodo para todos los edificios?',
            ['period todos', 'cre period todos'],
            ['Entrá en Períodos y cobros → Periodos y tocá «Crear para todos».', 'Completá año, mes y fechas, y tocá «Crear periodos». Los edificios que ya lo tienen se omiten.'],
            { route: '/expense-periods' }
        ),
        t(
            basics,
            'period-clone',
            '¿Cómo clono el periodo del mes anterior?',
            ['clon', 'copi period', 'duplic', 'mes anterior', 'mes pasado'],
            ['Entrá en Períodos y cobros → Periodos.', 'En el periodo que querés copiar tocá «Clonar al mes siguiente» y confirmá.', 'Se copian los gastos como base: revisá montos y adjuntá las facturas nuevas.'],
            { route: '/expense-periods', scene: 'clone-period' }
        ),
        t(
            basics,
            'period-states',
            '¿Qué significa cada estado de un periodo?',
            ['estado period', 'borrador', 'publicado', 'cerrado'],
            ['Borrador: se pueden cargar y modificar gastos e ingresos.', 'Cerrado: la liquidación ya fue aprobada y no se modifica.', `Publicado: ${propietarios.toLowerCase()} y ${residentes.toLowerCase()} ya lo ven.`],
            { route: '/expense-periods' }
        ),
        t(
            basics,
            'period-create',
            '¿Cómo creo un periodo?',
            ['cre period', 'nuev period', 'abr period', 'period'],
            ['Entrá en Períodos y cobros → Periodos y tocá «Nuevo periodo».', 'Elegí edificio, año, mes y nombre.', 'Cargá inicio, fin y vencimiento, y tocá «Crear periodo». Queda en Borrador.'],
            { route: '/expense-periods', scene: 'create-period' }
        ),
        t(
            basics,
            'expense-create',
            '¿Cómo registro un gasto?',
            ['registr gast', 'carg gast', 'nuev gast', 'agreg gast', 'anot gast'],
            [
                `Entrá en ${gastos}, elegí edificio y periodo, y quedate en «Gastos».`,
                'Tocá «Nuevo gasto» y completá categoría, fecha, descripción, proveedor, monto y distribución.',
                'Tocá «Registrar gasto». Solo se puede con el periodo en Borrador.'
            ],
            { route: '/period-ledger', queryParams: { tab: 'expenses' } }
        ),
        t(
            basics,
            'expense-invoice',
            '¿Cómo adjunto la factura del proveedor?',
            ['adjunt factur', 'factur proveedor', 'factur gast', 'adjunt comprobante', 'adjunt', 'escane factur'],
            [`Entrá en ${gastos} y elegí edificio y periodo.`, 'El número de factura y el timbrado se escriben en el formulario del gasto.', 'En la fila del gasto tocá el clip «Adjuntar comprobante» y elegí el archivo.'],
            { route: '/period-ledger', queryParams: { tab: 'expenses' } }
        ),
        t(basics, 'expense-import', '¿Cómo importo gastos desde Excel?', ['import gast', 'excel gast'], [`En ${gastos} tocá «Importar Excel».`, 'Generá la plantilla del edificio, completá una fila por gasto y subila para revisarla.'], {
            route: '/period-ledger',
            queryParams: { tab: 'expenses' }
        }),
        t(
            basics,
            'expense-recurring',
            '¿Cómo uso las plantillas recurrentes?',
            ['plantilla', 'recurrente', 'gasto fijo'],
            [`En ${gastos} tocá «Plantillas recurrentes».`, 'Creá la plantilla con descripción, proveedor, categoría y monto.', 'Elegí un periodo en Borrador y tocá «Aplicar».'],
            { route: '/period-ledger', queryParams: { tab: 'expenses' } }
        ),
        t(basics, 'expense-where', '¿Dónde están los gastos?', ['donde gast', 'veo gast', 'ver gast', 'gast'], [`Están en ${gastos}.`, 'Elegí el edificio y el periodo: la pestaña «Gastos» muestra la lista.'], {
            route: '/period-ledger',
            queryParams: { tab: 'expenses' }
        }),
        t(basics, 'incomes', '¿Cómo cargo un ingreso?', ['ingreso'], [`Entrá en ${gastos}, elegí edificio y periodo, y abrí la pestaña «Ingresos».`, 'Cargá el ingreso con el periodo en Borrador.'], {
            roles: FIELD,
            route: '/period-ledger',
            queryParams: { tab: 'incomes' }
        }),
        t(basics, 'incomes-view', '¿Dónde veo los ingresos?', ['ingreso'], [`Entrá en ${gastos}, elegí edificio y periodo, y abrí la pestaña «Ingresos». Las ${expensas} las ves en modo consulta.`], {
            roles: ADMIN,
            route: '/period-ledger',
            queryParams: { tab: 'incomes' }
        })
    ];
}

export function normalizeQuestion(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

// Dinero: cobros, facturación, mora, finanzas, liquidaciones y plan de la plataforma.
const MONEY =
    /\b(cobr|pag(o|os|ar|ue|a|an|ado|ada|ados|amos)\b|reembols|devol|factur|comprobante de pago|nota(s)? de credito|credito|timbrad|mora\b|moros|recarg|interes|saldo|deud|banc|concilia|contab|asiento|presupuest|finanz|fondo de reserva|liquidaci|despublic|suscri|plan(es)?\b|emit)/;
// Problemas y operaciones que no se deshacen.
const TROUBLE = /\b(error|falla|fallo|bug|no funciona|no anda|no me deja|no carga|diferenc|no coincid|no cuadra|mal calcul|borr|elimin|definitiv|migra)/;

// Se evalúa antes que los temas: si es complejo, va a soporte aunque mencione algo conocido.
export function needsSupport(text: string): boolean {
    let q = normalizeQuestion(text);
    if (TROUBLE.test(q) || (/\banul/.test(q) && !/\bvotac/.test(q))) return true;
    // La factura del proveedor de un gasto es una tarea básica: no cuenta como tema de dinero.
    if (/\b(proveedor|gasto|adjunt|escane)/.test(q)) q = q.replace(/\b(factur|timbrad)\w*/g, '');
    return MONEY.test(q);
}

// Un sustantivo suelto solo orienta: cualquier frase más precisa le gana.
const GENERIC = ['edific', 'unidad', 'usuari', 'propietari', 'residente', 'period', 'gast', 'votac', 'configur'];

function score(words: string[], phrase: string): number {
    const parts = phrase.split(' ');
    // Las partículas cortas («no») tienen que ser la palabra entera, para que no coincidan con «notificaciones».
    const found = parts.every((p) => words.some((w) => (p.length <= 2 ? w === p : w.startsWith(p))));
    if (!found) return 0;
    return GENERIC.includes(phrase) ? 0.5 : parts.length;
}

export function canDo(topic: AssistantTopic, role: AssistantRole): boolean {
    return topic.roles.includes(role);
}

// Temas que se ofrecen en la lista: los del rol y los que hace el equipo de Expenses (para que sepan a quién pedirlos).
export function topicsFor(role: AssistantRole): AssistantTopic[] {
    return assistantTopics().filter((t) => canDo(t, role) || t.roles.includes('SuperAdmin'));
}

export function answerQuestion(text: string, role: AssistantRole): AssistantAnswer {
    if (needsSupport(text)) return { kind: 'support' };

    const words = normalizeQuestion(text).split(' ');
    let best: AssistantTopic | null = null;
    let bestScore = 0;
    for (const topic of assistantTopics()) {
        const points = Math.max(...topic.match.map((phrase) => score(words, phrase)));
        // A igual puntaje gana el que este rol puede hacer y, después, el primero de la lista.
        const better = points > bestScore || (points > 0 && points === bestScore && !canDo(best!, role) && canDo(topic, role));
        if (better) {
            best = topic;
            bestScore = points;
        }
    }

    if (!best) return { kind: 'support' };
    return { kind: canDo(best, role) ? 'topic' : 'restricted', topic: best };
}

// Quién hace una tarea que el rol actual no puede hacer.
export function whoCanDo(topic: AssistantTopic): string {
    if (topic.roles.includes('SuperAdmin')) return 'Eso lo hace el equipo de Expenses.';
    const names: Record<string, string> = { CompanyAdmin: 'el Administrador de empresa', CompanyOperator: 'el Operador', BuildingManager: 'el Encargado' };
    return `Con tu rol no podés hacerlo: lo hace ${topic.roles.map((r) => names[r]).join(' o ')}.`;
}
