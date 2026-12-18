import { AssistantRole, answerQuestion, assistantTopics, needsSupport, topicsFor } from './assistant.knowledge';

const idFor = (text: string, role: AssistantRole = 'BuildingManager') => {
    const a = answerQuestion(text, role);
    return a.kind === 'support' ? 'soporte' : a.topic.id;
};

describe('Asistente del panel', () => {
    it('reconoce las tareas cotidianas, con y sin tildes', () => {
        const cases: [string, string][] = [
            ['¿Cómo creo un período?', 'period-create'],
            ['como creo el periodo para todos los edificios', 'period-all'],
            ['quiero clonar el mes anterior', 'period-clone'],
            ['¿Dónde están los gastos?', 'expense-where'],
            ['como registro un gasto', 'expense-create'],
            ['como adjunto una factura de proveedor', 'expense-invoice'],
            ['adjuntar la factura', 'expense-invoice'],
            ['importar gastos desde excel', 'expense-import'],
            ['publicar un comunicado', 'announce'],
            ['publicar un comunicado en todos', 'announce-all'],
            ['como asigno un propietario a una unidad', 'assign'],
            ['olvidé mi contraseña', 'password'],
            ['como anulo una votación', 'vote-close'],
            ['aprobar una reserva', 'reservation'],
            ['como saco el estado de cuenta', 'statement']
        ];
        for (const [text, id] of cases) expect(idFor(text)).withContext(text).toBe(id);
    });

    it('manda a soporte lo de dinero, los errores, los borrados y lo que no conoce', () => {
        for (const text of [
            'como apruebo un pago',
            'emitir una factura',
            'anular la factura del proveedor',
            'nota de crédito',
            'calcular la liquidación',
            'quién está en mora',
            'conciliación bancaria',
            'me da error al adjuntar la factura',
            'eliminar un edificio',
            'quiero cambiar de plan',
            'receta de sopa paraguaya'
        ]) {
            expect(idFor(text)).withContext(text).toBe('soporte');
        }
        expect(needsSupport('usar plantillas recurrentes')).toBeFalse();
    });

    it('respeta lo que puede hacer cada rol', () => {
        expect(answerQuestion('crear un usuario', 'CompanyOperator').kind).toBe('restricted');
        expect(answerQuestion('crear un usuario', 'CompanyAdmin').kind).toBe('topic');
        expect(answerQuestion('crear una unidad', 'CompanyAdmin').kind).toBe('restricted');
        expect(idFor('cargar un voto', 'CompanyOperator')).toBe('vote-cast');
        expect(topicsFor('CompanyOperator').some((t) => t.id === 'vote-create')).toBeFalse();
    });

    it('los edificios y las unidades se consultan, pero los cambia el equipo de Expenses', () => {
        for (const role of ['CompanyAdmin', 'CompanyOperator', 'BuildingManager'] as AssistantRole[]) {
            for (const text of ['editar un edificio', 'cambiar los datos del edificio', 'cargar el logo', 'adjuntar el logo', 'adjuntar el reglamento', 'editar una unidad', 'desactivar una unidad', 'desactivar un edificio']) {
                expect(answerQuestion(text, role).kind).withContext(`${role}: ${text}`).toBe('restricted');
            }
            expect(answerQuestion('dónde veo las unidades', role).kind).toBe('topic');
            expect(answerQuestion('ver los edificios', role).kind).toBe('topic');
        }
    });

    it('cada tema de la lista se reconoce por su propia pregunta o va a soporte por una regla', () => {
        for (const role of ['CompanyAdmin', 'CompanyOperator', 'BuildingManager'] as AssistantRole[]) {
            for (const topic of topicsFor(role)) {
                expect(needsSupport(topic.question)).withContext(topic.question).toBeFalse();
                expect(idFor(topic.question, role)).withContext(`${role}: ${topic.question}`).toBe(topic.id);
            }
        }
        const ids = assistantTopics().map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});
