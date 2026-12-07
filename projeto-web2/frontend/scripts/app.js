const API_URL = 'http://localhost:3000';

let usuarioAtual = null;
let timeoutSucesso = null;
let veiculoFiltroOrdem = null;

// Sessão e autenticação
const statusVisitante = document.getElementById('status-visitante');
const infoUsuario = document.getElementById('info-usuario');
const usuarioEmailEl = document.getElementById('usuario-email');
const usuarioPapelEl = document.getElementById('usuario-papel');
const btnSair = document.getElementById('btn-sair');
const secaoAuth = document.getElementById('secao-auth');
const formLogin = document.getElementById('form-login');
const formCadastro = document.getElementById('form-cadastro');

// Mensagens globais
const caixaErro = document.getElementById('mensagem-erro');
const caixaSucesso = document.getElementById('mensagem-sucesso');

// Abas
const botoesAba = document.querySelectorAll('.aba-btn');
const conteudosAba = {
  veiculos: document.getElementById('aba-veiculos'),
  ordens: document.getElementById('aba-ordens'),
  pecas: document.getElementById('aba-pecas'),
  clientes: document.getElementById('aba-clientes')
};

// Veículos
const secaoFormulario = document.getElementById('secao-formulario');
const listaVeiculos = document.getElementById('lista-veiculos');
const formVeiculo = document.getElementById('form-veiculo');
const inputId = document.getElementById('veiculo-id');
const selectCliente = document.getElementById('cliente_id');
const filtroPlacaVeiculo = document.getElementById('filtro-placa-veiculo');
const filtroCor = document.getElementById('filtro-cor');
const filtroCliente = document.getElementById('filtro-cliente');
const tituloFormulario = document.getElementById('titulo-formulario');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');

// Ordens de Serviço
const secaoFormOrdem = document.getElementById('secao-form-ordem');
const formOrdem = document.getElementById('form-ordem');
const inputOrdemId = document.getElementById('ordem-id');
const selectOrdemVeiculo = document.getElementById('ordem-veiculo-id');
const tituloFormOrdem = document.getElementById('titulo-form-ordem');
const btnSalvarOrdem = document.getElementById('btn-salvar-ordem');
const btnCancelarOrdem = document.getElementById('btn-cancelar-ordem');
const formOrdemPeca = document.getElementById('form-ordem-peca');
const selectOrdemPecaOrdem = document.getElementById('ordem-peca-ordem-id');
const selectOrdemPecaPeca = document.getElementById('ordem-peca-peca-id');
const filtroOrdemPlaca = document.getElementById('filtro-ordem-placa');
const filtroOrdemStatus = document.getElementById('filtro-ordem-status');
const bannerFiltroVeiculo = document.getElementById('banner-filtro-veiculo');
const textoFiltroVeiculo = document.getElementById('texto-filtro-veiculo');
const btnLimparFiltroVeiculo = document.getElementById('btn-limpar-filtro-veiculo');
const thAcoesOrdens = document.getElementById('th-acoes-ordens');
const listaOrdens = document.getElementById('lista-ordens');

// Peças
const secaoFormPeca = document.getElementById('secao-form-peca');
const formPeca = document.getElementById('form-peca');
const inputPecaId = document.getElementById('peca-id');
const tituloFormPeca = document.getElementById('titulo-form-peca');
const btnSalvarPeca = document.getElementById('btn-salvar-peca');
const btnCancelarPeca = document.getElementById('btn-cancelar-peca');
const filtroPecaBusca = document.getElementById('filtro-peca-busca');
const filtroPecaEstoque = document.getElementById('filtro-peca-estoque');
const thAcoesPecas = document.getElementById('th-acoes-pecas');
const listaPecas = document.getElementById('lista-pecas');

// Clientes
const secaoFormCliente = document.getElementById('secao-form-cliente');
const formCliente = document.getElementById('form-cliente');
const inputClienteEditId = document.getElementById('cliente-edit-id');
const tituloFormCliente = document.getElementById('titulo-form-cliente');
const btnSalvarCliente = document.getElementById('btn-salvar-cliente');
const btnCancelarCliente = document.getElementById('btn-cancelar-cliente');
const thAcoesClientes = document.getElementById('th-acoes-clientes');
const listaClientes = document.getElementById('lista-clientes');

const LABELS_STATUS = {
  aberta: 'Aberta',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  entregue: 'Entregue'
};

function escapar(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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

async function tratarErroResposta(resposta, dados, fallback) {
  if (resposta.status === 401) {
    usuarioAtual = null;
    atualizarInterfacePorPapel();
    await carregarTudo();
    mostrarErro(dados.erro || 'Sua sessão expirou. Faça login novamente para continuar.');
    return;
  }
  if (resposta.status === 403) {
    mostrarErro(dados.erro || 'Acesso negado: você não tem permissão para esta ação.');
    return;
  }
  mostrarErro(dados.erro || fallback);
}

// Alternância de abas
function ativarAba(nomeAba) {
  botoesAba.forEach((btn) => {
    btn.classList.toggle('ativa', btn.dataset.aba === nomeAba);
  });
  Object.entries(conteudosAba).forEach(([chave, el]) => {
    el.hidden = chave !== nomeAba;
  });
}

botoesAba.forEach((btn) => {
  btn.addEventListener('click', () => {
    limparMensagens();
    ativarAba(btn.dataset.aba);
  });
});

function atualizarInterfacePorPapel() {
  const logado = Boolean(usuarioAtual);
  const ehAdmin = usuarioAtual?.papel === 'admin';

  if (logado) {
    statusVisitante.hidden = true;
    infoUsuario.hidden = false;
    usuarioEmailEl.textContent = usuarioAtual.email;
    usuarioPapelEl.textContent = usuarioAtual.papel;
    usuarioPapelEl.className = `badge-papel badge-${usuarioAtual.papel}`;

    secaoAuth.hidden = true;
    secaoFormulario.hidden = false;
    secaoFormOrdem.hidden = false;
    thAcoesOrdens.hidden = false;
  } else {
    statusVisitante.hidden = false;
    infoUsuario.hidden = true;
    usuarioEmailEl.textContent = '';
    usuarioPapelEl.textContent = '';

    secaoAuth.hidden = false;
    secaoFormulario.hidden = true;
    secaoFormOrdem.hidden = true;
    thAcoesOrdens.hidden = true;
    sairModoEdicao();
    sairModoEdicaoOrdem();
  }

  // Peças e Clientes: escrita exclusiva de admin
  secaoFormPeca.hidden = !ehAdmin;
  thAcoesPecas.hidden = !ehAdmin;
  secaoFormCliente.hidden = !ehAdmin;
  thAcoesClientes.hidden = !ehAdmin;

  if (!ehAdmin) {
    sairModoEdicaoPeca();
    sairModoEdicaoCliente();
  }
}

async function verificarSessao() {
  try {
    const resposta = await requisitar('/auth/me');
    usuarioAtual = resposta.ok ? await resposta.json() : null;
  } catch {
    usuarioAtual = null;
  }
  atualizarInterfacePorPapel();
}

// ==================== CLIENTES ====================

async function carregarClientes() {
  try {
    const resposta = await requisitar('/clientes');
    const clientes = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(clientes.erro || 'Não foi possível carregar os clientes.');
      return;
    }

    const clienteSelForm = selectCliente.value;
    const clienteSelFiltro = filtroCliente.value;

    selectCliente.innerHTML = '<option value="">Selecione um cliente</option>';
    filtroCliente.innerHTML = '<option value="">Todos os clientes</option>';

    clientes.forEach((cliente) => {
      const optCad = document.createElement('option');
      optCad.value = cliente.id;
      optCad.textContent = `${cliente.nome} (${cliente.telefone})`;
      selectCliente.appendChild(optCad);

      const optFil = document.createElement('option');
      optFil.value = cliente.id;
      optFil.textContent = cliente.nome;
      filtroCliente.appendChild(optFil);
    });

    if (clienteSelForm) selectCliente.value = clienteSelForm;
    if (clienteSelFiltro) filtroCliente.value = clienteSelFiltro;

    renderizarTabelaClientes(clientes);
  } catch {
    mostrarErro('Não foi possível conectar à API para carregar os clientes. Verifique se o servidor está rodando e se a página foi aberta por http://localhost:5500.');
  }
}

function renderizarTabelaClientes(clientes) {
  const ehAdmin = usuarioAtual?.papel === 'admin';
  const colunas = ehAdmin ? 5 : 4;
  listaClientes.innerHTML = '';

  if (clientes.length === 0) {
    listaClientes.innerHTML = `<tr><td colspan="${colunas}">Nenhum cliente cadastrado.</td></tr>`;
    return;
  }

  clientes.forEach((cliente) => {
    const linha = document.createElement('tr');
    const acoes = ehAdmin
      ? `<td class="acoes">
           <button type="button" class="btn-editar" data-cliente-id="${cliente.id}">Editar</button>
           <button type="button" class="btn-excluir" data-cliente-id="${cliente.id}">Excluir</button>
         </td>`
      : '';

    linha.innerHTML = `
      <td>${escapar(cliente.id)}</td>
      <td>${escapar(cliente.nome)}</td>
      <td>${escapar(cliente.telefone)}</td>
      <td>${escapar(cliente.email || '—')}</td>
      ${acoes}
    `;
    listaClientes.appendChild(linha);
  });
}

function entrarModoEdicaoCliente(cliente) {
  limparMensagens();
  inputClienteEditId.value = cliente.id;
  document.getElementById('cliente-nome').value = cliente.nome;
  document.getElementById('cliente-telefone').value = cliente.telefone;
  document.getElementById('cliente-email').value = cliente.email || '';
  tituloFormCliente.textContent = `Editar Cliente #${cliente.id}`;
  btnSalvarCliente.textContent = 'Salvar Alterações';
  btnCancelarCliente.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sairModoEdicaoCliente() {
  formCliente.reset();
  inputClienteEditId.value = '';
  tituloFormCliente.textContent = 'Cadastrar Novo Cliente (Admin)';
  btnSalvarCliente.textContent = 'Cadastrar Cliente';
  btnCancelarCliente.hidden = true;
}

btnCancelarCliente.addEventListener('click', () => {
  limparMensagens();
  sairModoEdicaoCliente();
});

formCliente.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const idEdicao = inputClienteEditId.value;
  const payload = {
    nome: document.getElementById('cliente-nome').value,
    telefone: document.getElementById('cliente-telefone').value,
    email: document.getElementById('cliente-email').value
  };

  const caminho = idEdicao ? `/clientes/${idEdicao}` : '/clientes';
  const metodo = idEdicao ? 'PUT' : 'POST';

  try {
    const resposta = await requisitar(caminho, { method: metodo, body: JSON.stringify(payload) });
    const dados = await lerJsonSeguro(resposta);
    if (!resposta.ok) {
      await tratarErroResposta(resposta, dados, 'Erro ao salvar cliente.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Cliente atualizado com sucesso!' : 'Cliente cadastrado com sucesso!');
    sairModoEdicaoCliente();
    await carregarClientes();
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

listaClientes.addEventListener('click', async (evento) => {
  const botao = evento.target;
  const id = botao.dataset.clienteId;
  if (!id) return;

  if (botao.classList.contains('btn-editar')) {
    try {
      const resposta = await requisitar(`/clientes/${id}`);
      const dados = await lerJsonSeguro(resposta);
      if (!resposta.ok) {
        mostrarErro(dados.erro || 'Erro ao carregar cliente.');
        return;
      }
      entrarModoEdicaoCliente(dados);
    } catch {
      mostrarErro('Não foi possível buscar o cliente.');
    }
  }

  if (botao.classList.contains('btn-excluir')) {
    if (!confirm(`Deseja realmente excluir o cliente #${id}?`)) return;
    try {
      const resposta = await requisitar(`/clientes/${id}`, { method: 'DELETE' });
      if (!resposta.ok) {
        const dados = await lerJsonSeguro(resposta);
        await tratarErroResposta(resposta, dados, 'Erro ao excluir cliente.');
        return;
      }
      mostrarSucesso('Cliente excluído com sucesso!');
      if (inputClienteEditId.value === id) sairModoEdicaoCliente();
      await carregarClientes();
    } catch {
      mostrarErro('Falha de comunicação com o servidor.');
    }
  }
});

// ==================== VEÍCULOS ====================

async function carregarVeiculos() {
  try {
    const params = new URLSearchParams();
    if (filtroCor.value) params.append('cor', filtroCor.value);
    if (filtroCliente.value) params.append('cliente', filtroCliente.value);
    if (filtroPlacaVeiculo.value.trim()) params.append('placa', filtroPlacaVeiculo.value.trim());

    const query = params.toString() ? `?${params.toString()}` : '';
    const resposta = await requisitar(`/veiculos${query}`);
    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(dados.erro || 'Erro ao carregar os veículos.');
      return;
    }

    listaVeiculos.innerHTML = '';

    if (dados.length === 0) {
      listaVeiculos.innerHTML = '<tr><td colspan="9">Nenhum veículo encontrado.</td></tr>';
      return;
    }

    dados.forEach((veiculo) => {
      const linha = document.createElement('tr');
      const botaoOrdens = `<button type="button" class="btn-ordens" data-id="${veiculo.id}" data-placa="${escapar(veiculo.placa)}">Ordens</button>`;
      const botaoEditar = usuarioAtual
        ? `<button type="button" class="btn-editar" data-id="${veiculo.id}">Editar</button>`
        : '';
      const botaoExcluir =
        usuarioAtual?.papel === 'admin'
          ? `<button type="button" class="btn-excluir" data-id="${veiculo.id}">Excluir</button>`
          : '';

      linha.innerHTML = `
        <td>${escapar(veiculo.id)}</td>
        <td>${escapar(veiculo.placa)}</td>
        <td>${escapar(veiculo.modelo)}</td>
        <td>${escapar(veiculo.ano)}</td>
        <td>${escapar(veiculo.km)} km</td>
        <td>${escapar(veiculo.cor)}</td>
        <td>${veiculo.revisaoEmDia ? 'Em dia' : 'Pendente'}</td>
        <td>${escapar(veiculo.nomeCliente)}</td>
        <td class="acoes">${botaoOrdens}${botaoEditar}${botaoExcluir}</td>
      `;
      listaVeiculos.appendChild(linha);
    });
  } catch {
    mostrarErro('Não foi possível conectar à API. Verifique se o servidor está rodando na porta 3000 e se o front-end está aberto em http://localhost:5500.');
  }
}

async function preencherSelectVeiculosParaOrdens() {
  try {
    const resposta = await requisitar('/veiculos');
    if (!resposta.ok) return;
    const veiculos = await lerJsonSeguro(resposta);
    const atual = selectOrdemVeiculo.value;

    selectOrdemVeiculo.innerHTML = '<option value="">Selecione um veículo</option>';
    veiculos.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = `${v.placa} — ${v.modelo} (${v.nomeCliente})`;
      selectOrdemVeiculo.appendChild(opt);
    });

    if (atual) selectOrdemVeiculo.value = atual;
  } catch {
    // silencioso; erros de conexão já são reportados em carregarVeiculos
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

btnCancelar.addEventListener('click', () => {
  limparMensagens();
  sairModoEdicao();
});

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
    const resposta = await requisitar(caminho, { method: metodo, body: JSON.stringify(payload) });
    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      await tratarErroResposta(resposta, dados, 'Erro ao salvar veículo.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Veículo atualizado com sucesso!' : 'Veículo cadastrado com sucesso!');
    sairModoEdicao();
    await Promise.all([carregarVeiculos(), preencherSelectVeiculosParaOrdens()]);
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

listaVeiculos.addEventListener('click', async (evento) => {
  const botao = evento.target;
  const id = botao.dataset.id;
  if (!id) return;

  if (botao.classList.contains('btn-ordens')) {
    veiculoFiltroOrdem = { id, placa: botao.dataset.placa };
    ativarAba('ordens');
    await carregarOrdens();
    return;
  }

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
        await tratarErroResposta(resposta, dados, 'Erro ao excluir veículo.');
        return;
      }
      mostrarSucesso('Veículo excluído com sucesso!');
      if (inputId.value === id) sairModoEdicao();
      await Promise.all([carregarVeiculos(), preencherSelectVeiculosParaOrdens()]);
    } catch {
      mostrarErro('Não foi possível conectar ao servidor para excluir.');
    }
  }
});

filtroCor.addEventListener('change', carregarVeiculos);
filtroCliente.addEventListener('change', carregarVeiculos);
filtroPlacaVeiculo.addEventListener('input', carregarVeiculos);

// ==================== PEÇAS & ESTOQUE ====================

async function carregarPecas() {
  try {
    const params = new URLSearchParams();
    if (filtroPecaBusca.value.trim()) params.append('busca', filtroPecaBusca.value.trim());
    if (filtroPecaEstoque.checked) params.append('emEstoque', 'true');

    const query = params.toString() ? `?${params.toString()}` : '';
    const resposta = await requisitar(`/pecas${query}`);
    const pecas = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(pecas.erro || 'Erro ao carregar peças.');
      return;
    }

    renderizarTabelaPecas(pecas);
    await preencherSelectPecasParaOrdens();
  } catch {
    mostrarErro('Falha ao conectar à API para listar peças.');
  }
}

async function preencherSelectPecasParaOrdens() {
  try {
    const resposta = await requisitar('/pecas');
    if (!resposta.ok) return;
    const pecas = await lerJsonSeguro(resposta);
    const atual = selectOrdemPecaPeca.value;

    selectOrdemPecaPeca.innerHTML = '<option value="">Selecione uma peça</option>';
    pecas.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.nome} — ${formatarMoeda(p.preco)} (estoque: ${p.estoque})`;
      selectOrdemPecaPeca.appendChild(opt);
    });

    if (atual) selectOrdemPecaPeca.value = atual;
  } catch {
    // silencioso
  }
}

function renderizarTabelaPecas(pecas) {
  const ehAdmin = usuarioAtual?.papel === 'admin';
  const colunas = ehAdmin ? 5 : 4;
  listaPecas.innerHTML = '';

  if (pecas.length === 0) {
    listaPecas.innerHTML = `<tr><td colspan="${colunas}">Nenhuma peça encontrada.</td></tr>`;
    return;
  }

  pecas.forEach((peca) => {
    const linha = document.createElement('tr');
    const classeEstoque = peca.estoque <= 3 ? 'estoque-baixo' : '';
    const acoes = ehAdmin
      ? `<td class="acoes">
           <button type="button" class="btn-editar" data-peca-id="${peca.id}">Editar</button>
           <button type="button" class="btn-excluir" data-peca-id="${peca.id}">Excluir</button>
         </td>`
      : '';

    linha.innerHTML = `
      <td>${escapar(peca.id)}</td>
      <td>${escapar(peca.nome)}</td>
      <td>${formatarMoeda(peca.preco)}</td>
      <td class="${classeEstoque}">${escapar(peca.estoque)} un.</td>
      ${acoes}
    `;
    listaPecas.appendChild(linha);
  });
}

function entrarModoEdicaoPeca(peca) {
  limparMensagens();
  inputPecaId.value = peca.id;
  document.getElementById('peca-nome').value = peca.nome;
  document.getElementById('peca-preco').value = peca.preco;
  document.getElementById('peca-estoque').value = peca.estoque;
  tituloFormPeca.textContent = `Editar Peça #${peca.id}`;
  btnSalvarPeca.textContent = 'Salvar Alterações';
  btnCancelarPeca.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sairModoEdicaoPeca() {
  formPeca.reset();
  inputPecaId.value = '';
  tituloFormPeca.textContent = 'Cadastrar Nova Peça (Admin)';
  btnSalvarPeca.textContent = 'Cadastrar Peça';
  btnCancelarPeca.hidden = true;
}

btnCancelarPeca.addEventListener('click', () => {
  limparMensagens();
  sairModoEdicaoPeca();
});

formPeca.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const idEdicao = inputPecaId.value;
  const payload = {
    nome: document.getElementById('peca-nome').value,
    preco: Number(document.getElementById('peca-preco').value),
    estoque: Number(document.getElementById('peca-estoque').value)
  };

  const caminho = idEdicao ? `/pecas/${idEdicao}` : '/pecas';
  const metodo = idEdicao ? 'PUT' : 'POST';

  try {
    const resposta = await requisitar(caminho, { method: metodo, body: JSON.stringify(payload) });
    const dados = await lerJsonSeguro(resposta);
    if (!resposta.ok) {
      await tratarErroResposta(resposta, dados, 'Erro ao salvar peça.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Peça atualizada com sucesso!' : 'Peça cadastrada com sucesso!');
    sairModoEdicaoPeca();
    await carregarPecas();
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

listaPecas.addEventListener('click', async (evento) => {
  const botao = evento.target;
  const id = botao.dataset.pecaId;
  if (!id) return;

  if (botao.classList.contains('btn-editar')) {
    try {
      const resposta = await requisitar(`/pecas/${id}`);
      const dados = await lerJsonSeguro(resposta);
      if (!resposta.ok) {
        mostrarErro(dados.erro || 'Erro ao carregar peça.');
        return;
      }
      entrarModoEdicaoPeca(dados);
    } catch {
      mostrarErro('Não foi possível buscar a peça.');
    }
  }

  if (botao.classList.contains('btn-excluir')) {
    if (!confirm(`Deseja realmente excluir a peça #${id}?`)) return;
    try {
      const resposta = await requisitar(`/pecas/${id}`, { method: 'DELETE' });
      if (!resposta.ok) {
        const dados = await lerJsonSeguro(resposta);
        await tratarErroResposta(resposta, dados, 'Erro ao excluir peça.');
        return;
      }
      mostrarSucesso('Peça excluída com sucesso!');
      if (inputPecaId.value === id) sairModoEdicaoPeca();
      await carregarPecas();
    } catch {
      mostrarErro('Falha de comunicação com o servidor.');
    }
  }
});

filtroPecaBusca.addEventListener('input', carregarPecas);
filtroPecaEstoque.addEventListener('change', carregarPecas);

// ==================== ORDENS DE SERVIÇO ====================

async function carregarOrdens() {
  try {
    let caminho = '/ordens';
    if (veiculoFiltroOrdem) {
      bannerFiltroVeiculo.hidden = false;
      textoFiltroVeiculo.textContent = `Histórico do veículo ${veiculoFiltroOrdem.placa} (#${veiculoFiltroOrdem.id})`;
      caminho = `/veiculos/${veiculoFiltroOrdem.id}/ordens`;
    } else {
      bannerFiltroVeiculo.hidden = true;
      const params = new URLSearchParams();
      if (filtroOrdemStatus.value) params.append('status', filtroOrdemStatus.value);
      if (filtroOrdemPlaca.value.trim()) params.append('placa', filtroOrdemPlaca.value.trim());
      if (params.toString()) caminho += `?${params.toString()}`;
    }

    const resposta = await requisitar(caminho);
    const ordens = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      mostrarErro(ordens.erro || 'Erro ao carregar ordens de serviço.');
      return;
    }

    renderizarTabelaOrdens(ordens);
    await preencherSelectOrdensParaPecas();
  } catch {
    mostrarErro('Falha ao conectar à API para carregar ordens de serviço.');
  }
}

async function preencherSelectOrdensParaPecas() {
  try {
    const resposta = await requisitar('/ordens');
    if (!resposta.ok) return;
    const ordens = await lerJsonSeguro(resposta);
    const atual = selectOrdemPecaOrdem.value;

    selectOrdemPecaOrdem.innerHTML = '<option value="">Selecione uma ordem</option>';
    ordens.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = `#${o.id} — ${o.placa} (${LABELS_STATUS[o.status] || o.status})`;
      selectOrdemPecaOrdem.appendChild(opt);
    });

    if (atual) selectOrdemPecaOrdem.value = atual;
  } catch {
    // silencioso
  }
}

function renderizarTabelaOrdens(ordens) {
  const colunas = usuarioAtual ? 9 : 8;
  listaOrdens.innerHTML = '';

  if (ordens.length === 0) {
    listaOrdens.innerHTML = `<tr><td colspan="${colunas}">Nenhuma ordem de serviço encontrada.</td></tr>`;
    return;
  }

  ordens.forEach((ordem) => {
    const linha = document.createElement('tr');
    const htmlPecas =
      ordem.pecasUsadas.length > 0
        ? `<ul class="lista-pecas-ordem">${ordem.pecasUsadas
            .map(
              (p) =>
                `<li>${escapar(p.quantidade)}x ${escapar(p.nomePeca)} (${formatarMoeda(p.precoUnitario)})</li>`
            )
            .join('')}</ul>`
        : '<span class="sem-pecas">Nenhuma peça</span>';

    let colunaAcoes = '';
    if (usuarioAtual) {
      const btnEditar = `<button type="button" class="btn-editar" data-ordem-id="${ordem.id}">Editar</button>`;
      const btnExcluir =
        usuarioAtual.papel === 'admin'
          ? `<button type="button" class="btn-excluir" data-ordem-id="${ordem.id}">Excluir</button>`
          : '';
      colunaAcoes = `<td class="acoes">${btnEditar}${btnExcluir}</td>`;
    }

    linha.innerHTML = `
      <td>#${escapar(ordem.id)}</td>
      <td><strong>${escapar(ordem.placa)}</strong><br><small>${escapar(ordem.modeloVeiculo)}</small></td>
      <td>${escapar(ordem.nomeCliente)}</td>
      <td>${escapar(ordem.descricao)}</td>
      <td><span class="badge-status status-${escapar(ordem.status)}">${escapar(LABELS_STATUS[ordem.status] || ordem.status)}</span></td>
      <td>${htmlPecas}</td>
      <td>${formatarMoeda(ordem.maoDeObra)}</td>
      <td class="valor-total">${formatarMoeda(ordem.total)}</td>
      ${colunaAcoes}
    `;
    listaOrdens.appendChild(linha);
  });
}

function entrarModoEdicaoOrdem(ordem) {
  limparMensagens();
  inputOrdemId.value = ordem.id;
  selectOrdemVeiculo.value = ordem.veiculo_id;
  selectOrdemVeiculo.disabled = true;
  document.getElementById('ordem-mao-de-obra').value = ordem.maoDeObra;
  document.getElementById('ordem-status').value = ordem.status;
  document.getElementById('ordem-descricao').value = ordem.descricao;
  tituloFormOrdem.textContent = `Editar Ordem #${ordem.id} (${ordem.placa})`;
  btnSalvarOrdem.textContent = 'Salvar Alterações';
  btnCancelarOrdem.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sairModoEdicaoOrdem() {
  formOrdem.reset();
  inputOrdemId.value = '';
  selectOrdemVeiculo.disabled = false;
  document.getElementById('ordem-mao-de-obra').value = '0';
  tituloFormOrdem.textContent = 'Abrir Nova Ordem de Serviço';
  btnSalvarOrdem.textContent = 'Abrir Ordem';
  btnCancelarOrdem.hidden = true;
}

btnCancelarOrdem.addEventListener('click', () => {
  limparMensagens();
  sairModoEdicaoOrdem();
});

btnLimparFiltroVeiculo.addEventListener('click', () => {
  veiculoFiltroOrdem = null;
  carregarOrdens();
});

formOrdem.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const idEdicao = inputOrdemId.value;
  const payload = {
    veiculo_id: Number(selectOrdemVeiculo.value),
    descricao: document.getElementById('ordem-descricao').value,
    maoDeObra: Number(document.getElementById('ordem-mao-de-obra').value),
    status: document.getElementById('ordem-status').value
  };

  const caminho = idEdicao ? `/ordens/${idEdicao}` : '/ordens';
  const metodo = idEdicao ? 'PUT' : 'POST';

  try {
    const resposta = await requisitar(caminho, { method: metodo, body: JSON.stringify(payload) });
    const dados = await lerJsonSeguro(resposta);
    if (!resposta.ok) {
      await tratarErroResposta(resposta, dados, 'Erro ao salvar ordem de serviço.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Ordem atualizada com sucesso!' : 'Ordem de serviço aberta com sucesso!');
    sairModoEdicaoOrdem();
    await carregarOrdens();
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

formOrdemPeca.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagens();

  const ordemId = selectOrdemPecaOrdem.value;
  if (!ordemId) {
    mostrarErro('Selecione uma ordem de serviço para lançar a peça.');
    return;
  }

  const payload = {
    peca_id: Number(selectOrdemPecaPeca.value),
    quantidade: Number(document.getElementById('ordem-peca-qtd').value)
  };

  try {
    const resposta = await requisitar(`/ordens/${ordemId}/pecas`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    const dados = await lerJsonSeguro(resposta);

    if (!resposta.ok) {
      await tratarErroResposta(resposta, dados, 'Erro ao adicionar peça à ordem.');
      return;
    }

    mostrarSucesso(`Peça lançada na ordem #${ordemId}! Novo total: ${formatarMoeda(dados.total)}.`);
    document.getElementById('ordem-peca-qtd').value = '1';
    await Promise.all([carregarOrdens(), carregarPecas()]);
  } catch {
    mostrarErro('Falha de comunicação com o servidor.');
  }
});

listaOrdens.addEventListener('click', async (evento) => {
  const botao = evento.target;
  const id = botao.dataset.ordemId;
  if (!id) return;

  if (botao.classList.contains('btn-editar')) {
    try {
      const resposta = await requisitar(`/ordens/${id}`);
      const dados = await lerJsonSeguro(resposta);
      if (!resposta.ok) {
        mostrarErro(dados.erro || 'Erro ao carregar ordem.');
        return;
      }
      entrarModoEdicaoOrdem(dados);
    } catch {
      mostrarErro('Não foi possível buscar a ordem de serviço.');
    }
  }

  if (botao.classList.contains('btn-excluir')) {
    if (!confirm(`Deseja realmente excluir a ordem #${id}?`)) return;
    try {
      const resposta = await requisitar(`/ordens/${id}`, { method: 'DELETE' });
      if (!resposta.ok) {
        const dados = await lerJsonSeguro(resposta);
        await tratarErroResposta(resposta, dados, 'Erro ao excluir ordem.');
        return;
      }
      mostrarSucesso('Ordem excluída e peças devolvidas ao estoque!');
      if (inputOrdemId.value === id) sairModoEdicaoOrdem();
      await Promise.all([carregarOrdens(), carregarPecas()]);
    } catch {
      mostrarErro('Falha de comunicação com o servidor.');
    }
  }
});

filtroOrdemStatus.addEventListener('change', () => {
  veiculoFiltroOrdem = null;
  carregarOrdens();
});

filtroOrdemPlaca.addEventListener('input', () => {
  veiculoFiltroOrdem = null;
  carregarOrdens();
});

// ==================== AUTENTICAÇÃO ====================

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
    await carregarTudo();
  } catch {
    mostrarErro('Falha de comunicação com o servidor ao tentar fazer login.');
  }
});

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
    await carregarTudo();
  } catch {
    mostrarErro('Falha de comunicação com o servidor ao tentar sair.');
  }
});

// ==================== INICIALIZAÇÃO ====================

async function carregarTudo() {
  await Promise.all([
    carregarClientes(),
    carregarVeiculos(),
    preencherSelectVeiculosParaOrdens(),
    carregarPecas(),
    carregarOrdens()
  ]);
}

async function iniciar() {
  await verificarSessao();
  await carregarTudo();
}

iniciar();
