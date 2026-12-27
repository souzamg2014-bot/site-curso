# Página do Marcelo Gonçalves

Página para quem chega pelo Instagram, quase sempre no celular. Ela vende uma ideia: tirar um projeto do papel ou melhorar o que já existe. HTML, CSS e JavaScript puros, sem instalação e sem etapa de build.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | A página inteira, com os textos |
| `estilo.css` | O visual. O bloco `@media(min-width:900px)` é o computador |
| `pagina.js` | Arrastar para comparar, a roda que se abre, os passos com a rolagem e a barra do celular |
| `dados.js` | Situação do curso (`espera` ou `aberto`), link de compra e dados de quem vende |
| `teste.html`, `teste.css`, `teste.js` | A página do teste grátis, com o prompt e as referências |
| `img/roda/` | Quadros da roda: `c00` a `c24` em 3D e `r00` a `r24` a lápis, só os pares |
| `fontes/` | Anton e Archivo, com as licenças |

## Ver no computador

Na pasta do projeto, rode `python -m http.server 8000` (ou `npx serve`) e abra `http://localhost:8000`.

## Ordem da página

1. Abertura: "Tire seu projeto do papel" e a pergunta "Onde está o seu projeto hoje?"
2. Dois caminhos: ainda no papel (curso) e já existe (mentoria, com a consultoria embaixo)
3. "É só pedir pra IA? Só que não": o site da oficina ganha uma parte por passo
4. Projetos: DTFio by Flekka, Friva e quem faz
5. O que se constrói no curso, preço, o que vem e o que não vem
6. Perguntas e convite final

## Como mudar

- **Passos:** ficam na lista `#cenas` do `index.html`. Dá para trocar nome, texto, ordem e quantidade sem mexer no JavaScript. O `data-liga` de cada um diz o que aparece no celular: `titulo`, `plano`, `nome`, `logica`, `preco`, `agenda`, `acabamento`. Um passo pode ligar mais de um.
- **WhatsApp:** o texto de cada botão está no próprio link. São quatro mensagens: curso, mentoria, consultoria e contato geral.
- **Abrir o curso:** em `dados.js`, `situacao: 'aberto'` e o `linkDeCompra`. Preencha também `empresa`.
- **Endereço novo:** troque nas linhas marcadas com `ENDERECO` no `index.html` e no `canonical` do `teste.html`.

## Cuidados

- Uma cor manda em cada parte, um objeto domina a tela e o título é grande. Confira sempre em 390 px de largura antes de enviar.
- A oficina Contrapino, o CRM, a automação e a loja de bolos são exemplos, e a página diz isso.
- Nada de depoimento, número de alunos, prazo ou vaga que não exista.
- Este repositório é público. Senha, chave e anotação interna ficam fora dele.

## Ainda em aberto

- Data e formato final do curso, e onde ele será vendido
- Dados de quem vende, antes de abrir a compra
- Conferir em celulares de verdade
