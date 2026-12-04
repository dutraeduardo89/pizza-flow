# PizzaFlow — Forno & Comanda (React Native + Expo)

Aplicativo **React Native + Expo (SDK 54)** para operação de pizzaria italiana em **Android**, **iOS** e **Web**, com persistência local via `AsyncStorage` (`@react-native-async-storage/async-storage`).

## Executar

Use Node.js 22 LTS ou superior:

```bash
npm install
npm start
```

Atalhos por plataforma:
- `npm run android` — abrir no emulador/dispositivo Android
- `npm run ios` — abrir no simulador/dispositivo iOS
- `npm run web` — abrir no navegador via Metro Web

## Fluxo operacional

1. **Acesso**: tela demonstrativa para identificar o operador na sessão atual (sem backend, sem autenticação real e sem armazenamento de senhas).
2. **Balcão**: busca, filtro por categoria e disponibilidade, montagem da comanda com controle de quantidades (1 a 20), cálculo automático em reais e validação de cliente, endereço, telefone e observações.
3. **Cozinha**: fila por ordem de chegada (FIFO), contador em tempo real com destaque para atrasos acima de 15 minutos, avanço de etapas e cancelamento com confirmação.
4. **Expedição**: conferência de endereço, telefone, itens e total antes de despachar.
5. **Cardápio**: cadastro, edição, pausa/ativação de estoque e exclusão de itens.
6. **Histórico**: resumo de pedidos despachados, faturamento, ticket médio e limpeza segura do histórico.

## Verificação e Exportação

```bash
npm test
npx expo export --platform all
```

## GitHub Pages

O workflow `.github/workflows/pages.yml` compila automaticamente a versão web (`npx expo export --platform web` com `experiments.baseUrl: "/pizza-flow"`) e publica em:
https://dutraeduardo89.github.io/pizza-flow/
