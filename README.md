# PizzaFlow

Aplicativo Expo para balcão, cozinha e expedição de uma pizzaria. A comanda calcula os subtotais em reais e a cozinha apresenta os pedidos por ordem de chegada.

## Executar

Use Node.js 22 LTS ou superior, instale com `npm ci` e execute `npm start`. Abra o projeto em um cliente compatível com Expo SDK 54. Use `npm run web` para abrir no navegador ou `npm run android` com um emulador configurado.

## Fluxo

1. No Balcão, toque em uma pizza, ajuste as quantidades, informe endereço e telefone e envie à cozinha.
2. Na Cozinha, inicie a produção e marque o pedido como pronto. O contador acompanha o tempo desde o registro.
3. Na Expedição, confira itens, endereço, telefone e total antes de despachar.

A API local simula latência de 500 a 1000 ms e falha em 10% das chamadas, inclusive no carregamento inicial. Em caso de falha, tente novamente. O armazenamento é local a cada instalação ou origem do navegador. As três estações compartilham pedidos na mesma instalação. A comanda em edição fica em memória até o envio.

## Verificação

`npm test` exercita carrinho, estoque, validação, falhas, concorrência, persistência no repositório, FIFO e transições. `npx expo export --platform all` gera os bundles de Android, iOS e web.
