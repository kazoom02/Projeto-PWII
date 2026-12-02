"use strict";

/**
 * Classe responsável pela gestão de uma coleção de eventos.
 * @class
 */
class PlannedEvents {
    #events;

    /**
     * @constructs PlannedEvents
     * Inicializa uma coleção de eventos vazia.
     */
    constructor() {
        this.#events = [];
    }
    
    /**
     * Obtém os eventos da coleção.
     * @returns {PlannedEvent[]} Lista dos eventos.
     */
    get events() {
        return [...this.#events];
    }

    /**
     * Obtém um evento através do seu índice.
     * @param {number} index - Índice do evento.
     * @returns {PlannedEvent|undefined} Evento encontrado, se existir.
     */
    getEvent(index) {
        if(!Number.isInteger(index) || index < 0 || index >= this.#events.length){
            return undefined;
        }
        return this.#events[index];
    }

    /**
     * Adiciona um evento à coleção de eventos.
     * @param {PlannedEvent} event - Evento a adicionar.
     * @returns {boolean} Indica se o evento foi adicionado.
     */
    addEvent(event){
        // Verifica se o objeto é do tipo PlannedEvent
        if (!(event instanceof PlannedEvent)) {
            return false;
        }

        // Verifica se o objeto já existe na coleção
        if (this.#events.includes(event)) {
            return false;
        }

        this.#events.push(event);
        return true;
    }

    /**
     * Remove um evento da coleção através do seu índice.
     * @param {number} index - Índice do evento a remover.
     * @returns {boolean} Indica se o evento foi removido.
     */
    removeEvent(index) {
        if(!Number.isInteger(index) || index < 0 || index >= this.#events.length){
            return false;
        }

        this.#events.splice(index,1);
        return true;
    }

    /**
     * Carrega os dados iniciais para a coleção de eventos.
     * @param {Object[]} data - Lista de dados dos eventos.
     */
    loadData(data) {
        for ( const eventData of data){
            const event = new PlannedEvent(eventData.description);

            for (const date of eventData.dates) {
                event.addDate(date);
            }

            for (const period of eventData.periods) {
                event.addPeriod(period);
            }

            for (const task of eventData.tasks) {
                event.addTask(task[0], task[1]);
            }

            for (const person of eventData.persons) {
                event.addPerson(person);
            }

            for (const restriction of eventData.restrictions) {
                const newRestriction = new Restriction(
                    restriction.date,
                    restriction.period,
                    restriction.task,
                    restriction.person
                );

                event.addRestriction(newRestriction);
            }

            this.addEvent(event);
        }
    }

}

/**
 * Classe PlannedEvent
 * @class Objetos que representam eventos, permitindo gerir as suas datas, períodos, tarefas e pessoas
 */
class PlannedEvent {
    #description;
    #dates;
    #periods;
    #tasks;
    #persons;
    #restrictions;
    #assignments;

    /**
     * @constructs PlannedEvent
     * @param {string} description - Descrição do evento.
     */
    constructor(description) {
        this.#description = description;
        this.#dates = [];
        this.#periods = [];
        this.#tasks = [];
        this.#persons = [];
        this.#restrictions = [];
        this.#assignments = [];
    }

    /**
     * Obtém a designação do evento.
     * @returns {string} Designação do evento.
     */
    get description() {
        return this.#description;
    }

    /**
     * Obtém os períodos associados ao evento.
     * @returns {string[]} Lista dos períodos do evento.
     */
    get periods() {
        return [...this.#periods];
    }

    /**
     * Obtém as tarefas associadas ao evento.
     * @returns {Array<Array<string|number>>} Lista das tarefas e respetivo número mínimo de pessoas.
     */
    get tasks() {
        return [...this.#tasks];
    }

    /**
     * Obtém as pessoas associadas ao evento.
     * @returns {string[]} Lista das pessoas do evento.
     */
    get persons() {
        return [...this.#persons];
    }

    /**
     * Obtém as datas associadas ao evento.
     * @returns {string[]} Lista das datas do evento.
     */
    get dates() {
        return [...this.#dates];
    }

    /**
     * Obtém as atribuições do evento.
     * @returns {Assignment[]}
     */
    get assignments() {
        return [...this.#assignments];
    }

    /**
     * Obtém as restrições associadas ao evento.
     * @returns {Restriction[]} Lista das restrições do evento.
     */
    get restrictions() {
        return [...this.#restrictions];
    }

    /**
     * Altera a designação do evento.
     * @param {string} value - Nova designação do evento.
     */
    set description(value) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("A descrição do evento não pode estar vazia.");
        }

        this.#description = value.trim();
    }

    // ------------- Datas

    /**
     * Adiciona uma data ao evento, caso ainda não exista.
     * @param {string} date - Data a adicionar ao evento.
     * @returns {boolean} Indica se a data foi adicionada.
     */
    addDate(date) {
        // Verifica se a data foi indicada e se já existe no array
        if (!date || this.#dates.includes(date)) {
            return false;
        }

        this.#dates.push(date);
        return true;
    }

    /**
     * Remove uma data do evento.
     * @param {string} date - Data a remover.
     * @returns {boolean} Indica se a data foi removida.
     */
    removeDate(date) {
        const index = this.#dates.indexOf(date);

        if (index === -1) {
            return false; 
        }

        // Remove as atribuições associadas à data eliminada
        this.#assignments = this.#assignments.filter(a => a.date !== index);

        // Remove as restrições associadas à data eliminada
        this.#restrictions = this.#restrictions.filter(r => r.date !== index);

        this.#dates.splice(index, 1);

        // Atualiza os índices das datas nas atribuições
        for (const assignment of this.#assignments) {
            if (assignment.date > index) {
                assignment.date--;
            }
        }

        // Atualiza os índices das datas nas restrições
        for (const restriction of this.#restrictions) {
            if (restriction.date > index) {
                restriction.date--;
            }
        }
        return true;
    }

    /**
     * Atualiza uma data do evento.
     * @param {string} oldDate - Data a alterar.
     * @param {string} newDate - Nova data.
     * @returns {boolean} Indica se a operação foi bem-sucedida.
     */
    updateDate(oldDate, newDate) {
        if (!this.#dates.includes(oldDate) || !newDate){
            return false;
        }

        if (oldDate === newDate ){
            return true;
        }

        if (this.#dates.includes(newDate)) {
            return false;
        }

        const index = this.#dates.indexOf(oldDate);
        this.#dates[index] = newDate;
        return true;
    }

    // ------------- Períodos

    /**
     * Adiciona um período ao evento, caso ainda não exista.
     * @param {string} period - Período a adicionar ao evento.
     * @returns {boolean} Indica se o período foi adicionado.
     */
    addPeriod(period) {
        // Verifica se o período foi indicado e se já existe no array
        if (!this.isValidPeriod(period) || this.#periods.includes(period) ) {
            return false;
        }

        this.#periods.push(period);
        return true;
    }

    /**
     * Remove um período do evento e as respetivas atribuições e restrições.
     * @param {string} period - Período a remover.
     * @returns {boolean} Indica se o período foi removido.
     */
    removePeriod(period) {
        const index = this.#periods.indexOf(period);

        if (index === -1) {
            return false;
        }

        // Remove as atribuições associadas ao período eliminado
        this.#assignments = this.#assignments.filter(a => a.period !== index);

        // Remove as restrições associadas ao período eliminado
        this.#restrictions = this.#restrictions.filter(r => r.period !== index);


        this.#periods.splice(index, 1);

        // Atualiza os índices dos períodos nas atribuições
        for (const assignment of this.#assignments) {
            if (assignment.period > index) {
                assignment.period--;
            }
        }

        // Atualiza os índices dos períodos nas restrições
        for (const restriction of this.#restrictions) {
            if (restriction.period > index) {
                restriction.period--;
            }
        }

        return true;
    }

    /**
     * Atualiza um período do evento.
     * @param {string} oldPeriod - Período a alterar.
     * @param {string} newPeriod - Novo período.
     * @returns {boolean} Indica se a operação foi bem-sucedida.
     */
    updatePeriod(oldPeriod, newPeriod) {
        if (!this.#periods.includes(oldPeriod) || !this.isValidPeriod(newPeriod)){
            return false;
        }

        if (oldPeriod === newPeriod ){
            return true;
        }

        if (this.#periods.includes(newPeriod)) {
            return false;
        }

        const index = this.#periods.indexOf(oldPeriod);
        this.#periods[index] = newPeriod;
        return true;
    }

    /**
     * Verifica se o período corresponde a uma designação
     * válida ou a um intervalo horário válido.
     * @param {string} period - Período a validar.
     * @returns {boolean} Indica se o período é válido.
     */
    isValidPeriod(period) {
        if (typeof period !== "string") {
            return false;
        }

        // Verifica se é uma designação válida
        if (period.toLowerCase() === "manhã" ||
            period.toLowerCase() === "manha" ||
            period.toLocaleLowerCase() === "tarde") {
            return true;
        }

        // Verifica o formato HH:MM - HH:MM
        const format = /^([01]\d|2[0-3]):[0-5]\d - ([01]\d|2[0-3]):[0-5]\d$/;

        if (!format.test(period)) {
            return false;
        }

        const [start, end] = period.split(" - ");

        // Verifica se a hora final é posterior à inicial
        return start < end;
    }

    // ------------- Tarefas

    /**
     * Adiciona uma tarefa ao evento, caso ainda não exista.
     * @param {string} name - Nome da tarefa.
     * @param {number} minPeople - Número mínimo de pessoas necessárias.
     * @returns {boolean} Indica se a tarefa foi adicionada.
     */
    addTask(name, minPeople) {
        if(!name || this.#tasks.some(task => task[0] === name)){
            return false;
        }

        if(!Number.isInteger(minPeople) || minPeople < 0){
            return false;
        }

        this.#tasks.push([name, minPeople]);
        return true;
    }

    /**
     * Remove uma tarefa do evento e as respetivas atribuições e restrições.
     * @param {string} name - Nome da tarefa a remover.
     * @returns {boolean} Indica se a tarefa foi removida.
     */
    removeTask(name) {
        const index = this.#tasks.findIndex(task => task[0] === name);

        if (index === -1) {
            return false;
        }

        // Remove as atribuições associadas à tarefa eliminada
        this.#assignments = this.#assignments.filter(a => a.task !== index);

        // Remove as restrições associadas à tarefa eliminada
        this.#restrictions = this.#restrictions.filter(r => r.task !== index);

        this.#tasks.splice(index, 1);
        
        // Atualiza os índices das tarefas nas atribuições
        for (const assignment of this.#assignments) {
            if (assignment.task > index) {
                assignment.task--;
            }
        }

        // Atualiza os índices das tarefas nas restrições
        for (const restriction of this.#restrictions) {
            if (restriction.task > index) {
                restriction.task--;
            }
        }

        return true;
    }

    /**
     * Atualiza uma tarefa do evento.
     * @param {string} oldName - Nome da tarefa a alterar.
     * @param {string} newName - Novo nome da tarefa.
     * @param {number} minPeople - Novo número mínimo de pessoas necessárias.
     * @returns {boolean} Indica se a tarefa foi atualizada.
     */
    updateTask(oldName, newName, minPeople) {
        const index = this.#tasks.findIndex(task => task[0] === oldName);

        if (index === -1 || !newName){
            return false;
        }

        if (this.#tasks.some((task, i) => task[0] === newName && i !== index)) {
            return false;
        }

        if(!Number.isInteger(minPeople) || minPeople < 0){
            return false;
        }

        this.#tasks[index] = [newName, minPeople];
        return true;
    }

    // ------------- Pessoas

    /**
     * Adiciona uma pessoa ao evento, caso ainda não exista.
     * @param {string} name - Nome da pessoa a adicionar.
     * @returns {boolean} Indica se a pessoa foi adicionada.
     */
    addPerson(name) {
        // Verifica se o nome da pessoa foi indicado e se já existe no array
        if (!name || this.#persons.includes(name)) {
            return false;
        }

        this.#persons.push(name);
        return true;
    }

    /**
     * Remove uma pessoa do evento e as respetivas atribuições e restrições.
     * @param {string} name - Nome da pessoa a remover.
     * @returns {boolean} Indica se a pessoa foi removida.
     */
    removePerson(name) {
        const index = this.#persons.indexOf(name);

        if (index === -1) {
            return false; 
        }

        // Remove as atribuições associadas à pessoa eliminada
        this.#assignments = this.#assignments.filter(a => a.person !== index);

        // Remove as restrições associadas à pessoa eliminada
        this.#restrictions = this.#restrictions.filter(r => r.person !== index);

        this.#persons.splice(index, 1);

        // Atualiza os índices das pessoas nas atribuições
        for (const assignment of this.#assignments) {
            if (assignment.person > index) {
                assignment.person--;
            }
        }

        // Atualiza os índices das pessoas nas restrições
        for (const restriction of this.#restrictions) {
            if (restriction.person > index) {
                restriction.person--;
            }
        }

        return true;
    }

    /**
     * Atualiza o nome de uma pessoa do evento.
     * @param {string} oldName - Nome da pessoa a alterar.
     * @param {string} newName - Novo nome da pessoa.
     * @returns {boolean} Indica se a operação foi bem-sucedida.
     */
    updatePerson(oldName, newName) {
        if (!this.#persons.includes(oldName) || !newName){
            return false;
        }

        if (oldName === newName ){
            return true;
        }

        if (this.#persons.includes(newName)) {
            return false;
        }

        const index = this.#persons.indexOf(oldName);
        this.#persons[index] = newName;
        return true;
    }

    // ------------- Restrições

    /**
     * Adiciona uma restrição válida ao evento, caso ainda não exista.
     * Remove as atribuições que violam as restrições do evento.
     * @param {Restriction} restriction - Restrição a adicionar.
     * @returns {boolean} Indica se a restrição foi adicionada.
     */
    addRestriction(restriction){
        // Verifica se é um objecto do tipo Restriction e se a restrição é válida
        if (!(restriction instanceof Restriction) || !restriction.isValid()) {
            return false;
        }

        if (restriction.date !== null &&
            restriction.date >= this.#dates.length) {
            return false;
        }

        if (restriction.period !== null &&
            restriction.period >= this.#periods.length) {
            return false;
        }

        if (restriction.task !== null &&
            restriction.task >= this.#tasks.length) {
            return false;
        }

        if (restriction.person !== null &&
            restriction.person >= this.#persons.length) {
            return false;
        }

        if(this.#restrictions.some(r => r.equals(restriction))){
            return false;
        }

        this.#restrictions.push(restriction);

        // Remove as atribuições que violam as restrições do evento
        this.#assignments = this.#assignments.filter(a =>
            !this.isRestricted(a.date, a.period, a.task, a.person)
        );

        return true;
    }

    /**
     * Remove uma restrição do evento.
     * @param {Restriction} restriction - Restrição a remover.
     * @returns {boolean} Indica se a restrição foi removida.
     */
    removeRestriction(restriction) {
        // Verifica se é um objecto do tipo Restriction e se a restrição é válida
        if (!(restriction instanceof Restriction) || !restriction.isValid()) {
            return false;
        }

        const index = this.#restrictions.findIndex(r => r.equals(restriction));

        if (index === -1) {
            return false;
        }

        this.#restrictions.splice(index, 1);
        return true;
    }

    /**
     * Atualiza uma restrição do evento.
     * @param {Restriction} oldRestriction - Restrição a alterar.
     * @param {Restriction} newRestriction - Nova restrição.
     * @returns {boolean} Indica se a restrição foi atualizada.
     */
    updateRestriction(oldRestriction, newRestriction) {
        // Verifica se ambos os objetos são do tipo Restriction
        if (!(oldRestriction instanceof Restriction) || !(newRestriction instanceof Restriction)) {
            return false;
        }

        // Verifica se a restrição antiga existe
        const index = this.#restrictions.findIndex(r => r.equals(oldRestriction));

        if (index === -1) {
            return false;
        }

        // Verifica se a nova restrição é válida
        if(!newRestriction.isValid()){
            return false;
        }

        if (newRestriction.date !== null &&
            newRestriction.date >= this.#dates.length) {
            return false;
        }

        if (newRestriction.period !== null &&
            newRestriction.period >= this.#periods.length) {
            return false;
        }

        if (newRestriction.task !== null &&
            newRestriction.task >= this.#tasks.length) {
            return false;
        }

        if (newRestriction.person !== null &&
            newRestriction.person >= this.#persons.length) {
            return false;
        }

        // Verifica se existe uma restrição duplicada
        if(this.#restrictions.some((r, i) => r.equals(newRestriction) && i !== index)){
            return false;
        }

        this.#restrictions[index] = newRestriction;

        // Remove as atribuições que violam as restrições do evento
        this.#assignments = this.#assignments.filter(a =>
            !this.isRestricted(a.date, a.period, a.task, a.person)
        );

        return true;
    }

    /**
     * Verifica se uma determinada combinação está restringida.
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} task - Índice da tarefa.
     * @param {number} person - Índice da pessoa.
     * @returns {boolean} Indica se existe uma restrição aplicável.
     */
    isRestricted(date, period, task, person) {
        if(this.#restrictions.some((r) => r.matches(date,period,task,person))){
            return true;
        }

        return false;
    }

    /**
     * Adiciona uma atribuição ao evento, caso seja válida
     * e não viole nenhuma restrição ou atribuição existente.
     * @param {Assignment} assignment - Atribuição a adicionar.
     * @returns {boolean} Indica se a atribuição foi adicionada.
     */
    addAssignment(assignment){
        // Verifica se a atribuição é do tipo Assignment e se é válida
        if (!(assignment instanceof Assignment) || !assignment.isValid()) {
            return false;
        }

        // Verifica se os índices existem no evento
        if (
            assignment.date >= this.#dates.length ||
            assignment.period >= this.#periods.length ||
            assignment.task >= this.#tasks.length ||
            assignment.person >= this.#persons.length
        ) {
            return false;
        }

        // Verifica se a pessoa já está atribuída a uma tarefa
        // na mesma data e período
        if (this.#assignments.some(a =>
            a.date === assignment.date &&
            a.period === assignment.period &&
            a.person === assignment.person
        )) {
            return false;
        }

        // Verifica se existe alguma restrição à atribuição
        if (this.isRestricted(
            assignment.date,
            assignment.period,
            assignment.task,
            assignment.person
        )) {
            return false;
        }

        this.#assignments.push(assignment);
        return true;
    }

    /**
     * Remove uma atribuição do evento.
     * @param {Assignment} assignment - Atribuição a remover.
     * @returns {boolean} true se a atribuição foi removida,
     * false caso contrário.
     */
    removeAssignment(assignment){
        // Verifica se a atribuição é do tipo Assignment e se é válida
        if (!(assignment instanceof Assignment) || !assignment.isValid()) {
            return false;
        }

        const index = this.#assignments.findIndex(a => a.equals(assignment));

        if (index === -1) {
            return false;
        }

        this.#assignments.splice(index, 1);
        return true;
    }

    /**
     * Verifica se uma pessoa pode ser atribuída a uma tarefa
     * numa determinada data e período.
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} task - Índice da tarefa.
     * @param {number} person - Índice da pessoa.
     * @returns {boolean} Indica se a atribuição é possível.
     */
    canAssign(date, period, task, person) {
        // Verifica se os índices existem no evento
        if (
            date >= this.#dates.length ||
            period >= this.#periods.length ||
            person >= this.#persons.length ||
            task >= this.#tasks.length
        ) {
            return false;
        }

        // Verifica se a pessoa já está atribuída a uma tarefa na mesma data e período
        if (this.#assignments.some(a =>
            a.date === date &&
            a.period === period &&
            a.person === person
        )) {
            return false;   
        }

        // Verifica se existe alguma restrição
        if (this.isRestricted(date, period, task, person)) {
            return false;
        }

        const assignment = new Assignment(date, period, task, person);

        if (!assignment.isValid()) {
            return false;
        }

        return true;
    }

    /**
     * Obtém as atribuições de uma tarefa numa determinada data e período.
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} task - Índice da tarefa.
     * @returns {Assignment[]} Lista de atribuições correspondentes.
     */
    getAssignmentsByTask(date, period, task) {
        return this.#assignments.filter(a =>
            a.date === date &&
            a.period === period &&
            a.task === task
        );
    }

    /**
     * Obtém a atribuição de uma pessoa numa determinada data e período.
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} person - Índice da pessoa.
     * @returns {Assignment|undefined} Atribuição encontrada, se existir.
     */
    getAssignmentByPerson(date, period, person) {
        return this.#assignments.find(a =>
            a.date === date &&
            a.period === period &&
            a.person === person
        );
    }

    /**
     * Verifica se uma tarefa tem o número mínimo de pessoas atribuído.
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} task - Índice da tarefa.
     * @returns {boolean} Indica se a tarefa está completa.
     */
    isTaskComplete(date, period, task) {
        // Verifica se os índices são válidos
        if (
            !Number.isInteger(date) ||
            !Number.isInteger(period) ||
            !Number.isInteger(task) ||
            date < 0 ||
            period < 0 ||
            task < 0 ||
            date >= this.#dates.length ||
            period >= this.#periods.length ||
            task >= this.#tasks.length
        ) {
            return false;
        }

        return this.getAssignmentsByTask(date, period, task).length >= this.#tasks[task][1];
    }
}

/**
 * Classe base que representa uma relação entre
 * uma data, período, tarefa e pessoa de um evento.
 * @class
 */
class EventRelation {
    #date;
    #period;
    #task;
    #person;

    /**
     * @constructs EventRelation
     * @param {number|null} date - Índice da data.
     * @param {number|null} period - Índice do período.
     * @param {number|null} task - Índice da tarefa.
     * @param {number|null} person - Índice da pessoa.
     */
    constructor(date, period, task, person) {
        this.#date = date;
        this.#period = period;
        this.#task = task;
        this.#person = person;
    }

    /**
     * Obtém o índice da data.
     * @returns {number|null} Índice da data.
     */
    get date() {
        return this.#date;
    }

    /**
     * Obtém o índice do período.
     * @returns {number|null} Índice do período.
     */
    get period() {
        return this.#period;
    }

    /**
     * Obtém o índice da tarefa.
     * @returns {number|null} Índice da tarefa.
     */
    get task() {
        return this.#task;
    }

    /**
     * Obtém o índice da pessoa.
     * @returns {number|null} Índice da pessoa.
     */
    get person() {
        return this.#person;
    }

    /**
     * Altera o índice da data.
     * @param {number|null} value - Novo índice da data.
     */
    set date(value) {
        this.#date = value;
    }

    /**
     * Altera o índice do período.
     * @param {number|null} value - Novo índice do período.
     */
    set period(value) {
        this.#period = value;
    }

    /**
     * Altera o índice da tarefa.
     * @param {number|null} value - Novo índice da tarefa.
     */
    set task(value) {
        this.#task = value;
    }

    /**
     * Altera o índice da pessoa.
     * @param {number|null} value - Novo índice da pessoa.
     */
    set person(value) {
        this.#person = value;
    }
}

/**
 * Classe Restriction
 * @class Objetos que representam uma restrição de um evento.
 * @extends EventRelation
 */
class Restriction extends EventRelation {

    /**
     * @constructs Restriction
     * @param {number|null} [date=null] - Índice da data.
     * @param {number|null} [period=null] - Índice do período.
     * @param {number|null} [task=null] - Índice da tarefa.
     * @param {number|null} [person=null] - Índice da pessoa.
     */
    constructor(date = null, period = null, task = null, person = null) {
        super(date, period, task, person);
    }

    /**
     * Verifica se a restrição é válida
     * @returns {boolean} Indica se a restrição é válida.
     */
    isValid(){
        if (this.date === null &&
            this.period === null &&
            this.task === null &&
            this.person === null) {
            return false;
        }

        if (this.date !== null &&
            (!Number.isInteger(this.date) || this.date < 0)) {
            return false;
        }

        if (this.period !== null &&
            (!Number.isInteger(this.period) || this.period < 0)) {
            return false;
        }

        if (this.task !== null &&
            (!Number.isInteger(this.task) || this.task < 0)) {
            return false;
        }

        if (this.person !== null &&
            (!Number.isInteger(this.person) || this.person < 0)) {
            return false;
        }

        return true;
    }

    /**
     * Verifica se duas restrições são iguais.
     * @param {Restriction} restriction - Restrição a comparar.
     * @returns {boolean} Indica se as restrições são iguais.
     */
    equals(restriction) {
        // Verificar se o objeto é um objeto da classe Restrição
        if (!(restriction instanceof Restriction)) {
            return false;
        }

        if(this.date === restriction.date && 
            this.period === restriction.period && 
            this.task === restriction.task && 
            this.person === restriction.person){
            return true;
        }

        return false;
    }

    /**
     * Verifica se a restrição se aplica aos valores indicados.
     * @param {number|null} date - Índice da data.
     * @param {number|null} period - Índice do período.
     * @param {number|null} task - Índice da tarefa.
     * @param {number|null} person - Índice da pessoa.
     * @returns {boolean} Indica se a restrição se aplica.
     */
    matches(date, period, task, person) {
        if (this.date !== null && this.date !== date) {
            return false;
        }

        if (this.period !== null && this.period !== period) {
            return false;
        }

        if (this.task !== null && this.task !== task) {
            return false;
        }

        if (this.person !== null && this.person !== person) {
            return false;
        }

        return true;
    }

}

/**
 * Classe Assignment
 * @class Objetos que representam a atribuição de uma pessoa
 * a uma tarefa, numa determinada data e período.
 * @extends EventRelation
 */
class Assignment extends EventRelation {

    /**
     * @constructs Assignment
     * @param {number} date - Índice da data.
     * @param {number} period - Índice do período.
     * @param {number} task - Índice da tarefa.
     * @param {number} person - Índice da pessoa.
     */
    constructor(date, period, task, person) {
        super(date, period, task, person);
    }

    /**
     * Verifica se a atribuição é válida
     * @returns {boolean} Indica se a atribuição é válida.
     */
    isValid(){
        if (!Number.isInteger(this.date) || this.date < 0) {
            return false;
        }

        if (!Number.isInteger(this.period) || this.period < 0) {
            return false;
        }

        if (!Number.isInteger(this.task) || this.task < 0) {
            return false;
        }

        if (!Number.isInteger(this.person) || this.person < 0) {
            return false;
        }

        return true;
    }

    /**
     * Verifica se duas atribuições são iguais.
     * @param {Assignment} assignment - Atribuição a comparar.
     * @returns {boolean} Indica se as atribuições são iguais.
     */
    equals(assignment) {
        // Verificar se o objeto é um objeto da classe Assignment
        if (!(assignment instanceof Assignment)) {
            return false;
        }

        if(this.date === assignment.date && 
            this.period === assignment.period && 
            this.task === assignment.task && 
            this.person === assignment.person){
            return true;
        }

        return false;
    }

}