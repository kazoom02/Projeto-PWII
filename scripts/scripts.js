"use strict";
let plannedEvents;
let celulaEmEdicao = null;
let emEdicaoConfig = false;

function criarElemento(tag, classe = "", texto = "") {
    const el = document.createElement(tag);
    if (classe) {
        el.className = classe;
    }
    if (texto !== "") {
        el.appendChild(document.createTextNode(texto));
    }
    return el;
}

const UI = {
    seccaoPlaneamento: null,
    seccaoConfiguracao: null,
    selectEventoConfig: null,
    barraAcoesEvento: null,
    selectEventoPlan: null,
    selectDataPlan: null,
    painelDetalhesConfig: null,
    contentorNome: null,
    contentorDatas: null,
    contentorPeriodos: null,
    contentorTarefas: null,
    contentorPessoas: null,
    contentorRestricoes: null,
    tabelaTarefas: null,
    tabelaPessoas: null,
    botoesEdicaoPlan: null
};

window.addEventListener("DOMContentLoaded", () => {
    plannedEvents = new PlannedEvents();

    plannedEvents.loadData(data);
    
    iniciarInterface();
});

function iniciarInterface() {
    const body = document.body;

    const nav = criarElemento("nav", "barra-navegacao");
    const btnPlan = criarElemento("button", "btn-nav ativo", "Planeamento");
    const btnConfig = criarElemento("button", "btn-nav", "Configuração");

    btnPlan.addEventListener("click", () => alternarEcra("planeamento", btnPlan, btnConfig));
    btnConfig.addEventListener("click", () => alternarEcra("configuracao", btnConfig, btnPlan));

    nav.append(btnPlan, btnConfig);
    body.appendChild(nav);

    UI.seccaoPlaneamento = construirEcraPlaneamento();
    UI.seccaoConfiguracao = construirEcraConfiguracao();
    UI.seccaoConfiguracao.classList.add("oculto");

    body.append(UI.seccaoPlaneamento, UI.seccaoConfiguracao);

    carregarVistaInicial();
}

function alternarEcra(ecraDestino, btnAtivo, btnInativo) {
    if (emEdicaoConfig) {
        return;
    }

    btnAtivo.classList.add("ativo");
    btnInativo.classList.remove("ativo");

    if (ecraDestino === "planeamento") {
        UI.seccaoPlaneamento.classList.remove("oculto");
        UI.seccaoConfiguracao.classList.add("oculto");

        const indiceEvento = UI.selectEventoConfig.selectedIndex;
        const indiceData = UI.selectDataPlan.selectedIndex;

        carregarVistaInicial(
            indiceEvento,
            indiceData === -1 ? 0 : indiceData
        );

    } else {
        UI.seccaoConfiguracao.classList.remove("oculto");
        UI.seccaoPlaneamento.classList.add("oculto");
    }
}

/* ==========================================================================
   BLOQUEIO DE CAIXAS NA CONFIGURAÇÃO E JANELA DE CONFIRMAÇÃO
   ========================================================================== */
function bloquearEdicaoConfig(formAtivo) {
    emEdicaoConfig = true;

    // Bloqueia o seletor de eventos e os botões de criar/apagar evento
    UI.selectEventoConfig.classList.add("bloqueado");
    UI.selectEventoConfig.disabled = true;

    UI.barraAcoesEvento.classList.add("bloqueado");
    UI.barraAcoesEvento.querySelectorAll("button").forEach(btn => {
        btn.disabled = true;
    });

    // Bloqueia todas as outras boxes e os restantes itens da box atual
    const todasCaixas = UI.painelDetalhesConfig.querySelectorAll(".caixa-itens");
    todasCaixas.forEach((caixa) => {
        if (caixa.contains(formAtivo)) {
            // Na box atual, desativa o botão '+' e os outros itens não selecionados
            const btnMais = caixa.querySelector(":scope > .btn-icone");
            if (btnMais) {
                btnMais.classList.add("bloqueado");
                btnMais.disabled = true;
            }
            caixa.querySelectorAll(".item-config").forEach((item) => {
                item.classList.add("item-bloqueado");
            });
        } else {
            // Nas restantes boxes, bloqueia a caixa inteira
            caixa.classList.add("caixa-bloqueada");
            caixa.querySelectorAll("button").forEach((btn) => {
                btn.disabled = true;
            });
        }
    });
}

function desbloquearEdicaoConfig() {
    emEdicaoConfig = false;

    if (!UI.selectEventoConfig) return;

    UI.selectEventoConfig.classList.remove("bloqueado");
    UI.selectEventoConfig.disabled = false;

    UI.barraAcoesEvento.classList.remove("bloqueado");
    UI.barraAcoesEvento.querySelectorAll("button").forEach(btn => {
        btn.disabled = false;
    });

    const todasCaixas = UI.painelDetalhesConfig.querySelectorAll(".caixa-itens");
    todasCaixas.forEach((caixa) => {
        caixa.classList.remove("caixa-bloqueada");
        const btnMais = caixa.querySelector(":scope > .btn-icone");
        if (btnMais) {
            btnMais.classList.remove("bloqueado");
            btnMais.disabled = false;
        }
        caixa.querySelectorAll(".item-config").forEach((item) => {
            item.classList.remove("item-bloqueado");
        });
        caixa.querySelectorAll("button").forEach((btn) => {
            btn.disabled = false;
        });
    });
}

function mostrarConfirmacaoApagarEvento(aoConfirmar) {
    const sobreposicao = criarElemento("div", "modal-sobreposicao");
    const caixa = criarElemento("div", "modal-caixa");

    const mensagem = criarElemento(
        "p",
        "modal-mensagem",
        "Tem a certeza que deseja apagar este evento?"
    );

    const botoes = criarElemento("div", "modal-botoes");
    const btnSim = criarElemento("button", "btn-modal-sim", "Sim");
    const btnNao = criarElemento("button", "btn-modal-nao", "Não");

    btnSim.type = "button";
    btnNao.type = "button";

    const fecharModal = () => {
        sobreposicao.remove();
    };

    btnSim.addEventListener("click", () => {
        fecharModal();
        aoConfirmar();
    });

    btnNao.addEventListener("click", fecharModal);

    sobreposicao.addEventListener("click", (e) => {
        if (e.target === sobreposicao) {
            fecharModal();
        }
    });

    botoes.append(btnSim, btnNao);
    caixa.append(mensagem, botoes);
    sobreposicao.appendChild(caixa);
    document.body.appendChild(sobreposicao);

    btnNao.focus();
}

/* ==========================================================================
   ECRÃ DE CONFIGURAÇÃO
   ========================================================================== */
function construirEcraConfiguracao() {
    const seccao = criarElemento("section", "seccao");
    const titulo = criarElemento("h1", "titulo-seccao", "Configuração");

    UI.selectEventoConfig = criarElemento("select", "select-evento");
    UI.selectEventoConfig.addEventListener("change", (e) => {
        const indiceEvento = Number(e.target.value);
        carregarVistaInicial(indiceEvento);
    });

    UI.barraAcoesEvento = criarElemento("div", "barra-acoes-evento");
    
    const divCriar = criarElemento("div", "separador");
    const btnCriarEvento = criarElemento("button", "btn-icone", "+");
    btnCriarEvento.title = "Criar novo evento";
    btnCriarEvento.addEventListener("click", () => {
        if (emEdicaoConfig) return;
        abrirInputNomeEvento("", true);
    });
    divCriar.appendChild(btnCriarEvento);

    const divApagar = criarElemento("div", "separador");
    const btnApagarEvento = criarElemento("button", "btn-icone", "🗑️");
    btnApagarEvento.title = "Apagar evento";
    btnApagarEvento.addEventListener("click", () => {
        if (emEdicaoConfig) return;
        const indiceEvento = UI.selectEventoConfig.selectedIndex;
        if (indiceEvento === -1 || !plannedEvents.getEvent(indiceEvento)) {
            return;
        }

        mostrarConfirmacaoApagarEvento(() => {
            if (plannedEvents.removeEvent(indiceEvento)) {
                carregarVistaInicial();
            }
        });
    });
    divApagar.appendChild(btnApagarEvento);

    UI.barraAcoesEvento.append(divCriar, divApagar);

    UI.painelDetalhesConfig = criarElemento("div");

    UI.contentorNome = criarElemento("div", "lista-elementos");
    const linhaNome = criarLinhaConfig("Nome", UI.contentorNome, null);

    UI.contentorDatas = criarElemento("div", "lista-elementos");
    const linhaDatas = criarLinhaConfig("Datas", UI.contentorDatas, () => abrirFormularioData());

    UI.contentorPeriodos = criarElemento("div", "lista-elementos");
    const linhaPeriodos = criarLinhaConfig("Períodos", UI.contentorPeriodos, () => abrirFormularioTexto(UI.contentorPeriodos, "periodo"));

    UI.contentorTarefas = criarElemento("div", "lista-elementos");
    const linhaTarefas = criarLinhaConfig("Tarefas", UI.contentorTarefas, () => abrirFormularioTarefa());

    UI.contentorPessoas = criarElemento("div", "lista-elementos");
    const linhaPessoas = criarLinhaConfig("Pessoas", UI.contentorPessoas, () => abrirFormularioTexto(UI.contentorPessoas, "pessoa"));

    UI.contentorRestricoes = criarElemento("div", "lista-elementos");
    const linhaRestricoes = criarLinhaConfig("Restrições", UI.contentorRestricoes, () => abrirFormularioRestricao());

    UI.painelDetalhesConfig.append(
        linhaNome,
        linhaDatas,
        linhaPeriodos,
        linhaTarefas,
        linhaPessoas,
        linhaRestricoes
    );

    seccao.append(titulo, UI.selectEventoConfig, UI.barraAcoesEvento, UI.painelDetalhesConfig);
    return seccao;
}

function criarLinhaConfig(textoLabel, contentorLista, callbackBotaoMais) {
    const linha = criarElemento("div", "linha-config");
    const label = criarElemento("label", "label-config", textoLabel);
    const caixa = criarElemento("div", "caixa-itens");

    caixa.appendChild(contentorLista);

    if (callbackBotaoMais) {
        const btnMais = criarElemento("button", "btn-icone", "+");
        btnMais.addEventListener("click", () => {
            if (emEdicaoConfig) return;
            callbackBotaoMais();
        });
        caixa.appendChild(btnMais);
    }

    linha.append(label, caixa);
    return linha;
}

// --- Funções de Edição e Formulários da Configuração ---

function renderizarNomeEvento(nomeAtual) {
    UI.contentorNome.replaceChildren();
    const spanNome = criarElemento("span", "item-config", nomeAtual || "<indicar nome>");
    spanNome.title = '"Clique" para editar';
    spanNome.addEventListener("click", () => {
        if (emEdicaoConfig) return;
        abrirInputNomeEvento(nomeAtual);
    });
    UI.contentorNome.appendChild(spanNome);
}

function abrirInputNomeEvento(valorInicial = "", novoEvento = false) {
    if (emEdicaoConfig) return;

    UI.contentorNome.replaceChildren();
    const form = criarElemento("div", "form-inline");
    const input = criarElemento("input", "input-inline");
    input.type = "text";
    input.value = valorInicial;
    input.placeholder = "Nome do evento...";

    const btnGuardar = criarElemento("button", "btn-icone", "✅");
    btnGuardar.type = "button";
    btnGuardar.title = "Guardar";

    const btnCancelar = criarElemento("button", "btn-icone", "🚫");
    btnCancelar.type = "button";
    btnCancelar.title = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        const indiceAtual = Number(UI.selectEventoConfig.value);
        const evento = plannedEvents.getEvent(indiceAtual);

        desbloquearEdicaoConfig();
        renderizarNomeEvento(evento ? evento.description : "");
    });

    const guardarNome = () => {
        if (input.value.trim() === "") return;
        const novoNome = input.value.trim();

        if (novoEvento) {
            const evento = new PlannedEvent(novoNome);

            if (plannedEvents.addEvent(evento)) {
                carregarVistaInicial(plannedEvents.events.length - 1);
            }
        } else {
            const indiceEvento = Number(UI.selectEventoConfig.value);
            const evento = plannedEvents.getEvent(indiceEvento);

            if (evento) {
                evento.description = novoNome;
                carregarVistaInicial(indiceEvento);
            }
        }
    };

    btnGuardar.addEventListener("click", guardarNome);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            guardarNome();
        }
    });

    form.append(input, btnGuardar, btnCancelar);
    UI.contentorNome.appendChild(form);
    bloquearEdicaoConfig(form);
    input.focus();
}

function criarEtiquetaEditavel(textoVisivel, aoClicarParaEditar) {
    const item = criarElemento("span", "item-config", textoVisivel);
    item.title = '"Clique" para editar';
    item.addEventListener("click", (e) => {
        if (emEdicaoConfig) return;
        aoClicarParaEditar(e);
    });
    return item;
}

function abrirFormularioData(valorAntigo = null, elementoSubstituir = null) {
    if (emEdicaoConfig) return;

    const form = criarElemento("div", "form-inline");
    const inputData = criarElemento("input", "input-inline");
    const indiceEvento = UI.selectEventoConfig.selectedIndex;
    const evento = plannedEvents.getEvent(indiceEvento);

    if (!evento) {
        return;
    }

    inputData.type = "date";
    if (valorAntigo) inputData.value = valorAntigo;

    const btnGuardar = criarElemento("button", "btn-icone", "✅");
    btnGuardar.type = "button";
    btnGuardar.title = "Guardar";

    const btnCancelar = criarElemento("button", "btn-icone", "🚫");
    btnCancelar.type = "button";
    btnCancelar.title = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        carregarVistaInicial(indiceEvento);
    });

    const guardarData = () => {
        if (!inputData.value) return;
        let sucesso;

        if (valorAntigo === null) {
            sucesso = evento.addDate(inputData.value);
        } else {
            sucesso = evento.updateDate(valorAntigo, inputData.value);
        }

        if (sucesso) {
            carregarVistaInicial(indiceEvento);
        } else {
            alert("Não foi possível guardar a data.");
        }
    };

    btnGuardar.addEventListener("click", guardarData);
    inputData.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            guardarData();
        }
    });

    form.append(inputData, btnGuardar, btnCancelar);

    if (valorAntigo) {
        const btnApagar = criarElemento("button", "btn-icone", "🗑️");
        btnApagar.type = "button";
        btnApagar.title = "Apagar";

        btnApagar.addEventListener("click", () => {
            if (evento.removeDate(valorAntigo)) {
                carregarVistaInicial(indiceEvento);
            }
        });

        form.appendChild(btnApagar);
    }

    if (elementoSubstituir) {
        UI.contentorDatas.replaceChild(form, elementoSubstituir);
    } else {
        UI.contentorDatas.appendChild(form);
    }
    bloquearEdicaoConfig(form);
    inputData.focus();
}

function abrirFormularioTexto(contentor, tipo, valorAntigo = null, elementoSubstituir = null) {
    if (emEdicaoConfig) return;

    const form = criarElemento("div", "form-inline");
    const input = criarElemento("input", "input-inline");
    const indiceEvento = UI.selectEventoConfig.selectedIndex;
    const evento = plannedEvents.getEvent(indiceEvento);

    if (!evento) {
        return;
    }

    input.type = "text";
    if (valorAntigo) input.value = valorAntigo;

    const btnGuardar = criarElemento("button", "btn-icone", "✅");
    btnGuardar.type = "button";
    btnGuardar.title = "Guardar";

    const btnCancelar = criarElemento("button", "btn-icone", "🚫");
    btnCancelar.type = "button";
    btnCancelar.title = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        carregarVistaInicial(indiceEvento);
    });

    const guardarTexto = () => {
        if (input.value.trim() === "") return;
        const novoValor = input.value.trim();
        let sucesso = false;

        if (tipo === "periodo") {
            if (valorAntigo === null) {
                sucesso = evento.addPeriod(novoValor);
            } else {
                sucesso = evento.updatePeriod(valorAntigo, novoValor);
            }
        } else if (tipo === "pessoa") {
            if (valorAntigo === null) {
                sucesso = evento.addPerson(novoValor);
            } else {
                sucesso = evento.updatePerson(valorAntigo, novoValor);
            }
        }

        if (sucesso) {
            carregarVistaInicial(indiceEvento);
        } else {
            alert("Não foi possível guardar o valor.");
        }
    };

    btnGuardar.addEventListener("click", guardarTexto);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            guardarTexto();
        }
    });

    form.append(input, btnGuardar, btnCancelar);

    if (valorAntigo) {
        const btnApagar = criarElemento("button", "btn-icone", "🗑️");
        btnApagar.type = "button";
        btnApagar.title = "Apagar";
        btnApagar.addEventListener("click", () => {
            let sucesso = false;

            if (tipo === "periodo") {
                sucesso = evento.removePeriod(valorAntigo);
            } else if (tipo === "pessoa") {
                sucesso = evento.removePerson(valorAntigo);
            }

            if (sucesso) {
                carregarVistaInicial(indiceEvento);
            }
        });
        form.appendChild(btnApagar);
    }

    if (elementoSubstituir) {
        contentor.replaceChild(form, elementoSubstituir);
    } else {
        contentor.appendChild(form);
    }
    bloquearEdicaoConfig(form);
    input.focus();
}

function abrirFormularioTarefa(nomeAntigo = "", minAntigo = 1, elementoSubstituir = null) {
    if (emEdicaoConfig) return;

    const form = criarElemento("div", "form-inline");
    const inputNome = criarElemento("input", "input-inline");
    const indiceEvento = UI.selectEventoConfig.selectedIndex;
    const evento = plannedEvents.getEvent(indiceEvento);

    if (!evento) {
        return;
    }

    inputNome.type = "text";
    inputNome.placeholder = "Tarefa";
    inputNome.value = nomeAntigo;

    const inputMin = criarElemento("input", "input-inline input-numero");
    inputMin.type = "number";
    inputMin.min = "0";
    inputMin.value = minAntigo;

    const btnGuardar = criarElemento("button", "btn-icone", "✅");
    btnGuardar.type = "button";
    btnGuardar.title = "Guardar";

    const btnCancelar = criarElemento("button", "btn-icone", "🚫");
    btnCancelar.type = "button";
    btnCancelar.title = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        carregarVistaInicial(indiceEvento);
    });

    const guardarTarefa = () => {
        if (inputNome.value.trim() === "") return;
        const nome = inputNome.value.trim();
        const minPessoas = inputMin.valueAsNumber;

        if (!Number.isInteger(minPessoas) || minPessoas < 0) {
            alert("Número mínimo de pessoas inválido.");
            return;
        }

        let sucesso;

        if (nomeAntigo === "") {
            sucesso = evento.addTask(nome, minPessoas);
        } else {
            sucesso = evento.updateTask(nomeAntigo, nome, minPessoas);
        }

        if (sucesso) {
            carregarVistaInicial(indiceEvento);
        } else {
            alert("Não foi possível guardar a tarefa.");
        }
    };

    btnGuardar.addEventListener("click", guardarTarefa);
    inputNome.addEventListener("keydown", (e) => {
        if (e.key === "Enter") guardarTarefa();
    });
    inputMin.addEventListener("keydown", (e) => {
        if (e.key === "Enter") guardarTarefa();
    });

    form.append(inputNome, inputMin, btnGuardar, btnCancelar);

    if (nomeAntigo) {
        const btnApagar = criarElemento("button", "btn-icone", "🗑️");
        btnApagar.type = "button";
        btnApagar.title = "Apagar";
        btnApagar.addEventListener("click", () => {
            if (evento.removeTask(nomeAntigo)) {
                carregarVistaInicial(indiceEvento);
            }
        });
        form.appendChild(btnApagar);
    }

    if (elementoSubstituir) {
        UI.contentorTarefas.replaceChild(form, elementoSubstituir);
    } else {
        UI.contentorTarefas.appendChild(form);
    }
    bloquearEdicaoConfig(form);
    inputNome.focus();
}

function abrirFormularioRestricao(restricaoAntiga = null, elementoSubstituir = null) {
    if (emEdicaoConfig) return;

    const indiceEvento = UI.selectEventoConfig.selectedIndex;
    const evento = plannedEvents.getEvent(indiceEvento);

    if (!evento) {
        return;
    }

    const opcoes = {
        datas: evento.dates,
        periodos: evento.periods,
        tarefas: evento.tasks.map(t => t[0]),
        pessoas: evento.persons
    };

    const form = criarElemento("div", "form-inline");

    const selData = criarSelectOpcoes(opcoes.datas);
    const selPeriodo = criarSelectOpcoes(opcoes.periodos);
    const selTarefa = criarSelectOpcoes(opcoes.tarefas);
    const selPessoa = criarSelectOpcoes(opcoes.pessoas);

    if (restricaoAntiga !== null) {
        selData.value = restricaoAntiga.date ?? "";
        selPeriodo.value = restricaoAntiga.period ?? "";
        selTarefa.value = restricaoAntiga.task ?? "";
        selPessoa.value = restricaoAntiga.person ?? "";
    }

    const btnGuardar = criarElemento("button", "btn-icone", "✅");
    btnGuardar.type = "button";
    btnGuardar.title = "Guardar";

    const btnCancelar = criarElemento("button", "btn-icone", "🚫");
    btnCancelar.type = "button";
    btnCancelar.title = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        carregarVistaInicial(indiceEvento);
    });

    const guardarRestricao = () => {
        const novaRestricao = new Restriction(
            selData.value === "" ? null : Number(selData.value),
            selPeriodo.value === "" ? null : Number(selPeriodo.value),
            selTarefa.value === "" ? null : Number(selTarefa.value),
            selPessoa.value === "" ? null : Number(selPessoa.value)
        );

        let sucesso;

        if (restricaoAntiga === null) {
            sucesso = evento.addRestriction(novaRestricao);
        } else {
            sucesso = evento.updateRestriction(
                restricaoAntiga, novaRestricao
            );
        }

        if (sucesso) {
            carregarVistaInicial(indiceEvento);
        } else {
            alert("Não foi possível guardar a restrição.");
        }
    };

    btnGuardar.addEventListener("click", guardarRestricao);
    [selData, selPeriodo, selTarefa, selPessoa].forEach((sel) => {
        sel.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                guardarRestricao();
            }
        });
    });

    form.append(selData, selPeriodo, selTarefa, selPessoa, btnGuardar, btnCancelar);

    if (restricaoAntiga !== null) {
        const btnApagar = criarElemento("button", "btn-icone", "🗑️");
        btnApagar.type = "button";
        btnApagar.title = "Apagar";

        btnApagar.addEventListener("click", () => {
            if (evento.removeRestriction(restricaoAntiga)) {
                carregarVistaInicial(indiceEvento);
            }
        });

        form.appendChild(btnApagar);
    }

    if (elementoSubstituir) {
        UI.contentorRestricoes.replaceChild(form, elementoSubstituir);
    } else {
        UI.contentorRestricoes.appendChild(form);
    }
    bloquearEdicaoConfig(form);
    selData.focus();
}

function criarSelectOpcoes(listaItens) {
    const select = criarElemento("select", "input-inline");
    const opcaoVazia = criarElemento("option", "", "");
    opcaoVazia.value = "";
    select.appendChild(opcaoVazia);

    listaItens.forEach((texto, indice) => {
        const opt = criarElemento("option", "", texto);
        opt.value = indice;
        select.appendChild(opt);
    });
    return select;
}

/* ==========================================================================
   ECRÃ DE PLANEAMENTO
   ========================================================================== */
function construirEcraPlaneamento() {
    const seccao = criarElemento("section", "seccao");
    const titulo = criarElemento("h1", "titulo-seccao", "Planeamento");

    UI.selectEventoPlan = criarElemento("select", "select-evento");
    UI.selectEventoPlan.addEventListener("change", (e) => {
        const indiceEvento = Number(e.target.value);

        carregarVistaInicial(indiceEvento);
    });

    const divSelectData = criarElemento("div", "contentor-select-data");
    UI.selectDataPlan = criarElemento("select", "select-data");
    UI.selectDataPlan.addEventListener("change", (e) => {
        const indiceData = Number(e.target.value);
        const indiceEvento = UI.selectEventoPlan.selectedIndex;

        carregarVistaInicial(indiceEvento, indiceData);
    });
    divSelectData.appendChild(UI.selectDataPlan);

    const subTarefas = criarElemento("h2", "subtitulo-seccao", "Tarefas");
    const contentorTabTarefas = criarElemento("div", "contentor-tabela");
    UI.tabelaTarefas = criarElemento("table", "tabela-planeamento");
    contentorTabTarefas.appendChild(UI.tabelaTarefas);

    UI.botoesEdicaoPlan = criarElemento("div", "contentor-botoes-planeamento oculto");
    const btnAceitar = criarElemento("button", "btn-aceitar", "Aceitar");
    const btnCancelar = criarElemento("button", "btn-cancelar", "Cancelar");

    btnAceitar.addEventListener("click", () => {
        const indiceEvento = UI.selectEventoPlan.selectedIndex;
        const indiceData = UI.selectDataPlan.selectedIndex;
        const evento = plannedEvents.getEvent(indiceEvento);

        if (!evento || celulaEmEdicao === null) {
            return;
        }

        const periodo = celulaEmEdicao.periodo;
        const tarefa = celulaEmEdicao.tarefa;

        // Obtém as checkboxes da tabela de pessoas
        const checkboxes = UI.tabelaPessoas.querySelectorAll(
            'input[type="checkbox"]'
        );

        for (const checkbox of checkboxes) {
            const pessoa = Number(checkbox.dataset.indicePessoa);

            const atribuicao = new Assignment(
                indiceData, periodo, tarefa, pessoa
            );

            if (checkbox.disabled) {
                continue;
            }

            if (checkbox.checked) {
                if (evento.canAssign(indiceData, periodo, tarefa, pessoa)) {
                    evento.addAssignment(atribuicao);
                }
            } else {
                evento.removeAssignment(atribuicao);
            }
        }

        carregarVistaInicial(indiceEvento, indiceData);
    });

    btnCancelar.addEventListener("click", () => {
        const indiceEvento = UI.selectEventoPlan.selectedIndex;
        const indiceData = UI.selectDataPlan.selectedIndex;

        carregarVistaInicial(indiceEvento, indiceData);
    });

    UI.botoesEdicaoPlan.append(btnAceitar, btnCancelar);

    const subPessoas = criarElemento("h2", "subtitulo-seccao", "Pessoas");
    const contentorTabPessoas = criarElemento("div", "contentor-tabela");
    UI.tabelaPessoas = criarElemento("table", "tabela-planeamento");
    contentorTabPessoas.appendChild(UI.tabelaPessoas);

    seccao.append(
        titulo,
        UI.selectEventoPlan,
        divSelectData,
        subTarefas,
        contentorTabTarefas,
        UI.botoesEdicaoPlan,
        subPessoas,
        contentorTabPessoas
    );

    return seccao;
}

/**
 * Desenha a Grelha de Tarefas.
 */
function desenharTabelaTarefas(periodos, tarefas, obterDadosCelulaTarefa) {
    UI.tabelaTarefas.replaceChildren();

    const thead = criarElemento("thead");
    const trHead = criarElemento("tr");
    trHead.appendChild(criarElemento("th", "", ""));

    tarefas.forEach((tarefa, idxTarefa) => {
        const textoCabecalho = `${tarefa.nome} (${tarefa.minimo})`;
        const th = criarElemento("th", "cabecalho-clicavel", textoCabecalho);
        th.addEventListener("click", () => {
            const indiceEvento = UI.selectEventoPlan.selectedIndex;
            const indiceData = UI.selectDataPlan.selectedIndex;
            const evento = plannedEvents.getEvent(indiceEvento);

            if (!evento || indiceData === -1) {
                return;
            }

            // Remove os destaques anteriores
            [UI.tabelaTarefas, UI.tabelaPessoas].forEach(tabela => {
                tabela.querySelectorAll(".estado-destaque").forEach(celula => {
                    celula.classList.remove("estado-destaque");
                });
            });

            // Destaca as pessoas atribuídas à tarefa
            periodos.forEach((periodo, idxPeriodo) => {
                const atribuicoes = evento.getAssignmentsByTask(
                    indiceData, idxPeriodo, idxTarefa
                );

                for (const atribuicao of atribuicoes) {
                    const celula = UI.tabelaPessoas.tBodies[0]
                        .rows[idxPeriodo].cells[atribuicao.person + 1];

                    celula.classList.add("estado-destaque");
                }
            });
        });
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    const tbody = criarElemento("tbody");
    periodos.forEach((periodo, idxPeriodo) => {
        const tr = criarElemento("tr");
        tr.appendChild(criarElemento("td", "coluna-periodo", periodo));

        tarefas.forEach((tarefa, idxTarefa) => {
            const infoCelula = obterDadosCelulaTarefa(idxPeriodo, idxTarefa);
            const td = criarElemento("td", `celula-interativa ${infoCelula.classeEstado}`, infoCelula.textoPessoas);

            if (infoCelula.classeEstado !== "estado-restrita") {
                td.addEventListener("click", () => {
                    const indiceEvento = UI.selectEventoPlan.selectedIndex;
                    const indiceData = UI.selectDataPlan.selectedIndex;

                    carregarVistaInicial(indiceEvento, indiceData, {
                        periodo: idxPeriodo,
                        tarefa: idxTarefa
                    });
                });
            }
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });

    UI.tabelaTarefas.append(thead, tbody);
}

/**
 * Desenha a Grelha de Pessoas.
 */
function desenharTabelaPessoas(periodos, pessoas, obterDadosCelulaPessoa) {
    UI.tabelaPessoas.replaceChildren();

    const thead = criarElemento("thead");
    const trHead = criarElemento("tr");
    trHead.appendChild(criarElemento("th", "", ""));

    pessoas.forEach((nomePessoa, idxPessoa) => {
        const th = criarElemento("th", "cabecalho-clicavel", nomePessoa);
        th.addEventListener("click", () => {
            const indiceEvento = UI.selectEventoPlan.selectedIndex;
            const indiceData = UI.selectDataPlan.selectedIndex;
            const evento = plannedEvents.getEvent(indiceEvento);

            if (!evento || indiceData === -1) {
                return;
            }

            // Remove os destaques anteriores
            [UI.tabelaTarefas, UI.tabelaPessoas].forEach(tabela => {
                tabela.querySelectorAll(".estado-destaque").forEach(celula => {
                    celula.classList.remove("estado-destaque");
                });
            });

            // Destaca as tarefas atribuídas à pessoa
            periodos.forEach((periodo, idxPeriodo) => {
                const atribuicao = evento.getAssignmentByPerson(
                    indiceData, idxPeriodo, idxPessoa
                );

                if (atribuicao) {
                    const celula = UI.tabelaTarefas.tBodies[0]
                        .rows[idxPeriodo].cells[atribuicao.task + 1];

                    celula.classList.add("estado-destaque");
                }
            });
        });
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    const tbody = criarElemento("tbody");
    periodos.forEach((periodo, idxPeriodo) => {
        const tr = criarElemento("tr");
        tr.appendChild(criarElemento("td", "coluna-periodo", periodo));

        pessoas.forEach((nomePessoa, idxPessoa) => {
            const info = obterDadosCelulaPessoa(idxPeriodo, idxPessoa);
            const td = criarElemento("td", info.classeEstado || "");

            if (info.mostrarCheckbox) {
                const checkbox = criarElemento("input");
                checkbox.type = "checkbox";
                checkbox.checked = info.selecionada;
                checkbox.disabled = info.desativada;
                checkbox.dataset.indicePessoa = idxPessoa;
                td.appendChild(checkbox);
            } else if (info.nomeTarefaAtribuida) {
                td.appendChild(document.createTextNode(info.nomeTarefaAtribuida));
            }

            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });

    UI.tabelaPessoas.append(thead, tbody);
}

/* ==========================================================================
   ATUALIZAÇÃO GERAL DA VISTA
   ========================================================================== */
function carregarVistaInicial(indiceEvento = 0, indiceData = 0, edicao = null) {
    desbloquearEdicaoConfig();
    celulaEmEdicao = edicao;

    if (plannedEvents.events.length === 0) {
        UI.selectEventoConfig.replaceChildren();
        UI.selectEventoPlan.replaceChildren();
        UI.selectDataPlan.replaceChildren();

        UI.contentorNome.replaceChildren();
        UI.contentorDatas.replaceChildren();
        UI.contentorPeriodos.replaceChildren();
        UI.contentorTarefas.replaceChildren();
        UI.contentorPessoas.replaceChildren();
        UI.contentorRestricoes.replaceChildren();

        UI.tabelaTarefas.replaceChildren();
        UI.tabelaPessoas.replaceChildren();
        UI.botoesEdicaoPlan.classList.add("oculto");
        
        return;
    }

    const ev = plannedEvents.getEvent(indiceEvento);

    if (!ev) return;

    [UI.selectEventoConfig, UI.selectEventoPlan].forEach((sel) => {
        sel.replaceChildren();

        plannedEvents.events.forEach((event, index) => {
            const opt = criarElemento("option", "", event.description);
            opt.value = index;
            sel.appendChild(opt);
        });

        sel.value = indiceEvento;
    });

    UI.selectDataPlan.replaceChildren();
    ev.dates.forEach((d, idx) => {
        const opt = criarElemento("option", "", d);
        opt.value = idx;
        UI.selectDataPlan.appendChild(opt);
    });

    UI.selectDataPlan.value = indiceData;
    UI.botoesEdicaoPlan.classList.toggle(
        "oculto", celulaEmEdicao === null
    );

    UI.contentorDatas.replaceChildren();
    UI.contentorPeriodos.replaceChildren();
    UI.contentorTarefas.replaceChildren();
    UI.contentorPessoas.replaceChildren();
    UI.contentorRestricoes.replaceChildren();
    renderizarNomeEvento(ev.description);
    ev.dates.forEach((d) => UI.contentorDatas.appendChild(criarEtiquetaEditavel(d, (e) => abrirFormularioData(d, e.target))));
    ev.periods.forEach((p) => UI.contentorPeriodos.appendChild(criarEtiquetaEditavel(p, (e) => abrirFormularioTexto(UI.contentorPeriodos, "periodo", p, e.target))));
    ev.tasks.forEach((t) => UI.contentorTarefas.appendChild(criarEtiquetaEditavel(`${t[0]} (${t[1]})`, (e) => abrirFormularioTarefa(t[0], t[1], e.target))));
    ev.persons.forEach((pes) => UI.contentorPessoas.appendChild(criarEtiquetaEditavel(pes, (e) => abrirFormularioTexto(UI.contentorPessoas, "pessoa", pes, e.target))));
    ev.restrictions.forEach((r) => {
        const partes = [];

        if (r.date !== null) {
            partes.push(ev.dates[r.date]);
        }

        if (r.period !== null) {
            partes.push(ev.periods[r.period]);
        }

        if (r.task !== null) {
            partes.push(ev.tasks[r.task][0]);
        }

        if (r.person !== null) {
            partes.push(ev.persons[r.person]);
        }

        const etiqueta = criarEtiquetaEditavel(
            partes.join(" | "),
            (e) => abrirFormularioRestricao(r, e.currentTarget)
        );

        UI.contentorRestricoes.appendChild(etiqueta);
    });

    if (UI.selectDataPlan.selectedIndex === -1) {
        UI.tabelaTarefas.replaceChildren();
        UI.tabelaPessoas.replaceChildren();
        return;
    }

    const tarefasFormatadas = ev.tasks.map((t) => ({ nome: t[0], minimo: t[1] }));

    desenharTabelaTarefas(ev.periods, tarefasFormatadas, (idxPeriodo, idxTarefa) => {
        const atribuicoes = ev.getAssignmentsByTask(
            indiceData, idxPeriodo, idxTarefa
        );

        const textoPessoas = atribuicoes.map(a =>
            ev.persons[a.person]
        ).join(", ");

        let classeEstado;

        if (ev.isRestricted(indiceData, idxPeriodo, idxTarefa, null)) {
            classeEstado = "estado-restrita";
        } else if (
            celulaEmEdicao !== null &&
            celulaEmEdicao.periodo === idxPeriodo &&
            celulaEmEdicao.tarefa === idxTarefa
        ) {
            classeEstado = "estado-edicao";
        } else if (ev.isTaskComplete(indiceData, idxPeriodo, idxTarefa)) {
            classeEstado = "estado-completa";
        } else {
            classeEstado = "estado-incompleta";
        }

        return {
            textoPessoas: textoPessoas,
            classeEstado: classeEstado
        };
    });

    desenharTabelaPessoas(ev.periods, ev.persons, (idxPeriodo, idxPessoa) => {
        const atribuicao = ev.getAssignmentByPerson(
            indiceData, idxPeriodo, idxPessoa
        );

        const restrita = ev.isRestricted(
            indiceData, idxPeriodo, null, idxPessoa
        );

        let mostrarCheckbox = false;
        let selecionada = false;
        let desativada = false;

        // Verifica se o período está em edição
        if (
            celulaEmEdicao !== null &&
            celulaEmEdicao.periodo === idxPeriodo &&
            !restrita
        ) {
            const idxTarefa = celulaEmEdicao.tarefa;

            // Verifica se a pessoa está atribuída à tarefa em edição
            selecionada = atribuicao !== undefined &&
                        atribuicao.task === idxTarefa;

            // Mostra a checkbox se a pessoa estiver livre
            // ou atribuída à tarefa em edição
            mostrarCheckbox = !atribuicao || selecionada;

            // Verifica se a pessoa pode ser atribuída à tarefa
            desativada = !selecionada && !ev.canAssign(
                indiceData, idxPeriodo, idxTarefa, idxPessoa
            );
        }

        return {
            classeEstado: restrita ? "estado-restrita" : "",
            mostrarCheckbox: mostrarCheckbox,
            selecionada: selecionada,
            desativada: desativada,
            nomeTarefaAtribuida: atribuicao
                ? ev.tasks[atribuicao.task][0]
                : ""
        };
    });
}