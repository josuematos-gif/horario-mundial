// Mapeamento dos elementos do DOM necessários para a API
const inputFusoGeo = document.querySelector('#nome');
const btnGeoLocalizacao = document.querySelector('#calcular_Geo');
const txtNomePais = document.querySelector('#nome-pais');
const txtCapital = document.querySelector('#capital');
const imgBandeira = document.querySelector('#bandeira');

// Dicionário de conversão Cidade -> País
const mapaCidadesParaPaises = {
    "Sao Paulo": "Brazil",
    "Manaus": "Brazil",
    "Rio Branco": "Brazil",
    "Noronha": "Brazil",
    "Buenos Aires": "Argentina",
    "New York": "USA",
    "Los Angeles": "USA",
    "Lisbon": "Portugal",
    "London": "United Kingdom",
    "Paris": "France",
    "Madrid": "Spain",
    "Rome": "Italy",
    "Berlin": "Germany",
    "Moscow": "Russia",
    "Tokyo": "Japan",
    "Hong Kong": "Hong Kong",
    "Dubai": "United Arab Emirates",
    "Sydney": "Australia",
    "Auckland": "New Zealand",
    "Cairo": "Egypt",
    "Johannesburg": "South Africa"
};

// Ouvinte do botão "Localização"
if (btnGeoLocalizacao) {
    btnGeoLocalizacao.addEventListener('click', gerenciarBuscaGeografica);
}

// Função principal que trata o texto digitado/clicado
function gerenciarBuscaGeografica() {
    const fusoInserido = inputFusoGeo.value.trim();
    
    if (fusoInserido) {
        let termoExtraido = fusoInserido;
        
        // Extrai o final do fuso IANA (Ex: Europe/London -> London)
        if (fusoInserido.includes('/')) {
            const partes = fusoInserido.split('/');
            termoExtraido = partes[partes.length - 1].replace(/_/g, ' ');
        }
        
        // Remove acentos (Ex: São Paulo -> "Sao Paulo")
        termoExtraido = termoExtraido.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        
        // Busca no dicionário ou usa o próprio termo como fallback
        const paisParaBuscar = mapaCidadesParaPaises[termoExtraido] || termoExtraido;
        
        // Faz a chamada para a API
        buscarDadosNaApi(paisParaBuscar);
    } else {
        alert('Por favor, selecione ou digite um fuso horário antes de clicar em Localização.');
    }
}

// Requisição assíncrona para a API RestCountries
async function buscarDadosNaApi(pais) {
    try {
        const resposta = await fetch(`https://restcountries.com/v3.1/name/${pais}`);
        
        if (!resposta.ok) {
            alert('Não foi possível encontrar dados de localização exatos para esta região.');
            return;
        }

        const dados = await resposta.json();
        const info = dados[0];

        // Injeta os dados nos elementos do HTML
        if (txtNomePais) txtNomePais.innerText = `País: ${info.name.common}`;
        if (txtCapital) txtCapital.innerText = `Capital: ${info.capital ? info.capital[0] : "Não possui"}`;
        
        if (imgBandeira) {
            imgBandeira.src = info.flags.svg;
            imgBandeira.alt = `Bandeira do(a) ${info.name.common}`;
            imgBandeira.style.display = "block"; 
        }

    } catch (error) {
        console.error("Erro ao buscar dados do país:", error);
        alert("Houve um erro ao se conectar com a API Geográfica.");
    }
}

// Exporta a função globalmente para que o script1 possa usá-la no localStorage automático
window.dispararGeoGlobal = gerenciarBuscaGeografica;