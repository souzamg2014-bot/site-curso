# Página do Marcelo Gonçalves

Página para quem chega pelo Instagram, quase sempre no celular. Ela vende uma ideia: tirar um projeto do papel ou melhorar o que já existe, em mentoria. As turmas têm de 5 a 10 pessoas, e a pessoa entra em uma fila. HTML, CSS e JavaScript puros, sem instalação e sem etapa de build.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | A página inteira, com os textos |
| `estilo.css` | O visual. O bloco `@media(min-width:900px)` é o computador |
| `pagina.js` | A cena da capa que reage ao mouse, a palavra que troca, a fila em conversa, o placar, arrastar para comparar, a roda que se abre, os passos com a rolagem e a barra do celular |
| `dados.js` | WhatsApp que recebe a fila e dados de quem vende |
| `teste.html`, `teste.css`, `teste.js` | A página do teste grátis, com o prompt e as referências |
| `biblioteca.html` | A biblioteca aberta: prompts para copiar, guia de repositórios, recursos grátis, leituras e sites de referência. Usa o `estilo.css` e o `teste.css`; o pouco que é só dela está dentro da própria página |
| `img/cena/`, `img/mascote.webp` | Os objetos da cena da capa e o robô, mascote do site |
| `img/roda/` | Quadros da roda: `c00` a `c24` em 3D e `r00` a `r24` a lápis, só os pares |
| `fontes/` | Anton e Archivo, com as licenças |

## Ver no computador

Na pasta do projeto, rode `python -m http.server 8000` (ou `npx serve`) e abra `http://localhost:8000`.

## Ordem da página

1. Abertura: o título com a palavra que troca, a cena com o robô atrás das letras e quatro frases de dor que já preenchem a fila
2. Dois caminhos: ainda no papel e já existe. Os dois levam para a fila, e a consultoria fica embaixo
3. "É só pedir pra IA? Só que não": o site da oficina ganha uma parte por passo
4. Projetos: DTFio by Flekka, Friva e quem faz
5. O que se constrói na turma, o Método MG em cinco etapas, o que vem e o que não vem
6. A fila: oito perguntas, uma por vez, que montam a "Ficha do projeto" e viram uma mensagem no WhatsApp
7. Perguntas e o fecho com o ingresso. O placar de 39 e 16 dias fica antes da fila

## Como mudar

- **Passos:** ficam na lista `#cenas` do `index.html`. Dá para trocar nome, texto, ordem e quantidade sem mexer no JavaScript. O `data-liga` de cada um diz o que aparece no celular: `titulo`, `plano`, `nome`, `logica`, `preco`, `agenda`, `acabamento`. Um passo pode ligar mais de um.
- **WhatsApp:** o texto de cada botão está no próprio link. São três mensagens: fila sem responder às perguntas, consultoria e contato geral.
- **Perguntas da fila:** ficam no `form-fila` do `index.html`. Cada campo com `data-rotulo` vira uma linha da mensagem. Dá para trocar, tirar ou acrescentar sem mexer no JavaScript. O preço não aparece na página: é combinado na conversa.
- **Endereço novo:** troque nas linhas marcadas com `ENDERECO` no `index.html` e no `canonical` do `teste.html` e do `biblioteca.html`.

## Cuidados

- Uma cor manda em cada parte, um objeto domina a tela e o título é grande. Confira sempre em 390 px de largura antes de enviar.
- A oficina Contrapino, o CRM, a automação e a loja de bolos são exemplos, e a página diz isso.
- Nada de depoimento, número de alunos, tamanho de fila, prazo ou vaga que não exista.
- Este repositório é público. Senha, chave e anotação interna ficam fora dele.

## Ainda em aberto

- Data e formato dos encontros da primeira turma
- O curso gravado, que vem depois, feito com as gravações das turmas
- Conferir em celulares de verdade
