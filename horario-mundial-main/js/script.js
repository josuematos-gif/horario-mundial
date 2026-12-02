// Elementos do relógio e Data
const dia = document.querySelector('#dia')
const mes = document.querySelector('#mes')
const ano = document.querySelector('#ano')
const hora = document.querySelector('#horas')
const minuto = document.querySelector('#minutos')
const segundo = document.querySelector('#segundos')
const hora2 = document.querySelector('#horas2')
const minuto2 = document.querySelector('#minutos2')
const segundo2 = document.querySelector('#segundos2')

const btinform = document.querySelector('#btinform')
const inputpaís = document.querySelector('#nome')
const calcule = document.querySelector('#calcule')
const resultado = document.querySelector('#resultado')
const como_usa = document.querySelector('#como')
const btreset = document.querySelector('#btreset')
const fuso = document.querySelector('#fuso')
const diferencaElemento = document.querySelector('#diferenca') 

const btnGeo = document.querySelector('#calcular_Geo');

// Gerenciador Único de Ciclo de Tempo
let loopRelogio = null;

// Inicia o ciclo principal assim que a aplicação roda
iniciarCiclo();

// Eventos do JS------
btinform.addEventListener('click', informacao)
calcule.addEventListener('click', mostrarHoraMundial)
btreset.addEventListener('click', resetaRelogio)

inputpaís.addEventListener('keyup', enter)
function enter(e){
    if (e.key === 'Enter'){
        mostrarHoraMundial()
    }
}

function informacao(){
    if (como_usa.textContent !== ""){
        como_usa.textContent = ""
    } else {    
        como_usa.textContent = `
            ✅ COMO USAR: 
            1️⃣ Digite o fuso horário no formato IANA (Ex: Asia/Tokyo) ou abra a "Tabela de Referência" e clique diretamente sobre o fuso desejado para preencher o campo.
            2️⃣ Clique em "Ver Horário" para fazer o relógio principal rodar continuamente no horário escolhido.
            3️⃣ Se quiser ver informações do país deste fuso, clique em "Localização" para puxar os dados geopolíticos e a bandeira direto da API.
            ➡️ Use o botão "Resetar" para limpar as buscas e voltar a exibir a sua hora local.`;
        como_usa.style.color = "black"
    }
}

let timerMensagem;

function exibirMensagem(texto, cor, tempo = 5000){
    resultado.textContent = texto;
    resultado.style.color = cor;
    resultado.style.opacity = '1';

    if (timerMensagem) clearTimeout(timerMensagem);
    timerMensagem = setTimeout(() => {
        resultado.style.opacity = '0';
        setTimeout(() => {resultado.textContent = ''; }, 300) 
    }, tempo);
}

// Inicia ou reinicia o temporizador principal garantindo sincronia única
function iniciarCiclo(fusoMundial = null) {
    if (loopRelogio) clearInterval(loopRelogio);
    
    // Roda imediatamente a primeira vez para evitar delay visual de 1 segundo
    atualizarTodosOsRelogios(fusoMundial);
    
    loopRelogio = setInterval(() => {
        atualizarTodosOsRelogios(fusoMundial);
    }, 1000);
}

// Centraliza a renderização de dados cronológicos no DOM
function atualizarTodosOsRelogios(fusoMundial) {
    const hoje = new Date();
    
    // 1. Sempre atualiza o relógio secundário (Hora Local de São Paulo)
    hora2.textContent = String(hoje.getHours()).padStart(2, '0');
    minuto2.textContent = String(hoje.getMinutes()).padStart(2, '0');
    segundo2.textContent = String(hoje.getSeconds()).padStart(2, '0');

    // 2. Atualiza o relógio principal com base no modo ativo (Local ou Customizado)
    if (!fusoMundial) {
        hora.textContent = String(hoje.getHours()).padStart(2, '0');
        minuto.textContent = String(hoje.getMinutes()).padStart(2, '0');
        segundo.textContent = String(hoje.getSeconds()).padStart(2, '0');
        
        dia.textContent = String(hoje.getDate()).padStart(2, '0');
        mes.textContent = String(hoje.getMonth() + 1).padStart(2, '0');
        ano.textContent = hoje.getFullYear();
    } else {
        try {
            const opcoesHora = { timeZone: fusoMundial, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false };
            const opcoesData = { timeZone: fusoMundial, day: '2-digit', month: '2-digit', year: 'numeric' };

            const horaFormatada = hoje.toLocaleTimeString("pt-BR", opcoesHora).replace(/\u200E/g, '');
            const partesHora = horaFormatada.split(":");
            
            hora.textContent = partesHora[0].trim().padStart(2, '0');
            minuto.textContent = partesHora[1].trim().padStart(2, '0');
            segundo.textContent = partesHora[2].trim().padStart(2, '0');

            const dataFormatada = hoje.toLocaleDateString("pt-BR", opcoesData).replace(/\u200E/g, '');
            const partesData = dataFormatada.split("/");
            dia.textContent = partesData[0].trim().padStart(2, '0');
            mes.textContent = partesData[1].trim().padStart(2, '0');
            ano.textContent = partesData[2].trim();

            if (diferencaElemento) {
                const horaLocalNum = hoje.getHours();
                const horaMundialNum = parseInt(partesHora[0].trim());
                let diferenca = horaMundialNum - horaLocalNum;

                if (diferenca > 12) diferenca -= 24;
                if (diferenca < -12) diferenca += 24;

                if (diferenca === 0) {
                    diferencaElemento.textContent = "Mesmo horário do seu relógio local.";
                } else if (diferenca > 0) {
                    diferencaElemento.textContent = `Este fuso está ${diferenca} ${diferenca === 1 ? 'hora à frente' : 'horas à frente'} do seu horário local.`;
                } else {
                    diferencaElemento.textContent = `Este fuso está ${Math.abs(diferenca)} ${Math.abs(diferenca) === 1 ? 'hora atrás' : 'horas atrás'} do seu horário local.`;
                }
            }
        } catch (erro) {
            // Se o fuso salvo no localStorage for quebrado, força o reset preventivo
            resetaRelogio();
        }
    }
}

function mostrarHoraMundial(){
    const local = inputpaís.value.trim();

    if (local === "") {
        exibirMensagem("Erro: A entrada fornecida contém caracteres ou informações inválidas.", "red");
        return;
    }

    // Validação preventiva de fuso utilizando a API nativa do ECMAScript
    try {
        Intl.DateTimeFormat(undefined, {timeZone: local});
        
        localStorage.setItem('ultimoFusoEstudado', local);
        resultado.textContent = "";
        fuso.textContent = `Exibindo horário para: ${local}`;
        fuso.style.color = "black";
        
        if (btnGeo) btnGeo.classList.add('ativo');

        // Reinicia o ciclo passando o novo fuso estável
        iniciarCiclo(local);

    } catch (e) {
        resultado.textContent = "Erro: Fuso horário inválido.";
        resultado.style.color = "red";
        if (btnGeo) btnGeo.classList.remove('ativo');
        if (diferencaElemento) diferencaElemento.textContent = "";
    }
}

function resetaRelogio() {
    localStorage.removeItem('ultimoFusoEstudado');
    inputpaís.value = "";
    resultado.textContent = "";
    fuso.textContent = "";
    
    if (diferencaElemento) diferencaElemento.textContent = ""; 
    
    document.querySelector('#nome-pais').innerText = "País: ...";
    document.querySelector('#capital').innerText = "Capital: ...";
    
    const bandeira = document.querySelector('#bandeira');
    if (bandeira) {
        bandeira.src = "";
        bandeira.style.display = "none";
    }

    if (btnGeo) btnGeo.classList.remove('ativo');

    // Restaura o ciclo padrão sem parâmetros de fuso externo
    iniciarCiclo(null);
}

function preencherInput(textoFuso) {
    const inputFuso = document.querySelector('#nome');
    if (inputFuso) {
        inputFuso.value = textoFuso.trim();
    }
    if (resultado) {
        resultado.textContent = "";
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const ultimoFusoSalvo = localStorage.getItem('ultimoFusoEstudado');

    if (ultimoFusoSalvo) {
        // Verifica se o fuso guardado ainda permanece estruturalmente válido
        try {
            Intl.DateTimeFormat(undefined, {timeZone: ultimoFusoSalvo});
            inputpaís.value = ultimoFusoSalvo;
            
            iniciarCiclo(ultimoFusoSalvo);
            fuso.textContent = `Exibindo horário para: ${ultimoFusoSalvo}`;

            setTimeout(() => {
                if (typeof window.dispararGeoGlobal === 'function') {
                    window.dispararGeoGlobal();
                }
            }, 300);
        } catch(e) {
            localStorage.removeItem('ultimoFusoEstudado');
            iniciarCiclo(null);
        }
    }
});