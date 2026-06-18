const API_URL = "http://localhost:3000/filmes";


async function getFilmes() {
    const resposta = await fetch(API_URL);
    return resposta.json();
}

async function getFilme(id) {
    const resposta = await fetch(`${API_URL}/${id}`);
    return resposta.json();
}

async function criarFilme(filme) {
    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filme)
    });
    return resposta.json();
}

async function atualizarFilme(id, filme) {
    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filme)
    });
    return resposta.json();
}

async function deletarFilme(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
}

async function carregarHome() {

    const lista = document.getElementById("listaFilmes");
    if (!lista) return;

    const filmes = await getFilmes();

    const carousel = document.getElementById("carouselContainer");
    let primeiro = true;

    filmes.forEach(filme => {

        if (filme.destaque) {
            carousel.innerHTML += `
            <div class="carousel-item ${primeiro ? "active" : ""}">
                <img src="${filme.imagem_principal}" class="d-block w-100">
                <div class="carousel-caption">
                    <h3>${filme.nome}</h3>
                    <p>${filme.descricao}</p>
                </div>
            </div>`;
            primeiro = false;
        }

        lista.innerHTML += `
        <div class="col-lg-4 col-md-6 mb-4 filme-card">
            <div class="card h-100">
                <img src="${filme.imagem_principal}" class="card-img-top">
                <div class="card-body">
                    <h5>${filme.nome}</h5>
                    <span class="badge bg-danger">${filme.genero}</span>
                    <p class="mt-3">${filme.descricao}</p>
                    <div class="d-flex gap-2 mt-auto">
                        <a href="detalhes.html?id=${filme.id}" class="btn btn-primary flex-grow-1">
                            Ver Detalhes
                        </a>
                        <button onclick="abrirModalEditar(${filme.id})" class="btn btn-outline-warning">
                            ✏️
                        </button>
                        <button onclick="confirmarDelete(${filme.id}, '${filme.nome.replace(/'/g, "\\'")}')" class="btn btn-outline-danger">
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
    });

    configurarPesquisaLocal();
}

function configurarPesquisaLocal() {
    const pesquisa = document.getElementById("pesquisa");
    if (!pesquisa) return;

    pesquisa.addEventListener("input", function () {
        const texto = this.value.toLowerCase();
        document.querySelectorAll(".filme-card").forEach(card => {
            const titulo = card.querySelector("h5").textContent.toLowerCase();
            card.style.display = titulo.includes(texto) ? "block" : "none";
        });
    });
}

async function carregarDetalhes() {
    const container = document.getElementById("detalhesFilme");
    if (!container) return;

    const id = Number(new URLSearchParams(window.location.search).get("id"));
    const filme = await getFilme(id);

    if (!filme || !filme.nome) return;

    container.innerHTML = `
    <div class="row">
        <div class="col-lg-4">
            <img src="${filme.imagem_principal}" class="poster">
        </div>
        <div class="col-lg-8">
            <h1>${filme.nome}</h1>
            <p class="mt-3">${filme.conteudo}</p>
            <div class="info-box">
                <p><strong>🎬 Diretor:</strong> ${filme.diretor}</p>
                <p><strong>📅 Ano:</strong> ${filme.ano}</p>
                <p><strong>⏱ Duração:</strong> ${filme.duracao}</p>
                <p><strong>🎭 Gênero:</strong> ${filme.genero}</p>
                <p><strong>⭐ Nota:</strong> ${filme.nota}</p>
            </div>
            <div class="d-flex gap-2 mt-3">
                <button onclick="abrirModalEditar(${filme.id})" class="btn btn-warning">
                    ✏️ Editar Filme
                </button>
                <button onclick="confirmarDelete(${filme.id}, '${filme.nome.replace(/'/g, "\\'")}')" class="btn btn-danger">
                    🗑️ Excluir Filme
                </button>
            </div>
        </div>
    </div>`;

    const galeria = document.getElementById("galeriaFotos");
    if (galeria && filme.fotos) {
        filme.fotos.forEach(foto => {
            galeria.innerHTML += `
            <div class="col-md-4 mb-4">
                <div class="card galeria-card">
                    <img src="${foto.imagem}">
                    <div class="card-body"><h5>${foto.titulo}</h5></div>
                </div>
            </div>`;
        });
    }
}


function limparForm() {
    ["filmeId","inputNome","inputDescricao","inputConteudo",
     "inputDiretor","inputAno","inputDuracao","inputGenero",
     "inputNota","inputImagem"].forEach(id => {
        document.getElementById(id).value = "";
    });
    document.getElementById("inputDestaque").checked = false;
}

function abrirModalCriar() {
    document.getElementById("modalTitulo").textContent = "➕ Novo Filme";
    limparForm();
    document.getElementById("modalFilme").style.display = "flex";
}

async function abrirModalEditar(id) {
    const filme = await getFilme(id);

    document.getElementById("modalTitulo").textContent = "✏️ Editar Filme";
    document.getElementById("filmeId").value = filme.id;
    document.getElementById("inputNome").value = filme.nome || "";
    document.getElementById("inputDescricao").value = filme.descricao || "";
    document.getElementById("inputConteudo").value = filme.conteudo || "";
    document.getElementById("inputDiretor").value = filme.diretor || "";
    document.getElementById("inputAno").value = filme.ano || "";
    document.getElementById("inputDuracao").value = filme.duracao || "";
    document.getElementById("inputGenero").value = filme.genero || "";
    document.getElementById("inputNota").value = filme.nota || "";
    document.getElementById("inputImagem").value = filme.imagem_principal || "";
    document.getElementById("inputDestaque").checked = filme.destaque || false;

    document.getElementById("modalFilme").style.display = "flex";
}

function fecharModal() {
    document.getElementById("modalFilme").style.display = "none";
}

async function salvarFilme() {
    const id = document.getElementById("filmeId").value;

    const filme = {
        nome: document.getElementById("inputNome").value.trim(),
        descricao: document.getElementById("inputDescricao").value.trim(),
        conteudo: document.getElementById("inputConteudo").value.trim(),
        diretor: document.getElementById("inputDiretor").value.trim(),
        ano: Number(document.getElementById("inputAno").value),
        duracao: document.getElementById("inputDuracao").value.trim(),
        genero: document.getElementById("inputGenero").value.trim(),
        nota: document.getElementById("inputNota").value.trim(),
        imagem_principal: document.getElementById("inputImagem").value.trim(),
        destaque: document.getElementById("inputDestaque").checked,
        fotos: []
    };

    if (!filme.nome) {
        alert("O nome do filme é obrigatório.");
        return;
    }

    if (id) {
        await atualizarFilme(Number(id), { ...filme, id: Number(id) });
    } else {
        await criarFilme(filme);
    }

    fecharModal();
    location.reload();
}

function confirmarDelete(id, nome) {
    document.getElementById("deleteNome").textContent = nome;
    document.getElementById("modalDelete").style.display = "flex";
    document.getElementById("btnConfirmarDelete").onclick = async () => {
        await deletarFilme(id);
        fecharModalDelete();

        if (window.location.pathname.includes("detalhes")) {
            window.location.href = "index.html";
        } else {
            location.reload();
        }
    };
}

function fecharModalDelete() {
    document.getElementById("modalDelete").style.display = "none";
}

window.addEventListener("click", (e) => {
    if (e.target.id === "modalFilme") fecharModal();
    if (e.target.id === "modalDelete") fecharModalDelete();
});

carregarHome();
carregarDetalhes();