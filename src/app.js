import {
  STORAGE_KEY,
  createOrderRepository,
  loadDraftCart,
  loadOperator,
  saveDraftCart,
  saveOperator,
} from './database/OrderRepository.js';
import { adjustCart, createOrderService } from './services/OrderService.js';
import {
  validateAddress,
  validateCustomerName,
  validateLogin,
  validatePhone,
  validateProduct,
} from './utils/validation.js';
import { clearNode, el, icon } from './ui/dom.js';
import {
  renderAuthView,
  renderBalcaoView,
  renderCardapioView,
  renderCozinhaView,
  renderExpedicaoView,
  renderHeader,
  renderHistoricoView,
  renderMobileNav,
  renderModal,
} from './ui/views.js';

const VALID_ROUTES = new Set(['login', 'balcao', 'cozinha', 'expedicao', 'cardapio', 'historico']);

const repository = createOrderRepository();
const service = createOrderService(repository);

const appRoot = document.getElementById('app');
const toastRoot = document.getElementById('toast-root');
const modalRoot = document.getElementById('modal-root');

const state = {
  route: 'balcao',
  busy: false,
  products: [],
  orders: [],
  operator: loadOperator(),
  cart: loadDraftCart(),
  draft: {
    customerName: '',
    address: '',
    phone: '',
    notes: '',
  },
  draftErrors: {},
  balcaoFilter: {
    query: '',
    category: 'Todas',
    onlyAvailable: false,
  },
  kitchenFilter: 'ALL',
  expedicaoQuery: '',
  historyFilter: {
    query: '',
    status: 'ALL',
  },
  editingProductId: null,
  productForm: {
    name: '',
    category: 'Clássicas',
    price: '',
    description: '',
    stock: true,
  },
  productErrors: {},
  auth: {
    identifier: '',
    password: '',
    showPassword: false,
    errors: {},
  },
  modal: null,
};

function showToast(message, isError = false) {
  const toast = el(
    'div',
    { className: `toast ${isError ? 'is-error' : ''}`, role: 'status' },
    el('span', null, message),
    el(
      'button',
      {
        type: 'button',
        className: 'toast-close',
        'aria-label': 'Fechar aviso',
        onClick: () => toast.remove(),
      },
      icon('x', 16)
    )
  );
  toastRoot.appendChild(toast);
  setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, 4200);
}

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_ROUTES.has(raw) ? raw : 'balcao';
}

function pruneUnavailableCartItems() {
  const next = {};
  let changed = false;
  for (const [productId, qty] of Object.entries(state.cart)) {
    const prod = state.products.find(p => p.id === productId);
    if (prod && prod.stock && Number.isSafeInteger(qty) && qty >= 1 && qty <= 20) {
      next[productId] = qty;
    } else {
      changed = true;
    }
  }
  if (changed) {
    state.cart = next;
    saveDraftCart(state.cart);
  }
}

function applyLoadedState(data) {
  state.products = data.products;
  state.orders = data.orders;
  pruneUnavailableCartItems();
}

function captureFocus() {
  const active = document.activeElement;
  if (!active || !active.id) return null;
  const snapshot = { id: active.id };
  if (typeof active.selectionStart === 'number' && typeof active.selectionEnd === 'number') {
    snapshot.start = active.selectionStart;
    snapshot.end = active.selectionEnd;
  }
  return snapshot;
}

function restoreFocus(snapshot) {
  if (!snapshot) return;
  const target = document.getElementById(snapshot.id);
  if (!target) return;
  target.focus({ preventScroll: true });
  if (typeof snapshot.start === 'number' && typeof target.setSelectionRange === 'function') {
    try {
      target.setSelectionRange(snapshot.start, snapshot.end);
    } catch {
      // Ignore input types that do not support selectionRange (e.g. search/select)
    }
  }
}

function render() {
  const focusSnapshot = captureFocus();

  clearNode(appRoot);
  if (state.route === 'login') {
    appRoot.appendChild(renderAuthView(state, actions));
  } else {
    appRoot.appendChild(renderHeader(state, actions));
    if (state.route === 'balcao') appRoot.appendChild(renderBalcaoView(state, actions));
    else if (state.route === 'cozinha') appRoot.appendChild(renderCozinhaView(state, actions));
    else if (state.route === 'expedicao') appRoot.appendChild(renderExpedicaoView(state, actions));
    else if (state.route === 'cardapio') appRoot.appendChild(renderCardapioView(state, actions));
    else if (state.route === 'historico') appRoot.appendChild(renderHistoricoView(state, actions));
    appRoot.appendChild(renderMobileNav(state, actions));
  }

  clearNode(modalRoot);
  const modalEl = renderModal(state.modal, actions);
  if (modalEl) modalRoot.appendChild(modalEl);

  restoreFocus(focusSnapshot);
}

const actions = {
  navigate(route) {
    if (!VALID_ROUTES.has(route)) return;
    state.route = route;
    if (window.location.hash !== `#${route}`) {
      window.location.hash = `#${route}`;
    }
    render();
  },

  setBalcaoFilter(patch) {
    state.balcaoFilter = { ...state.balcaoFilter, ...patch };
    render();
  },

  setKitchenFilter(filter) {
    state.kitchenFilter = filter;
    render();
  },

  setExpedicaoQuery(query) {
    state.expedicaoQuery = query;
    render();
  },

  setHistoryFilter(patch) {
    state.historyFilter = { ...state.historyFilter, ...patch };
    render();
  },

  adjustCart(product, delta) {
    if (!product || state.busy) return;
    state.cart = adjustCart(state.cart, product, delta);
    saveDraftCart(state.cart);
    if (state.draftErrors.cart) {
      state.draftErrors = { ...state.draftErrors, cart: null };
    }
    render();
  },

  clearCart() {
    state.cart = {};
    saveDraftCart(state.cart);
    render();
  },

  updateDraft(field, value) {
    state.draft = { ...state.draft, [field]: value };
    if (state.draftErrors[field]) {
      state.draftErrors = { ...state.draftErrors, [field]: null };
    }
    render();
  },

  async submitOrder() {
    if (state.busy) return;

    const errors = {};
    if (!Object.keys(state.cart).length) {
      errors.cart = 'Adicione pelo menos um item do cardápio antes de enviar.';
    }
    const nameCheck = validateCustomerName(state.draft.customerName);
    if (!nameCheck.valid) errors.customerName = nameCheck.error;

    const addressCheck = validateAddress(state.draft.address);
    if (!addressCheck.valid) errors.address = addressCheck.error;

    const phoneCheck = validatePhone(state.draft.phone);
    if (!phoneCheck.valid) errors.phone = phoneCheck.error;

    if (Object.keys(errors).length > 0) {
      state.draftErrors = errors;
      render();
      showToast('Revise os campos destacados na comanda.', true);
      return;
    }

    state.busy = true;
    render();
    try {
      const nextState = await service.create({
        cart: state.cart,
        customerName: state.draft.customerName,
        address: state.draft.address,
        phone: state.draft.phone,
        notes: state.draft.notes,
      });
      applyLoadedState(nextState);
      state.cart = {};
      saveDraftCart({});
      state.draft = { customerName: '', address: '', phone: '', notes: '' };
      state.draftErrors = {};
      const created = nextState.orders[nextState.orders.length - 1];
      showToast(`Pedido ${created.id} enviado para a cozinha.`);
    } catch (err) {
      showToast(err.message || 'Não foi possível registrar o pedido.', true);
    } finally {
      state.busy = false;
      render();
    }
  },

  async advanceOrder(id, target) {
    if (state.busy) return;
    state.busy = true;
    render();
    try {
      const nextState = await service.advance(id, target);
      applyLoadedState(nextState);
      const label =
        target === 'IN_PRODUCTION'
          ? `Pedido ${id} em produção.`
          : target === 'READY'
            ? `Pedido ${id} pronto para expedição.`
            : `Pedido ${id} despachado para entrega.`;
      showToast(label);
    } catch (err) {
      showToast(err.message || 'Não foi possível atualizar o pedido.', true);
    } finally {
      state.busy = false;
      render();
    }
  },

  confirmCancelOrder(id) {
    state.modal = {
      title: `Cancelar pedido ${id}?`,
      message: 'O pedido será removido da fila da cozinha e registrado como cancelado no histórico.',
      confirmLabel: 'Cancelar pedido',
      danger: true,
      onConfirm: async () => {
        state.busy = true;
        render();
        try {
          applyLoadedState(await service.cancel(id));
          showToast(`Pedido ${id} cancelado.`);
        } catch (err) {
          showToast(err.message || 'Erro ao cancelar pedido.', true);
        } finally {
          state.busy = false;
          render();
        }
      },
    };
    render();
  },

  confirmDispatchOrder(id) {
    state.modal = {
      title: `Despachar pedido ${id}?`,
      message: 'Confirme que endereço, telefone e itens foram conferidos antes de liberar para entrega.',
      confirmLabel: 'Liberar entrega',
      danger: false,
      onConfirm: () => actions.advanceOrder(id, 'DISPATCHED'),
    };
    render();
  },

  updateProductForm(field, value) {
    state.productForm = { ...state.productForm, [field]: value };
    if (state.productErrors[field]) {
      state.productErrors = { ...state.productErrors, [field]: null };
    }
    render();
  },

  startEditProduct(product) {
    state.editingProductId = product.id;
    state.productForm = {
      name: product.name,
      category: product.category,
      price: String(product.price).replace('.', ','),
      description: product.description || '',
      stock: Boolean(product.stock),
    };
    state.productErrors = {};
    render();
  },

  cancelEditProduct() {
    state.editingProductId = null;
    state.productForm = { name: '', category: 'Clássicas', price: '', description: '', stock: true };
    state.productErrors = {};
    render();
  },

  async saveProduct() {
    if (state.busy) return;
    const check = validateProduct(state.productForm, state.products, state.editingProductId);
    if (!check.valid) {
      state.productErrors = check.errors;
      render();
      showToast('Corrija os campos do produto.', true);
      return;
    }

    state.busy = true;
    render();
    try {
      const nextState = await service.saveProduct(state.productForm, state.editingProductId);
      applyLoadedState(nextState);
      showToast(state.editingProductId ? 'Item atualizado no cardápio.' : 'Novo item adicionado ao cardápio.');
      actions.cancelEditProduct();
    } catch (err) {
      showToast(err.message || 'Não foi possível salvar o produto.', true);
    } finally {
      state.busy = false;
      render();
    }
  },

  async toggleProductStock(productId) {
    if (state.busy) return;
    state.busy = true;
    render();
    try {
      applyLoadedState(await service.toggleProductStock(productId));
      showToast('Disponibilidade atualizada.');
    } catch (err) {
      showToast(err.message || 'Erro ao atualizar estoque.', true);
    } finally {
      state.busy = false;
      render();
    }
  },

  confirmDeleteProduct(product) {
    state.modal = {
      title: `Excluir "${product.name}"?`,
      message: 'O item será removido do cardápio. Pedidos já registrados mantêm o histórico.',
      confirmLabel: 'Excluir item',
      danger: true,
      onConfirm: async () => {
        state.busy = true;
        render();
        try {
          applyLoadedState(await service.deleteProduct(product.id));
          if (state.editingProductId === product.id) actions.cancelEditProduct();
          showToast(`"${product.name}" removido do cardápio.`);
        } catch (err) {
          showToast(err.message || 'Erro ao excluir item.', true);
        } finally {
          state.busy = false;
          render();
        }
      },
    };
    render();
  },

  confirmClearHistory() {
    state.modal = {
      title: 'Limpar histórico de pedidos?',
      message: 'Todos os pedidos despachados e cancelados serão removidos. Pedidos na cozinha ou expedição serão mantidos.',
      confirmLabel: 'Limpar histórico',
      danger: true,
      onConfirm: async () => {
        state.busy = true;
        render();
        try {
          applyLoadedState(await service.clearHistory());
          showToast('Histórico limpo.');
        } catch (err) {
          showToast(err.message || 'Erro ao limpar histórico.', true);
        } finally {
          state.busy = false;
          render();
        }
      },
    };
    render();
  },

  updateAuthField(field, value) {
    state.auth = {
      ...state.auth,
      [field]: value,
      errors: { ...state.auth.errors, [field]: null },
    };
    render();
  },

  toggleShowPassword() {
    state.auth = { ...state.auth, showPassword: !state.auth.showPassword };
    render();
  },

  submitLogin() {
    const check = validateLogin(state.auth.identifier, state.auth.password);
    if (!check.valid) {
      state.auth = { ...state.auth, errors: check.errors };
      render();
      return;
    }
    state.operator = check.operatorName;
    saveOperator(state.operator);
    state.auth = { identifier: '', password: '', showPassword: false, errors: {} };
    showToast(`Bem-vindo, ${state.operator}.`);
    actions.navigate('balcao');
  },

  logoutOperator() {
    state.operator = '';
    saveOperator('');
    showToast('Sessão do operador encerrada.');
    render();
  },

  closeModal() {
    state.modal = null;
    render();
  },
};

async function init() {
  state.route = parseHashRoute();
  try {
    const loaded = await service.load();
    applyLoadedState(loaded);
    if (service.consumeRecoveryFlag()) {
      showToast('Dados locais corrompidos foram restaurados com segurança.', true);
    }
  } catch {
    showToast('Erro ao carregar armazenamento local.', true);
  }

  render();

  window.addEventListener('hashchange', () => {
    const next = parseHashRoute();
    if (next !== state.route) {
      state.route = next;
      render();
    }
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.modal) {
      actions.closeModal();
    }
  });

  window.addEventListener('storage', async e => {
    if (e.key === STORAGE_KEY) {
      const loaded = await service.load();
      applyLoadedState(loaded);
      render();
    }
  });

  setInterval(() => {
    if (state.route === 'cozinha' && !state.modal) {
      render();
    }
  }, 15000);
}

init();
