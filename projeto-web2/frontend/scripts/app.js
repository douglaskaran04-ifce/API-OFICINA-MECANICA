const API_URL = 'http://localhost:3000';

let usuarioAtual = null;
let timeoutSucesso = null;

// Elementos de sessão e autenticação
const statusVisitante = document.getElementById('status-visitante');
const infoUsuario = document.getElementById('info-usuario');
const usuarioEmailEl = document.getElementById('usuario-email');
const usuarioPapelEl = document.getElementById('usuario-papel');
const btnSair = document.getElementById('btn-sair');

const secaoAuth = document.getElementById('secao-auth');
const formLogin = document.getElementById('form-login');
const formCadastro = document.getElementById('form-cadastro');

// Elementos de veículos e mensagens
const secaoFormulario = document.getElementById('secao-formulario');
const listaVeiculos = document.getElementById('lista-veiculos');
const thAcoes = document.getElementById('th-acoes');
const formVeiculo = document.getElementById('form-veiculo');
const caixaErro = document.getElementById('mensagem-erro');
const caixaSucesso = document.getElementById('mensagem-sucesso');

const inputId = document.getElementById('veiculo-id');
const selectCliente = document.getElementById('cliente_id');
const filtroCor = document.getElementById('filtro-cor');
const filtroCliente = document.getElementById('filtro-cliente');

const tituloFormulario = document.getElementById('titulo-formulario');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');

function escapar(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function mostrarErro(mensagem) {
  clearTimeout(timeoutSucesso);
  caixaSucesso.hidden = true;
  caixaErro.textContent = mensagem;
  caixaErro.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function mostrarSucesso(mensagem) {
  clearTimeout(timeoutSucesso);
  caixaErro.hidden = true;
  caixaSucesso.textContent = mensagem;
  caixaSucesso.hidden = false;
  timeoutSucesso = setTimeout(() => {
    caixaSucesso.hidden = true;
  }, 4000);
}

function limparMensagens() {
  clearTimeout(timeoutSucesso);
  caixaErro.hidden = true;
  caixaSucesso.hidden = true;
}

// Helper centralizado de fetch com credentials: 'include' em todas as chamadas
async function requisitar(caminho, opcoes = {}) {
  const config = {
    credentials: 'include',
    ...opcoes
  };

  if (opcoes.body && !config.headers) {
    config.headers = { 'Content-Type': 'application/json' };
  }

  return fetch(`${API_URL}${caminho}`, config);
}

async function lerJsonSeguro(resposta) {
  try {
    return await resposta.json();
  } catch {
    return {};
  }
}

function atualizarInterfacePorPapel() {
  if (usuarioAtual) {
    statusVisitante.hidden = true;
    infoUsuario.hidden = false;
    usuarioEmailEl.textContent = usuarioAtual.email;
    usuarioPapelEl.textContent = usuarioAtual.papel;
    usuarioPapelEl.className = `badge-papel badge-${usuarioAtual.papel}`;

    secaoAuth.hidden = true;
    secaoFormulario.hidden = false;
    thAcoes.hidden = false;
  } else {
    statusVisitante.hidden = false;
    infoUsuario.hidden = true;
    usuarioEmailEl.textContent = '';
    usuarioPapelEl.textContent = '';

    secaoAuth.hidden = false;
    secaoFormulario.hidden = true;
    thAcoes.hidden = true;
    sairModoEdicao();
  }
}

// Pergunta à API se já existe sessão ativa ao abrir a página
async function verificarSessao() {
  try {
    const resposta = await requisitar('/auth/me');
    if (resposta.ok) {
      usuarioAtual = await resposta.json();
    } else {
      usuarioAtual = null;
    }
  } catch {
    usuarioAtual = null;
  }

  atualizarInterfacePorPapel();
}

// Preenche o select de cadastro e o select de filtro com os clientes da API
async function carregarClientes() {
  try {
    const resposta = await requisitar('/clientes');
    const clientes = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(clientes.erro || 'Não foi possível carregar os clientes.');
      return;
    }

    selectCliente.innerHTML = '<option value="">Selecione um cliente</option>';
    filtroCliente.innerHTML = '<option value="">Todos os clientes</option>';

    clientes.forEach((cliente) => {
      const opcaoCadastro = document.createElement('option');
      opcaoCadastro.value = cliente.id;
      opcaoCadastro.textContent = `${cliente.nome} (${cliente.telefone})`;
      selectCliente.appendChild(opcaoCadastro);

      const opcaoFiltro = document.createElement('option');
      opcaoFiltro.value = cliente.id;
      opcaoFiltro.textContent = cliente.nome;
      filtroCliente.appendChild(opcaoFiltro);
    });
  } catch {
    mostrarErro('Não foi possível conectar à API para carregar os clientes. Verifique se o servidor está rodando e se a página foi aberta por http://localhost:5500.');
  }
}

// Carrega a tabela aplicando os filtros selecionados e respeitando o papel na exibição dos botões
async function carregarVeiculos() {
  try {
    const params = new URLSearchParams();
    if (filtroCor.value) params.append('cor', filtroCor.value);
    if (filtroCliente.value) params.append('cliente', filtroCliente.value);

    const query = params.toString() ? `?${params.toString()}` : '';
    const resposta = await requisitar(`/veiculos${query}`);
    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(dados.erro || 'Erro ao carregar os veículos.');
      return;
    }

    listaVeiculos.innerHTML = '';

    const totalColunas = usuarioAtual ? 9 : 8;

    if (dados.length === 0) {
      listaVeiculos.innerHTML = `<tr><td colspan="${totalColunas}">Nenhum veículo encontrado.</td></tr>`;
      return;
    }

    dados.forEach((veiculo) => {
      const linha = document.createElement('tr');

      let colunaAcoes = '';
      if (usuarioAtual) {
        const botaoEditar = `<button type="button" class="btn-editar" data-id="${veiculo.id}">Editar</button>`;
        const botaoExcluir =
          usuarioAtual.papel === 'admin'
            ? `<button type="button" class="btn-excluir" data-id="${veiculo.id}">Excluir</button>`
            : '';

        colunaAcoes = `<td class="acoes">${botaoEditar}${botaoExcluir}</td>`;
      }

      linha.innerHTML = `
        <td>${escapar(veiculo.id)}</td>
        <td>${escapar(veiculo.placa)}</td>
        <td>${escapar(veiculo.modelo)}</td>
        <td>${escapar(veiculo.ano)}</td>
        <td>${escapar(veiculo.km)} km</td>
        <td>${escapar(veiculo.cor)}</td>
        <td>${veiculo.revisaoEmDia ? 'Em dia' : 'Pendente'}</td>
        <td>${escapar(veiculo.nomeCliente)}</td>
        ${colunaAcoes}
      `;
      listaVeiculos.appendChild(linha);
    });
  } catch {
    mostrarErro('Não foi possível conectar à API. Verifique se o servidor está rodando na porta 3000 e se o front-end está aberto em http://localhost:5500.');
  }
}

function entrarModoEdicao(veiculo) {
  limparMensagens();
  inputId.value = veiculo.id;
  document.getElementById('placa').value = veiculo.placa;
  document.getElementById('modelo').value = veiculo.modelo;
  document.getElementById('ano').value = veiculo.ano;
  document.getElementById('km').value = veiculo.km;
  document.getElementById('cor').value = veiculo.cor;
  document.getElementById('cliente_id').value = veiculo.cliente_id;
  document.getElementById('revisaoEmDia').checked = veiculo.revisaoEmDia;

  tituloFormulario.textContent = `Editar Veículo #${veiculo.id}`;
  btnSalvar.textContent = 'Salvar Alterações';
  btnCancelar.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sairModoEdicao() {
  formVeiculo.reset();
  inputId.value = '';
  tituloFormulario.textContent = 'Cadastrar Novo Veículo';
  btnSalvar.textContent = 'Cadastrar Veículo';
  btnCancelar.hidden = true;
}

// Login
formLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const email = document.getElementById('login-email').value;
  const senha = document.getElementById('login-senha').value;

  try {
    const resposta = await requisitar('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha })
    });

    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(dados.erro || 'Não foi possível realizar o login.');
      return;
    }

    usuarioAtual = dados;
    formLogin.reset();
    atualizarInterfacePorPapel();
    mostrarSucesso(`Bem-vindo(a), ${usuarioAtual.email} (${usuarioAtual.papel})!`);
    await carregarVeiculos();
  } catch {
    mostrarErro('Falha de comunicação com o servidor ao tentar fazer login.');
  }
});

// Cadastro de novo usuário (sempre papel 'user')
formCadastro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const email = document.getElementById('cadastro-email').value;
  const senha = document.getElementById('cadastro-senha').value;

  try {
    const resposta = await requisitar('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, senha })
    });

    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(dados.erro || 'Não foi possível concluir o cadastro.');
      return;
    }

    formCadastro.reset();
    document.getElementById('login-email').value = dados.email;
    document.getElementById('login-senha').focus();
    mostrarSucesso(`Conta criada para ${dados.email} (papel: ${dados.papel}). Agora faça login ao lado.`);
  } catch {
    mostrarErro('Falha de comunicação com o servidor ao tentar cadastrar usuário.');
  }
});

// Logout
btnSair.addEventListener('click', async () => {
  limparMensagens();

  try {
    const resposta = await requisitar('/auth/logout', { method: 'POST' });

    if (!resposta.ok) {
      const dados = await lerJsonSeguro(resposta);
      mostrarErro(dados.erro || 'Não foi possível encerrar a sessão.');
      return;
    }

    usuarioAtual = null;
    atualizarInterfacePorPapel();
    mostrarSucesso('Sessão encerrada com sucesso.');
    await carregarVeiculos();
  } catch {
    mostrarErro('Falha de comunicação com o servidor ao tentar sair.');
  }
});

btnCancelar.addEventListener('click', () => {
  limparMensagens();
  sairModoEdicao();
});

// Envia POST (novo) ou PUT (edição)
formVeiculo.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const idEdicao = inputId.value;
  const payload = {
    placa: document.getElementById('placa').value,
    modelo: document.getElementById('modelo').value,
    ano: Number(document.getElementById('ano').value),
    km: Number(document.getElementById('km').value),
    cor: document.getElementById('cor').value,
    revisaoEmDia: document.getElementById('revisaoEmDia').checked,
    cliente_id: Number(document.getElementById('cliente_id').value)
  };

  const caminho = idEdicao ? `/veiculos/${idEdicao}` : '/veiculos';
  const metodo = idEdicao ? 'PUT' : 'POST';

  try {
    const resposta = await requisitar(caminho, {
      method: metodo,
      body: JSON.stringify(payload)
    });

    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      if (resposta.status === 401) {
        usuarioAtual = null;
        atualizarInterfacePorPapel();
        await carregarVeiculos();
        mostrarErro(dados.erro || 'Sua sessão expirou. Faça login novamente para continuar.');
        return;
      }
      if (resposta.status === 403) {
        mostrarErro(dados.erro || 'Acesso negado: você não tem permissão para esta ação.');
        return;
      }
      mostrarErro(dados.erro || 'Erro ao salvar veículo.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Veículo atualizado com sucesso!' : 'Veículo cadastrado com sucesso!');
    sairModoEdicao();
    await carregarVeiculos();
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

// Delegação de eventos para os botões Editar e Excluir da tabela
listaVeiculos.addEventListener('click', async (evento) => {
  const botao = evento.target;
  const id = botao.dataset.id;
  if (!id) return;

  if (botao.classList.contains('btn-editar')) {
    try {
      const resposta = await requisitar(`/veiculos/${id}`);
      const dados = await lerJsonSeguro(resposta);
      if (!resposta.ok) {
        mostrarErro(dados.erro || 'Erro ao carregar dados do veículo.');
        return;
      }
      entrarModoEdicao(dados);
    } catch {
      mostrarErro('Não foi possível buscar o veículo para edição.');
    }
  }

  if (botao.classList.contains('btn-excluir')) {
    if (!confirm(`Deseja realmente excluir o veículo #${id}?`)) return;

    try {
      const resposta = await requisitar(`/veiculos/${id}`, { method: 'DELETE' });
      if (!resposta.ok) {
        const dados = await lerJsonSeguro(resposta);
        if (resposta.status === 401) {
          usuarioAtual = null;
          atualizarInterfacePorPapel();
          await carregarVeiculos();
          mostrarErro(dados.erro || 'Faça login para excluir veículos.');
          return;
        }
        if (resposta.status === 403) {
          mostrarErro(dados.erro || 'Acesso negado: apenas administradores podem excluir veículos.');
          return;
        }
        mostrarErro(dados.erro || 'Erro ao excluir veículo.');
        return;
      }

      mostrarSucesso('Veículo excluído com sucesso!');
      if (inputId.value === id) sairModoEdicao();
      await carregarVeiculos();
    } catch {
      mostrarErro('Não foi possível conectar ao servidor para excluir.');
    }
  }
});

filtroCor.addEventListener('change', carregarVeiculos);
filtroCliente.addEventListener('change', carregarVeiculos);

// Inicialização da página: checa sessão primeiro, depois carrega dados
async function iniciar() {
  await verificarSessao();
  await Promise.all([carregarClientes(), carregarVeiculos()]);
}

iniciar();
