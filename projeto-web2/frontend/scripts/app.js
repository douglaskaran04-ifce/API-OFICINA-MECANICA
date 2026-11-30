const API_URL = 'http://localhost:3000';

const listaVeiculos = document.getElementById('lista-veiculos');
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
  caixaSucesso.hidden = true;
  caixaErro.textContent = mensagem;
  caixaErro.hidden = false;
}

function mostrarSucesso(mensagem) {
  caixaErro.hidden = true;
  caixaSucesso.textContent = mensagem;
  caixaSucesso.hidden = false;
  setTimeout(() => {
    caixaSucesso.hidden = true;
  }, 3500);
}

function limparMensagens() {
  caixaErro.hidden = true;
  caixaSucesso.hidden = true;
}

// Preenche o select de cadastro e o select de filtro com os clientes da API
async function carregarClientes() {
  try {
    const resposta = await fetch(`${API_URL}/clientes`);
    const clientes = await resposta.json();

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
  } catch (erro) {
    mostrarErro('Não foi possível conectar à API para carregar os clientes. O servidor está rodando?');
  }
}

// Carrega a tabela aplicando os filtros selecionados
async function carregarVeiculos() {
  try {
    const params = new URLSearchParams();
    if (filtroCor.value) params.append('cor', filtroCor.value);
    if (filtroCliente.value) params.append('cliente', filtroCliente.value);

    const query = params.toString() ? `?${params.toString()}` : '';
    const resposta = await fetch(`${API_URL}/veiculos${query}`);
    const dados = await resposta.json();

    listaVeiculos.innerHTML = '';

    if (dados.length === 0) {
      listaVeiculos.innerHTML = '<tr><td colspan="9">Nenhum veículo encontrado.</td></tr>';
      return;
    }

    dados.forEach((veiculo) => {
      const linha = document.createElement('tr');
      linha.innerHTML = `
        <td>${escapar(veiculo.id)}</td>
        <td>${escapar(veiculo.placa)}</td>
        <td>${escapar(veiculo.modelo)}</td>
        <td>${escapar(veiculo.ano)}</td>
        <td>${escapar(veiculo.km)} km</td>
        <td>${escapar(veiculo.cor)}</td>
        <td>${veiculo.revisaoEmDia ? 'Em dia' : 'Pendente'}</td>
        <td>${escapar(veiculo.nomeCliente)}</td>
        <td class="acoes">
          <button type="button" class="btn-editar" data-id="${veiculo.id}">Editar</button>
          <button type="button" class="btn-excluir" data-id="${veiculo.id}">Excluir</button>
        </td>
      `;
      listaVeiculos.appendChild(linha);
    });
  } catch (erro) {
    mostrarErro('Não foi possível conectar à API. Verifique se o servidor está rodando na porta 3000.');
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

  const url = idEdicao ? `${API_URL}/veiculos/${idEdicao}` : `${API_URL}/veiculos`;
  const metodo = idEdicao ? 'PUT' : 'POST';

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarErro(dados.erro || 'Erro ao salvar veículo.');
      return;
    }

    mostrarSucesso(idEdicao ? 'Veículo atualizado com sucesso!' : 'Veículo cadastrado com sucesso!');
    sairModoEdicao();
    carregarVeiculos();
  } catch (erro) {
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
      const resposta = await fetch(`${API_URL}/veiculos/${id}`);
      const dados = await resposta.json();
      if (!resposta.ok) {
        mostrarErro(dados.erro || 'Erro ao carregar dados do veículo.');
        return;
      }
      entrarModoEdicao(dados);
    } catch (erro) {
      mostrarErro('Não foi possível buscar o veículo para edição.');
    }
  }

  if (botao.classList.contains('btn-excluir')) {
    if (!confirm(`Deseja realmente excluir o veículo #${id}?`)) return;

    try {
      const resposta = await fetch(`${API_URL}/veiculos/${id}`, { method: 'DELETE' });
      if (!resposta.ok) {
        const dados = await resposta.json();
        mostrarErro(dados.erro || 'Erro ao excluir veículo.');
        return;
      }
      mostrarSucesso('Veículo excluído com sucesso!');
      if (inputId.value === id) sairModoEdicao();
      carregarVeiculos();
    } catch (erro) {
      mostrarErro('Não foi possível conectar ao servidor para excluir.');
    }
  }
});

filtroCor.addEventListener('change', carregarVeiculos);
filtroCliente.addEventListener('change', carregarVeiculos);

// Inicialização da página
carregarClientes();
carregarVeiculos();