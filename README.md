# Nota Secreta

Jogo de festa para 2 a 10 pessoas no navegador. Em cada rodada, todos recebem o mesmo tema. Só quem vai adivinhar fica sem ver a nota. Os demais escrevem exemplos que valem aquela nota. Cada pessoa adivinha uma vez na partida.

## Rodar no computador

Com Node.js 22 ou superior, execute na pasta do app:

```powershell
node server.mjs
```

Abra o [catálogo em localhost:3000](http://localhost:3000) e escolha Nota Secreta. Para testar sozinho, use outra aba anônima para entrar na sala com um segundo apelido.

## Jogar com amigos pela internet

Hospede a pasta `nota-secreta` em um serviço que mantenha um processo Node.js ativo. Use `npm start` como comando de início. O app lê a porta da variável `PORT` fornecida pelo serviço. Use uma única instância e abra o endereço HTTPS do serviço para criar a sala. O botão **Copiar convite** usa esse mesmo endereço.

As salas ficam na memória e expiram após seis horas sem atividade de jogo. Reiniciar o servidor encerra as salas abertas. Durante a partida, recarregar a aba mantém o jogador na mesma sala.
