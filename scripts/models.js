"use strict";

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
     * @returns {boolean} true se a data foi adicionada, false se já existia.
     */
    addDate(date) {
        // Verfica se a data não é nula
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

        this.#dates.splice(index, 1);
        return true;
    }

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

    // ------------- Periodos 

    addPeriod(period) {
        // Verfica se o período não é nulo
        if (!period || this.#periods.includes(period)) {
            return false;
        }

        this.#periods.push(period);
        return true;
    }

    removePeriod(period) {
        const index = this.#periods.indexOf(period);

        if (index === -1) {
            return false;
        }

        this.#periods.splice(index, 1);
        return true;
    }

    updatePeriod(oldPeriod, newPeriod) {
        if (!this.#periods.includes(oldPeriod) || !newPeriod){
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

    // ------------- Tarefas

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

    removeTask(name) {
        const index = this.#tasks.findIndex(task => task[0] === name);

        if (index === -1) {
            return false;
        }

        this.#tasks.splice(index, 1);
        return true;
    }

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

    addPerson(name) {
        // Verfica se o nome da pessoa não é nulo e se já não existe no array
        if (!name || this.#persons.includes(name)) {
            return false;
        }

        this.#persons.push(name);
        return true;
    }

    removePerson(name) {
        const index = this.#persons.indexOf(name);

        if (index === -1) {
            return false; 
        }

        this.#persons.splice(index, 1);
        return true;
    }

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
        // Verifica se é um objecto do tipo Restriction e se a restrição é válida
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

}

/**
 * Classe Restrictions
 * @class Objetos que representam uma restrição de um evento.
 */
class Restrictions {
    #date;
    #period;
    #task;
    #person;
    
    constructor(date = null, period = null, task = null, person = null) {
        this.#date = date;
        this.#period = period;
        this.#task = task;
        this.#person = person;
    }
    
    /**
     * Obtém o índice da data da restrição.
     * @returns {number|null}
     */
    get date() {
        return this.#date;
    }

    /**
     * Obtém o índice do período da restrição.
     * @returns {number|null}
     */
    get period(){
        return this.#period;
    }

    /**
     * Obtém o índice da tarefa da restrição.
     * @returns {number|null}
     */
    get task(){
        return this.#task;
    }

    /**
     * Obtém o índice da pessoa da restrição.
     * @returns {number|null}
     */
    get person(){
        return this.#person;
    }

    /**
     * Verifica se a restrição é válida
     * @returns {boolean} Indica se a restrição é válida.
     */
    isValid(){
        if (this.#date === null &&
            this.#period === null &&
            this.#task === null &&
            this.#person === null) {
            return false;
        }

        if (this.#date !== null &&
            (!Number.isInteger(this.#date) || this.#date < 0)) {
            return false;
        }

        if (this.#period !== null &&
            (!Number.isInteger(this.#period) || this.#period < 0)) {
            return false;
        }

        if (this.#task !== null &&
            (!Number.isInteger(this.#task) || this.#task < 0)) {
            return false;
        }

        if (this.#person !== null &&
            (!Number.isInteger(this.#person) || this.#person < 0)) {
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

        if(this.#date === restriction.date && 
            this.#period === restriction.period && 
            this.#task === restriction.task && 
            this.#person === restriction.person){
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
        if (this.#date !== null && this.#date !== date) {
            return false;
        }

        if (this.#period !== null && this.#period !== period) {
            return false;
        }

        if (this.#task !== null && this.#task !== task) {
            return false;
        }

        if (this.#person !== null && this.#person !== person) {
            return false;
        }

        return true;
    }

}

/**
 * Classe Assignment
 * @class Objetos que representam a atribuição de uma pessoa
 * a uma tarefa, numa determinada data e período.
 */
class Assignment {
    #date;
    #period;
    #task;
    #person;
    
    constructor(date, period, task, person) {
        this.#date = date;
        this.#period = period;
        this.#task = task;
        this.#person = person;
    }
    
    /**
     * Obtém o índice da data da atribuição.
     * @returns {number}
     */
    get date() {
        return this.#date;
    }

    /**
     * Obtém o índice do período da atribuição.
     * @returns {number}
     */
    get period(){
        return this.#period;
    }

    /**
     * Obtém o índice da tarefa da atribuição.
     * @returns {number}
     */
    get task(){
        return this.#task;
    }

    /**
     * Obtém o índice da pessoa da atribuição.
     * @returns {number}
     */
    get person(){
        return this.#person;
    }

    /**
     * Verifica se a atribuição é válida
     * @returns {boolean} Indica se a atribuição é válida.
     */
    isValid(){
        if (!Number.isInteger(this.#date) || this.#date < 0) {
            return false;
        }

        if (!Number.isInteger(this.#period) || this.#period < 0) {
            return false;
        }

        if (!Number.isInteger(this.#task) || this.#task < 0) {
            return false;
        }

        if (!Number.isInteger(this.#person) || this.#person < 0) {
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

        if(this.#date === assignment.date && 
            this.#period === assignment.period && 
            this.#task === assignment.task && 
            this.#person === assignment.person){
            return true;
        }

        return false;
    }

}