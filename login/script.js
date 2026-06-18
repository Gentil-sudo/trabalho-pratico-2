const API_URL = "http://localhost:3000/usuarios";

const btnCadastrar = document.querySelector('.btn-cadastrar');

btnCadastrar.addEventListener('click', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const senha = document.getElementById('password').value;

    if (!email || !senha) {
        alert("Preencha todos os campos.");
        return;
    }

    try {
        const resposta = await fetch(API_URL);
        const usuarios = await resposta.json();

        const usuarioExistente = usuarios.find(
            usuario => usuario.email === email
        );

        if (usuarioExistente) {
            alert("Este e-mail já está cadastrado.");
            return;
        }

        await criarUsuario(email, senha);

        alert("Usuário cadastrado com sucesso!");

    } catch (erro) {
        console.error("Erro:", erro);
    }
});

async function criarUsuario(email, senha) {
    const resposta = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email,
            senha
        })
    });

    const dados = await resposta.json();

    console.log("Usuário criado:", dados);

    return dados;
}