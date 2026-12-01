const vitrine = document.getElementById('vitrine');
const contadorCarrinho = document.getElementById('contador-carrinho');
const botoesFiltro = document.querySelectorAll('.btn-filtro');
const campoBusca = document.getElementById('campo-busca');

const btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
const btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');
const painelCarrinho = document.getElementById('painel-carrinho');
const overlayCarrinho = document.getElementById('overlay-carrinho');
const itensCarrinhoEl = document.getElementById('itens-carrinho');
const valorTotalEl = document.getElementById('valor-total-carrinho');
const btnFinalizar = document.getElementById('btn-finalizar');

const modalProduto = document.getElementById('modal-produto');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const modalImg = document.getElementById('modal-img');
const modalCategoria = document.getElementById('modal-categoria');
const modalTitulo = document.getElementById('modal-titulo');
const modalDescricao = document.getElementById('modal-descricao');
const modalPreco = document.getElementById('modal-preco');
const modalBtnComprar = document.getElementById('modal-btn-comprar');

let listaProdutos = [];
let carrinho = [];
let categoriaAtual = 'Todos';
let termoBusca = '';
let produtoSelecionadoModal = null;

function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function abrirModalProduto(produto) {
  produtoSelecionadoModal = produto;
  modalImg.src = produto.imagem;
  modalImg.alt = produto.nome;
  modalCategoria.textContent = produto.categoria;
  modalTitulo.textContent = produto.nome;
  modalDescricao.textContent =
    produto.descricao || 'Produto oficial selecionado da vitrine Nerd Store. Garantia de qualidade e envio rápido.';
  modalPreco.textContent = formatarPreco(produto.preco);

  if (produto.emEstoque) {
    modalBtnComprar.disabled = false;
    modalBtnComprar.textContent = 'Adicionar ao Carrinho';
  } else {
    modalBtnComprar.disabled = true;
    modalBtnComprar.textContent = 'Indisponível';
  }

  modalProduto.classList.add('aberto');
}

function fecharModalProduto() {
  modalProduto.classList.remove('aberto');
  produtoSelecionadoModal = null;
}

function abrirCarrinho() {
  painelCarrinho.classList.add('aberto');
  overlayCarrinho.classList.add('aberto');
}

function fecharCarrinho() {
  painelCarrinho.classList.remove('aberto');
  overlayCarrinho.classList.remove('aberto');
}

function atualizarCarrinhoUI() {
  contadorCarrinho.textContent = carrinho.length;
  itensCarrinhoEl.innerHTML = '';

  if (carrinho.length === 0) {
    itensCarrinhoEl.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio.</p>';
    valorTotalEl.textContent = 'R$ 0,00';
    return;
  }

  let total = 0;

  carrinho.forEach((item, index) => {
    total += item.preco;

    const divItem = document.createElement('div');
    divItem.className = 'item-carrinho';
    divItem.innerHTML = `
      <div class="item-carrinho-info">
        <h4>${item.nome}</h4>
        <span>${formatarPreco(item.preco)}</span>
      </div>
      <button type="button" class="btn-remover" data-index="${index}">Remover</button>
    `;

    divItem.querySelector('.btn-remover').addEventListener('click', () => {
      carrinho.splice(index, 1);
      atualizarCarrinhoUI();
    });

    itensCarrinhoEl.appendChild(divItem);
  });

  valorTotalEl.textContent = formatarPreco(total);
}

async function carregarProdutos() {
  try {
    const resposta = await fetch('./produtos.json');
    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }
    listaProdutos = await resposta.json();
    renderizarProdutos(listaProdutos);
  } catch (erro) {
    vitrine.innerHTML = `
      <div class="mensagem-status">
        <p><strong>Não foi possível carregar o arquivo produtos.json.</strong></p>
        <p>Verifique se o servidor local está rodando.</p>
      </div>
    `;
  }
}

function renderizarProdutos(produtos) {
  vitrine.innerHTML = '';

  if (produtos.length === 0) {
    vitrine.innerHTML = `
      <div class="mensagem-status">
        <p>Nenhum produto encontrado para essa busca ou categoria.</p>
      </div>
    `;
    return;
  }

  produtos.forEach((produto) => {
    const card = document.createElement('article');
    card.className = 'card';

    if (!produto.emEstoque) {
      card.classList.add('esgotado');
    }

    card.innerHTML = `
      ${!produto.emEstoque ? '<span class="badge-esgotado">Esgotado</span>' : ''}
      <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
      <div class="card-corpo">
        <span class="card-categoria">${produto.categoria}</span>
        <h2 class="card-titulo">${produto.nome}</h2>
        <p class="card-preco">${formatarPreco(produto.preco)}</p>
        <button type="button" class="btn-comprar" ${!produto.emEstoque ? 'disabled' : ''}>
          ${produto.emEstoque ? 'Adicionar ao Carrinho' : 'Indisponível'}
        </button>
      </div>
    `;

    card.querySelector('img').addEventListener('click', () => abrirModalProduto(produto));
    card.querySelector('.card-titulo').addEventListener('click', () => abrirModalProduto(produto));

    const btnComprar = card.querySelector('.btn-comprar');
    if (produto.emEstoque) {
      btnComprar.addEventListener('click', () => {
        carrinho.push(produto);
        atualizarCarrinhoUI();
      });
    }

    vitrine.appendChild(card);
  });
}

function aplicarFiltros() {
  const filtrados = listaProdutos.filter((produto) => {
    const correspondeCategoria =
      categoriaAtual === 'Todos' || produto.categoria === categoriaAtual;

    const correspondeBusca = produto.nome
      .toLowerCase()
      .includes(termoBusca.toLowerCase());

    return correspondeCategoria && correspondeBusca;
  });

  renderizarProdutos(filtrados);
}

botoesFiltro.forEach((botao) => {
  botao.addEventListener('click', () => {
    botoesFiltro.forEach((btn) => btn.classList.remove('ativo'));
    botao.classList.add('ativo');

    categoriaAtual = botao.dataset.categoria;
    aplicarFiltros();
  });
});

campoBusca.addEventListener('input', (evento) => {
  termoBusca = evento.target.value;
  aplicarFiltros();
});

modalBtnComprar.addEventListener('click', () => {
  if (produtoSelecionadoModal && produtoSelecionadoModal.emEstoque) {
    carrinho.push(produtoSelecionadoModal);
    atualizarCarrinhoUI();
    fecharModalProduto();
  }
});

btnFecharModal.addEventListener('click', fecharModalProduto);
modalProduto.addEventListener('click', (evento) => {
  if (evento.target === modalProduto) {
    fecharModalProduto();
  }
});

btnAbrirCarrinho.addEventListener('click', abrirCarrinho);
btnFecharCarrinho.addEventListener('click', fecharCarrinho);
overlayCarrinho.addEventListener('click', fecharCarrinho);

btnFinalizar.addEventListener('click', () => {
  if (carrinho.length === 0) {
    alert('Seu carrinho está vazio!');
    return;
  }
  alert(`Compra realizada com sucesso! Total: ${valorTotalEl.textContent}`);
  carrinho = [];
  atualizarCarrinhoUI();
  fecharCarrinho();
});

atualizarCarrinhoUI();
carregarProdutos();