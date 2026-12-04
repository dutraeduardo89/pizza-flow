import { checkeredMotif, el, icon } from './dom.js';
import { formatTime, minutesSince, money } from '../utils/format.js';
import { historyOrders, kitchenQueue, orderItems, readyQueue, summarizeOrders, totalOf } from '../services/OrderService.js';

const NAV_ITEMS = [
  { id: 'balcao', label: 'Balcão', icon: 'bag' },
  { id: 'cozinha', label: 'Cozinha', icon: 'clock' },
  { id: 'expedicao', label: 'Expedição', icon: 'truck' },
  { id: 'cardapio', label: 'Cardápio', icon: 'book' },
  { id: 'historico', label: 'Histórico', icon: 'history' },
];

const STATUS_LABELS = {
  REGISTERED: { text: 'Na fila', cls: 'status-registered' },
  IN_PRODUCTION: { text: 'Em produção', cls: 'status-production' },
  READY: { text: 'Pronto', cls: 'status-ready' },
  DISPATCHED: { text: 'Despachado', cls: 'status-dispatched' },
  CANCELLED: { text: 'Cancelado', cls: 'status-cancelled' },
};

function badgeCount(tabId, summary) {
  if (tabId === 'cozinha') return summary.kitchenCount;
  if (tabId === 'expedicao') return summary.readyCount;
  return 0;
}

export function renderHeader(state, actions) {
  const summary = summarizeOrders(state.orders);

  return el(
    'header',
    { className: 'topbar' },
    el(
      'div',
      { className: 'topbar-inner' },
      el(
        'button',
        {
          type: 'button',
          className: 'brand',
          onClick: () => actions.navigate('balcao'),
          'aria-label': 'PizzaFlow — Ir para o Balcão',
        },
        el('span', { className: 'brand-mark' }, icon('pizza', 30)),
        el(
          'span',
          null,
          el('span', { className: 'brand-name' }, 'PizzaFlow'),
          el('span', { className: 'brand-sub' }, 'Forno & Comanda')
        )
      ),
      el(
        'nav',
        { className: 'nav-desktop', 'aria-label': 'Navegação principal' },
        NAV_ITEMS.map(item => {
          const count = badgeCount(item.id, summary);
          return el(
            'button',
            {
              type: 'button',
              className: `nav-tab ${state.route === item.id ? 'is-active' : ''}`,
              'aria-current': state.route === item.id ? 'page' : null,
              onClick: () => actions.navigate(item.id),
            },
            icon(item.icon, 17),
            el('span', null, item.label),
            count > 0 ? el('span', { className: 'nav-badge' }, count) : null
          );
        })
      ),
      el(
        'div',
        { className: 'topbar-actions' },
        state.operator
          ? el(
              'button',
              {
                type: 'button',
                className: 'operator-pill',
                title: 'Alterar operador ou sair',
                onClick: () => actions.navigate('login'),
              },
              icon('user', 15),
              el('span', null, state.operator)
            )
          : el(
              'button',
              {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                onClick: () => actions.navigate('login'),
              },
              icon('user', 15),
              el('span', null, 'Acesso')
            ),
        checkeredMotif(9, 2)
      )
    )
  );
}

export function renderMobileNav(state, actions) {
  const summary = summarizeOrders(state.orders);
  return el(
    'nav',
    { className: 'nav-mobile', 'aria-label': 'Navegação inferior' },
    NAV_ITEMS.map(item => {
      const count = badgeCount(item.id, summary);
      return el(
        'button',
        {
          type: 'button',
          className: `nav-mobile-tab ${state.route === item.id ? 'is-active' : ''}`,
          'aria-current': state.route === item.id ? 'page' : null,
          onClick: () => actions.navigate(item.id),
        },
        icon(item.icon, 19),
        el('span', null, item.label),
        count > 0 ? el('span', { className: 'nav-mobile-badge' }, count) : null
      );
    })
  );
}

function fieldControl({ id, label, type = 'text', value, placeholder, error, onInput, disabled, maxLength, inputMode }) {
  return el(
    'div',
    { className: 'field' },
    el('label', { className: 'field-label', for: id }, label),
    el('input', {
      id,
      type,
      className: 'input',
      value: value || '',
      placeholder: placeholder || '',
      disabled,
      maxLength,
      inputmode: inputMode || null,
      'aria-invalid': error ? 'true' : null,
      'aria-describedby': error ? `${id}-err` : null,
      onInput: e => onInput(e.target.value),
    }),
    error ? el('p', { id: `${id}-err`, className: 'field-error' }, error) : null
  );
}

export function renderAuthView(state, actions) {
  const { auth } = state;
  return el(
    'main',
    { className: 'auth-page' },
    el(
      'section',
      { className: 'auth-card', 'aria-labelledby': 'auth-heading' },
      el(
        'div',
        { className: 'auth-header' },
        el(
          'div',
          null,
          el(
            'div',
            { className: 'brand' },
            el('span', { className: 'brand-mark' }, icon('pizza', 28)),
            el('span', { className: 'brand-name' }, 'PizzaFlow')
          ),
          el('h1', { id: 'auth-heading', className: 'auth-title' }, 'Acesso ao Balcão'),
          el('p', { className: 'page-subtitle' }, 'Entre para identificar o operador nesta estação.')
        ),
        checkeredMotif(6, 2)
      ),
      el(
        'form',
        {
          className: 'comanda-form',
          noValidate: true,
          onSubmit: e => {
            e.preventDefault();
            actions.submitLogin();
          },
        },
        fieldControl({
          id: 'auth-identifier',
          label: 'E-mail ou usuário',
          type: 'text',
          value: auth.identifier,
          placeholder: 'operador@pizzaflow.com ou marco.silva',
          error: auth.errors.identifier,
          maxLength: 80,
          onInput: val => actions.updateAuthField('identifier', val),
        }),
        el(
          'div',
          { className: 'field' },
          el('label', { className: 'field-label', for: 'auth-password' }, 'Senha'),
          el(
            'div',
            { className: 'input-password-wrap' },
            el('input', {
              id: 'auth-password',
              type: auth.showPassword ? 'text' : 'password',
              className: 'input',
              value: auth.password,
              placeholder: 'Mínimo 4 caracteres',
              maxLength: 64,
              'aria-invalid': auth.errors.password ? 'true' : null,
              'aria-describedby': auth.errors.password ? 'auth-password-err' : null,
              onInput: e => actions.updateAuthField('password', e.target.value),
            }),
            el(
              'button',
              {
                type: 'button',
                className: 'input-eye-btn',
                'aria-label': auth.showPassword ? 'Ocultar senha' : 'Mostrar senha',
                'aria-pressed': String(auth.showPassword),
                onClick: actions.toggleShowPassword,
              },
              icon(auth.showPassword ? 'eye-off' : 'eye', 18)
            )
          ),
          auth.errors.password ? el('p', { id: 'auth-password-err', className: 'field-error' }, auth.errors.password) : null
        ),
        el(
          'button',
          { type: 'submit', className: 'btn btn-primary btn-block' },
          icon('arrow-right', 18),
          el('span', null, 'Entrar no PizzaFlow')
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn-secondary btn-block',
            onClick: () => actions.navigate('balcao'),
          },
          el('span', null, 'Voltar para o Balcão')
        ),
        state.operator
          ? el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-block',
                onClick: actions.logoutOperator,
              },
              icon('log-out', 16),
              el('span', null, `Encerrar sessão de ${state.operator}`)
            )
          : null
      ),
      el(
        'div',
        { className: 'auth-note' },
        icon('alert', 16),
        el(
          'span',
          null,
          'Tela demonstrativa: não há backend, validação real de credenciais ou armazenamento de senha. O acesso apenas identifica o operador na sessão atual.'
        )
      )
    )
  );
}

export function renderBalcaoView(state, actions) {
  const categories = ['Todas', ...new Set(state.products.map(p => p.category))];
  const query = state.balcaoFilter.query.trim().toLocaleLowerCase('pt-BR');
  const filtered = state.products.filter(p => {
    if (state.balcaoFilter.category !== 'Todas' && p.category !== state.balcaoFilter.category) return false;
    if (state.balcaoFilter.onlyAvailable && !p.stock) return false;
    if (query) {
      const hay = `${p.name} ${p.category} ${p.description || ''}`.toLocaleLowerCase('pt-BR');
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  let safeItems = [];
  try {
    safeItems = orderItems(state.cart, state.products);
  } catch {
    safeItems = [];
  }
  const itemCount = safeItems.reduce((sum, i) => sum + i.quantity, 0);
  const total = totalOf(safeItems);

  return el(
    'main',
    { className: 'page' },
    el(
      'div',
      { className: 'page-head' },
      el(
        'div',
        null,
        el('h1', { className: 'page-title' }, 'Balcão de pedidos'),
        el('p', { className: 'page-subtitle' }, 'Monte a comanda, confira os valores em reais e envie para o forno.')
      ),
      el(
        'div',
        { className: 'section-label' },
        `${state.products.filter(p => p.stock).length} disponíveis · ${state.products.length} no cardápio`
      )
    ),
    el(
      'div',
      { className: 'balcao-layout' },
      el(
        'section',
        { 'aria-label': 'Cardápio' },
        el(
          'div',
          { className: 'toolbar' },
          el(
            'div',
            { className: 'search-box' },
            icon('search', 16),
            el('input', {
              type: 'search',
              className: 'input',
              placeholder: 'Buscar pizza, bebida ou ingrediente...',
              value: state.balcaoFilter.query,
              'aria-label': 'Buscar no cardápio',
              onInput: e => actions.setBalcaoFilter({ query: e.target.value }),
            })
          ),
          el(
            'label',
            { className: 'toggle-check' },
            el('input', {
              type: 'checkbox',
              checked: state.balcaoFilter.onlyAvailable,
              onChange: e => actions.setBalcaoFilter({ onlyAvailable: e.target.checked }),
            }),
            el('span', null, 'Somente disponíveis')
          )
        ),
        el(
          'div',
          { className: 'pill-group', style: 'margin-bottom: 16px;', role: 'group', 'aria-label': 'Filtrar por categoria' },
          categories.map(cat =>
            el(
              'button',
              {
                type: 'button',
                className: `pill ${state.balcaoFilter.category === cat ? 'is-active' : ''}`,
                onClick: () => actions.setBalcaoFilter({ category: cat }),
              },
              cat
            )
          )
        ),
        filtered.length === 0
          ? el(
              'div',
              { className: 'empty-state' },
              icon('search', 28),
              el('strong', null, 'Nenhum item encontrado'),
              el('p', null, 'Ajuste a busca ou limpe os filtros para visualizar todo o cardápio.'),
              el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-secondary btn-sm',
                  onClick: () => actions.setBalcaoFilter({ query: '', category: 'Todas', onlyAvailable: false }),
                },
                'Limpar filtros'
              )
            )
          : el(
              'div',
              { className: 'menu-grid' },
              filtered.map(product => {
                const inCart = state.cart[product.id] || 0;
                return el(
                  'button',
                  {
                    type: 'button',
                    className: 'product-card',
                    disabled: !product.stock || state.busy,
                    'aria-label': product.stock
                      ? `Adicionar ${product.name} (${money(product.price)}) à comanda`
                      : `${product.name}, sem estoque`,
                    onClick: () => actions.adjustCart(product, 1),
                  },
                  el(
                    'div',
                    { className: 'product-media', style: `background: ${product.tint || '#ECE3D6'};` },
                    product.image
                      ? el('img', { src: product.image, alt: product.name, loading: 'lazy' })
                      : el('div', { className: 'product-plate' }, icon(product.category === 'Bebidas' ? 'bag' : 'pizza', 28)),
                    !product.stock ? el('span', { className: 'product-stock-overlay' }, 'SEM ESTOQUE') : null,
                    inCart > 0 ? el('span', { className: 'product-qty-badge tabular' }, `${inCart}×`) : null
                  ),
                  el(
                    'div',
                    { className: 'product-body' },
                    el('span', { className: 'section-label' }, product.category),
                    el('h2', { className: 'product-title' }, product.name),
                    product.description ? el('p', { className: 'product-desc' }, product.description) : null,
                    el(
                      'div',
                      { className: 'product-foot' },
                      el('span', { className: 'product-price tabular' }, money(product.price)),
                      el('span', { className: 'product-add-pill', 'aria-hidden': 'true' }, icon('plus', 15))
                    )
                  )
                );
              })
            )
      ),
      el(
        'aside',
        { className: 'panel panel-comanda comanda-sticky', 'aria-label': 'Comanda atual' },
        el(
          'div',
          { className: 'comanda-head' },
          el('div', { className: 'comanda-title-wrap' }, icon('bag', 18), el('h2', { className: 'section-heading' }, 'Comanda')),
          el('span', { className: 'section-label tabular' }, `${itemCount} ${itemCount === 1 ? 'item' : 'itens'}`)
        ),
        itemCount === 0
          ? el(
              'div',
              { className: 'comanda-empty' },
              el('strong', null, 'Comanda vazia'),
              el('span', null, 'Selecione os itens do cardápio para montar o pedido.')
            )
          : el(
              'div',
              { className: 'comanda-items' },
              safeItems.map(item => {
                const product = state.products.find(p => p.id === item.productId);
                return el(
                  'div',
                  { className: 'comanda-item' },
                  el(
                    'div',
                    { className: 'comanda-item-top' },
                    el('strong', null, item.name),
                    el('strong', { className: 'tabular' }, money(item.price * item.quantity))
                  ),
                  el(
                    'div',
                    { className: 'comanda-controls' },
                    el(
                      'div',
                      { className: 'qty-stepper' },
                      el(
                        'button',
                        {
                          type: 'button',
                          className: 'step-btn',
                          disabled: state.busy,
                          'aria-label': `Remover uma unidade de ${item.name}`,
                          onClick: () => actions.adjustCart(product, -1),
                        },
                        icon('minus', 15)
                      ),
                      el('span', { className: 'qty-val tabular' }, item.quantity),
                      el(
                        'button',
                        {
                          type: 'button',
                          className: 'step-btn',
                          disabled: state.busy || item.quantity >= 20,
                          'aria-label': `Adicionar mais uma unidade de ${item.name}`,
                          onClick: () => actions.adjustCart(product, 1),
                        },
                        icon('plus', 15)
                      )
                    ),
                    el(
                      'button',
                      {
                        type: 'button',
                        className: 'btn btn-ghost btn-sm',
                        disabled: state.busy,
                        'aria-label': `Excluir ${item.name} da comanda`,
                        onClick: () => actions.adjustCart(product, -item.quantity),
                      },
                      icon('trash', 15)
                    )
                  )
                );
              }),
              el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-ghost btn-sm',
                  disabled: state.busy,
                  onClick: actions.clearCart,
                },
                icon('x', 15),
                el('span', null, 'Limpar comanda')
              )
            ),
        el(
          'div',
          { className: 'comanda-total-row' },
          el('strong', null, 'Total'),
          el('span', { className: 'comanda-total-value tabular' }, money(total))
        ),
        el(
          'form',
          {
            className: 'comanda-form',
            noValidate: true,
            onSubmit: e => {
              e.preventDefault();
              actions.submitOrder();
            },
          },
          fieldControl({
            id: 'order-customer',
            label: 'Cliente (opcional)',
            value: state.draft.customerName,
            placeholder: 'Nome do cliente',
            error: state.draftErrors.customerName,
            disabled: state.busy,
            maxLength: 60,
            onInput: val => actions.updateDraft('customerName', val),
          }),
          fieldControl({
            id: 'order-address',
            label: 'Endereço de entrega *',
            value: state.draft.address,
            placeholder: 'Rua, número e complemento',
            error: state.draftErrors.address,
            disabled: state.busy,
            maxLength: 140,
            onInput: val => actions.updateDraft('address', val),
          }),
          fieldControl({
            id: 'order-phone',
            label: 'Telefone *',
            type: 'tel',
            inputMode: 'tel',
            value: state.draft.phone,
            placeholder: '(11) 99999-9999',
            error: state.draftErrors.phone,
            disabled: state.busy,
            maxLength: 20,
            onInput: val => actions.updateDraft('phone', val),
          }),
          el(
            'div',
            { className: 'field' },
            el('label', { className: 'field-label', for: 'order-notes' }, 'Observações (opcional)'),
            el('textarea', {
              id: 'order-notes',
              className: 'textarea',
              value: state.draft.notes,
              placeholder: 'Sem cebola, massa bem assada, troco para R$ 100...',
              disabled: state.busy,
              maxLength: 160,
              onInput: e => actions.updateDraft('notes', e.target.value),
            })
          ),
          state.draftErrors.cart ? el('p', { className: 'field-error' }, state.draftErrors.cart) : null,
          el(
            'button',
            { type: 'submit', className: 'btn btn-primary btn-block', disabled: state.busy },
            icon('arrow-right', 18),
            el('span', null, 'Enviar à cozinha')
          )
        )
      )
    )
  );
}

export function renderCozinhaView(state, actions) {
  const queue = kitchenQueue(state.orders);
  const lateCount = queue.filter(o => minutesSince(o.createdAt) > 15).length;
  const inProdCount = queue.filter(o => o.status === 'IN_PRODUCTION').length;
  const waitingCount = queue.filter(o => o.status === 'REGISTERED').length;

  const filtered = queue.filter(o => {
    if (state.kitchenFilter === 'REGISTERED') return o.status === 'REGISTERED';
    if (state.kitchenFilter === 'IN_PRODUCTION') return o.status === 'IN_PRODUCTION';
    return true;
  });

  return el(
    'main',
    { className: 'page page-narrow' },
    el(
      'div',
      { className: 'page-head' },
      el(
        'div',
        null,
        el('h1', { className: 'page-title' }, 'Cozinha'),
        el('p', { className: 'page-subtitle' }, 'Produção em ordem de chegada (FIFO). Pedidos acima de 15 min são destacados.')
      )
    ),
    el(
      'div',
      { className: 'kpi-strip' },
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Na fila'), el('strong', { className: 'kpi-value tabular' }, waitingCount)),
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Em produção'), el('strong', { className: 'kpi-value tabular' }, inProdCount)),
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Atrasados (>15m)'), el('strong', { className: `kpi-value tabular ${lateCount > 0 ? 'is-red' : ''}` }, lateCount))
    ),
    el(
      'div',
      { className: 'toolbar' },
      el(
        'div',
        { className: 'pill-group', role: 'group', 'aria-label': 'Filtrar fila da cozinha' },
        [
          ['ALL', `Todos (${queue.length})`],
          ['REGISTERED', `Na fila (${waitingCount})`],
          ['IN_PRODUCTION', `Em produção (${inProdCount})`],
        ].map(([id, label]) =>
          el(
            'button',
            {
              type: 'button',
              className: `pill ${state.kitchenFilter === id ? 'is-active' : ''}`,
              onClick: () => actions.setKitchenFilter(id),
            },
            label
          )
        )
      )
    ),
    filtered.length === 0
      ? el(
          'div',
          { className: 'empty-state' },
          icon('clock', 30),
          el('strong', null, 'Fila vazia'),
          el('p', null, 'Os pedidos enviados pelo balcão aparecem aqui em ordem de chegada.')
        )
      : el(
          'div',
          { className: 'ticket-list' },
          filtered.map(order => {
            const minutes = minutesSince(order.createdAt);
            const late = minutes > 15;
            const registered = order.status === 'REGISTERED';
            const tag = STATUS_LABELS[order.status];

            return el(
              'article',
              { className: `ticket ${late ? 'is-late' : ''}` },
              el(
                'div',
                { className: 'ticket-head' },
                el('span', { className: 'ticket-id tabular' }, order.id),
                el('span', { className: `status-tag ${tag.cls}` }, tag.text)
              ),
              el(
                'div',
                { className: `ticket-meta tabular ${late ? 'is-late' : ''}` },
                icon('clock', 15),
                el('span', null, `Registrado às ${formatTime(order.createdAt)} · ${minutes} min${late ? ' · Atrasado' : ''}`)
              ),
              order.customerName ? el('div', { className: 'section-label' }, `Cliente: ${order.customerName}`) : null,
              el(
                'ul',
                { className: 'ticket-items' },
                order.items.map(item =>
                  el('li', null, el('span', null, `${item.quantity} × ${item.name}`), el('span', { className: 'tabular' }, money(item.price * item.quantity)))
                )
              ),
              order.notes ? el('div', { className: 'ticket-notes' }, `Obs.: ${order.notes}`) : null,
              el(
                'div',
                { className: 'ticket-actions' },
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-green',
                    style: 'flex: 1;',
                    disabled: state.busy,
                    onClick: () => actions.advanceOrder(order.id, registered ? 'IN_PRODUCTION' : 'READY'),
                  },
                  icon(registered ? 'play' : 'check', 16),
                  el('span', null, registered ? 'Iniciar produção' : 'Marcar como pronto')
                ),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-danger-ghost btn-sm',
                    disabled: state.busy,
                    'aria-label': `Cancelar pedido ${order.id}`,
                    onClick: () => actions.confirmCancelOrder(order.id),
                  },
                  icon('x', 15),
                  el('span', null, 'Cancelar')
                )
              )
            );
          })
        )
  );
}

export function renderExpedicaoView(state, actions) {
  const ready = readyQueue(state.orders);
  const query = state.expedicaoQuery.trim().toLocaleLowerCase('pt-BR');
  const filtered = ready.filter(order => {
    if (!query) return true;
    const hay = `${order.id} ${order.customerName} ${order.address} ${order.phone}`.toLocaleLowerCase('pt-BR');
    return hay.includes(query);
  });

  return el(
    'main',
    { className: 'page page-narrow' },
    el(
      'div',
      { className: 'page-head' },
      el(
        'div',
        null,
        el('h1', { className: 'page-title' }, 'Expedição'),
        el('p', { className: 'page-subtitle' }, 'Confira endereço, telefone e itens antes de liberar a entrega.')
      ),
      el('div', { className: 'section-label tabular' }, `${ready.length} ${ready.length === 1 ? 'pedido pronto' : 'pedidos prontos'}`)
    ),
    ready.length > 0
      ? el(
          'div',
          { className: 'toolbar' },
          el(
            'div',
            { className: 'search-box' },
            icon('search', 16),
            el('input', {
              type: 'search',
              className: 'input',
              placeholder: 'Buscar por #pedido, cliente ou endereço...',
              value: state.expedicaoQuery,
              'aria-label': 'Buscar pedido pronto',
              onInput: e => actions.setExpedicaoQuery(e.target.value),
            })
          )
        )
      : null,
    filtered.length === 0
      ? el(
          'div',
          { className: 'empty-state' },
          icon('truck', 30),
          el('strong', null, ready.length === 0 ? 'Nenhum pedido pronto' : 'Nenhum resultado na expedição'),
          el(
            'p',
            null,
            ready.length === 0
              ? 'Os pedidos finalizados na cozinha aparecem aqui para conferência e despacho.'
              : 'Limpe o campo de busca para visualizar todos os pedidos prontos.'
          )
        )
      : el(
          'div',
          { className: 'ticket-list' },
          filtered.map(order =>
            el(
              'article',
              { className: 'ticket' },
              el(
                'div',
                { className: 'ticket-head' },
                el('span', { className: 'ticket-id tabular' }, order.id),
                el('span', { className: 'status-tag status-ready' }, 'Pronto')
              ),
              el(
                'div',
                { className: 'ticket-delivery' },
                order.customerName
                  ? el('div', { className: 'ticket-delivery-row' }, icon('user', 16), el('span', null, order.customerName))
                  : null,
                el('div', { className: 'ticket-delivery-row' }, icon('map-pin', 16), el('span', null, order.address)),
                el('div', { className: 'ticket-delivery-row tabular' }, icon('phone', 16), el('span', null, order.phone))
              ),
              el(
                'ul',
                { className: 'ticket-items' },
                order.items.map(item =>
                  el('li', null, el('span', null, `${item.quantity} × ${item.name}`), el('span', { className: 'tabular' }, money(item.price * item.quantity)))
                )
              ),
              order.notes ? el('div', { className: 'ticket-notes' }, `Obs.: ${order.notes}`) : null,
              el(
                'div',
                { className: 'comanda-item-top' },
                el('strong', null, 'Total do pedido'),
                el('strong', { className: 'tabular', style: 'color: var(--red); font-size: 1.15rem;' }, money(order.total))
              ),
              el(
                'div',
                { className: 'ticket-actions' },
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-green btn-block',
                    disabled: state.busy,
                    onClick: () => actions.confirmDispatchOrder(order.id),
                  },
                  icon('truck', 17),
                  el('span', null, 'Despachar para entrega')
                )
              )
            )
          )
        )
  );
}

export function renderCardapioView(state, actions) {
  const { productForm, productErrors, editingProductId } = state;

  return el(
    'main',
    { className: 'page' },
    el(
      'div',
      { className: 'page-head' },
      el(
        'div',
        null,
        el('h1', { className: 'page-title' }, 'Cardápio'),
        el('p', { className: 'page-subtitle' }, 'Cadastre sabores, ajuste preços e controle a disponibilidade de estoque.')
      ),
      el('div', { className: 'section-label tabular' }, `${state.products.length} itens cadastrados`)
    ),
    el(
      'div',
      { className: 'catalog-layout' },
      el(
        'section',
        { className: 'panel panel-comanda', 'aria-labelledby': 'catalog-form-title' },
        el('h2', { id: 'catalog-form-title', className: 'section-heading', style: 'margin-bottom: 14px;' }, editingProductId ? 'Editar item' : 'Novo item no cardápio'),
        el(
          'form',
          {
            className: 'comanda-form',
            noValidate: true,
            onSubmit: e => {
              e.preventDefault();
              actions.saveProduct();
            },
          },
          fieldControl({
            id: 'prod-name',
            label: 'Nome do produto *',
            value: productForm.name,
            placeholder: 'Ex.: Diavola',
            error: productErrors.name,
            disabled: state.busy,
            maxLength: 60,
            onInput: val => actions.updateProductForm('name', val),
          }),
          el(
            'div',
            { className: 'field' },
            el('label', { className: 'field-label', for: 'prod-category' }, 'Categoria *'),
            el(
              'select',
              {
                id: 'prod-category',
                className: 'select',
                value: productForm.category,
                disabled: state.busy,
                'aria-invalid': productErrors.category ? 'true' : null,
                onChange: e => actions.updateProductForm('category', e.target.value),
              },
              ['Clássicas', 'Especiais', 'Bebidas', 'Sobremesas'].map(cat =>
                el('option', { value: cat, selected: productForm.category === cat }, cat)
              )
            ),
            productErrors.category ? el('p', { className: 'field-error' }, productErrors.category) : null
          ),
          fieldControl({
            id: 'prod-price',
            label: 'Preço (R$) *',
            inputMode: 'decimal',
            value: productForm.price,
            placeholder: '48,00',
            error: productErrors.price,
            disabled: state.busy,
            maxLength: 12,
            onInput: val => actions.updateProductForm('price', val),
          }),
          el(
            'div',
            { className: 'field' },
            el('label', { className: 'field-label', for: 'prod-desc' }, 'Descrição (opcional)'),
            el('textarea', {
              id: 'prod-desc',
              className: 'textarea',
              value: productForm.description,
              placeholder: 'Ingredientes principais e detalhes do preparo',
              disabled: state.busy,
              maxLength: 140,
              onInput: e => actions.updateProductForm('description', e.target.value),
            })
          ),
          el(
            'label',
            { className: 'toggle-check' },
            el('input', {
              type: 'checkbox',
              checked: productForm.stock,
              disabled: state.busy,
              onChange: e => actions.updateProductForm('stock', e.target.checked),
            }),
            el('span', null, 'Disponível para venda no balcão')
          ),
          el(
            'button',
            { type: 'submit', className: 'btn btn-primary btn-block', disabled: state.busy },
            icon('check', 17),
            el('span', null, editingProductId ? 'Salvar alterações' : 'Adicionar ao cardápio')
          ),
          editingProductId
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-secondary btn-block',
                  disabled: state.busy,
                  onClick: actions.cancelEditProduct,
                },
                'Cancelar edição'
              )
            : null
        )
      ),
      el(
        'section',
        { className: 'catalog-list', 'aria-label': 'Lista de produtos' },
        state.products.length === 0
          ? el(
              'div',
              { className: 'empty-state' },
              icon('book', 28),
              el('strong', null, 'Cardápio vazio'),
              el('p', null, 'Adicione o primeiro item usando o formulário ao lado.')
            )
          : state.products.map(product =>
              el(
                'article',
                { className: 'catalog-row' },
                el(
                  'div',
                  { className: 'catalog-row-info' },
                  el(
                    'div',
                    { className: 'catalog-row-title' },
                    el('strong', null, product.name),
                    el('span', { className: 'status-tag status-registered' }, product.category),
                    el(
                      'span',
                      { className: `status-tag ${product.stock ? 'status-ready' : 'status-cancelled'}` },
                      product.stock ? 'Disponível' : 'Sem estoque'
                    )
                  ),
                  product.description ? el('p', { className: 'catalog-row-desc' }, product.description) : null
                ),
                el(
                  'div',
                  { className: 'catalog-row-actions' },
                  el('strong', { className: 'tabular', style: 'color: var(--red); margin-right: 6px;' }, money(product.price)),
                  el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      disabled: state.busy,
                      onClick: () => actions.toggleProductStock(product.id),
                    },
                    product.stock ? 'Pausar' : 'Ativar'
                  ),
                  el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      disabled: state.busy,
                      'aria-label': `Editar ${product.name}`,
                      onClick: () => actions.startEditProduct(product),
                    },
                    icon('edit', 15),
                    el('span', null, 'Editar')
                  ),
                  el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-danger-ghost btn-sm',
                      disabled: state.busy,
                      'aria-label': `Excluir ${product.name}`,
                      onClick: () => actions.confirmDeleteProduct(product),
                    },
                    icon('trash', 15)
                  )
                )
              )
            )
      )
    )
  );
}

export function renderHistoricoView(state, actions) {
  const summary = summarizeOrders(state.orders);
  const completed = historyOrders(state.orders);
  const query = state.historyFilter.query.trim().toLocaleLowerCase('pt-BR');
  const filtered = completed.filter(order => {
    if (state.historyFilter.status !== 'ALL' && order.status !== state.historyFilter.status) return false;
    if (query) {
      const hay = `${order.id} ${order.customerName} ${order.address} ${order.phone}`.toLocaleLowerCase('pt-BR');
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return el(
    'main',
    { className: 'page page-narrow' },
    el(
      'div',
      { className: 'page-head' },
      el(
        'div',
        null,
        el('h1', { className: 'page-title' }, 'Histórico & Resumo'),
        el('p', { className: 'page-subtitle' }, 'Acompanhe pedidos despachados, cancelamentos e faturamento local.')
      ),
      completed.length > 0
        ? el(
            'button',
            {
              type: 'button',
              className: 'btn btn-danger-ghost btn-sm',
              disabled: state.busy,
              onClick: actions.confirmClearHistory,
            },
            icon('trash', 15),
            el('span', null, 'Limpar histórico')
          )
        : null
    ),
    el(
      'div',
      { className: 'kpi-strip' },
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Despachados'), el('strong', { className: 'kpi-value tabular is-green' }, summary.dispatchedCount)),
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Faturamento'), el('strong', { className: 'kpi-value tabular is-red' }, money(summary.revenue))),
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Ticket médio'), el('strong', { className: 'kpi-value tabular' }, money(summary.averageTicket))),
      el('div', { className: 'kpi-box' }, el('span', { className: 'section-label' }, 'Em andamento'), el('strong', { className: 'kpi-value tabular' }, summary.activeCount))
    ),
    completed.length > 0
      ? el(
          'div',
          { className: 'toolbar' },
          el(
            'div',
            { className: 'search-box' },
            icon('search', 16),
            el('input', {
              type: 'search',
              className: 'input',
              placeholder: 'Buscar no histórico...',
              value: state.historyFilter.query,
              'aria-label': 'Buscar no histórico',
              onInput: e => actions.setHistoryFilter({ query: e.target.value }),
            })
          ),
          el(
            'div',
            { className: 'pill-group', role: 'group', 'aria-label': 'Filtrar por status' },
            [
              ['ALL', 'Todos'],
              ['DISPATCHED', 'Despachados'],
              ['CANCELLED', 'Cancelados'],
            ].map(([id, label]) =>
              el(
                'button',
                {
                  type: 'button',
                  className: `pill ${state.historyFilter.status === id ? 'is-active' : ''}`,
                  onClick: () => actions.setHistoryFilter({ status: id }),
                },
                label
              )
            )
          )
        )
      : null,
    filtered.length === 0
      ? el(
          'div',
          { className: 'empty-state' },
          icon('history', 30),
          el('strong', null, 'Nenhum registro no histórico'),
          el('p', null, 'Pedidos despachados na expedição ou cancelados na cozinha aparecerão aqui.')
        )
      : el(
          'div',
          { className: 'ticket-list' },
          filtered.map(order => {
            const tag = STATUS_LABELS[order.status] || STATUS_LABELS.DISPATCHED;
            return el(
              'article',
              { className: 'ticket' },
              el(
                'div',
                { className: 'ticket-head' },
                el('span', { className: 'ticket-id tabular' }, order.id),
                el('span', { className: `status-tag ${tag.cls}` }, tag.text)
              ),
              el(
                'div',
                { className: 'ticket-meta tabular' },
                icon('clock', 15),
                el('span', null, `Criado ${formatTime(order.createdAt)} · Atualizado ${formatTime(order.updatedAt)}`)
              ),
              el(
                'div',
                { className: 'ticket-delivery' },
                order.customerName ? el('div', { className: 'ticket-delivery-row' }, icon('user', 15), el('span', null, order.customerName)) : null,
                el('div', { className: 'ticket-delivery-row' }, icon('map-pin', 15), el('span', null, order.address)),
                el('div', { className: 'ticket-delivery-row tabular' }, icon('phone', 15), el('span', null, order.phone))
              ),
              el(
                'ul',
                { className: 'ticket-items' },
                order.items.map(item =>
                  el('li', null, el('span', null, `${item.quantity} × ${item.name}`), el('span', { className: 'tabular' }, money(item.price * item.quantity)))
                )
              ),
              el(
                'div',
                { className: 'comanda-item-top' },
                el('strong', null, 'Total'),
                el('strong', { className: 'tabular', style: 'color: var(--red);' }, money(order.total))
              )
            );
          })
        )
  );
}

export function renderModal(modal, actions) {
  if (!modal) return null;
  return el(
    'div',
    {
      className: 'modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'modal-title',
      onClick: e => {
        if (e.target === e.currentTarget) actions.closeModal();
      },
    },
    el(
      'div',
      { className: 'modal-dialog' },
      el('h2', { id: 'modal-title' }, modal.title),
      el('p', null, modal.message),
      el(
        'div',
        { className: 'modal-actions' },
        el(
          'button',
          { type: 'button', className: 'btn btn-secondary', onClick: actions.closeModal },
          'Voltar'
        ),
        el(
          'button',
          {
            type: 'button',
            className: `btn ${modal.danger ? 'btn-primary' : 'btn-green'}`,
            onClick: () => {
              const fn = modal.onConfirm;
              actions.closeModal();
              fn();
            },
          },
          modal.confirmLabel || 'Confirmar'
        )
      )
    )
  );
}
