# PizzaFlow — Forno & Comanda

Aplicação web estática em **HTML5, CSS3 e JavaScript puro (Vanilla JS)** com persistência em **LocalStorage** para operação de pizzaria italiana: **Balcão**, **Cozinha (FIFO)**, **Expedição**, **Cardápio**, **Histórico** e **Acesso demonstrativo**.

## Executar localmente

Como o projeto usa módulos ES (`<script type="module">`), sirva a pasta raiz por qualquer servidor HTTP estático:

```bash
python3 -m http.server 8080
```

Depois abra `http://localhost:8080` no navegador.

## Fluxo operacional

1. **Acesso (`#login`)**: tela demonstrativa para identificar o operador na sessão atual (sem backend, sem autenticação real e sem armazenamento de senhas).
2. **Balcão (`#balcao`)**: busca e filtro por categoria/disponibilidade, montagem da comanda com controle de quantidades (1 a 20), cálculo automático em reais e validação de cliente, endereço, telefone e observações.
3. **Cozinha (`#cozinha`)**: fila por ordem de chegada (FIFO), contador de tempo com destaque para atrasos acima de 15 minutos, transição de etapas e cancelamento com confirmação.
4. **Expedição (`#expedicao`)**: conferência de endereço, telefone formatado, itens e total antes do despacho.
5. **Cardápio (`#cardapio`)**: cadastro, edição, pausa/ativação de estoque e exclusão de itens.
6. **Histórico (`#historico`)**: resumo de pedidos despachados, faturamento, ticket médio e limpeza segura do histórico.

## Testes

Execute a suíte de testes unitários com Node.js 22+:

```bash
npm test
```

## GitHub Pages

O projeto usa apenas caminhos relativos (`./styles.css`, `./src/app.js`, `./assets/...`), pronto para hospedagem direta na branch `main` (`/`) do GitHub Pages.
