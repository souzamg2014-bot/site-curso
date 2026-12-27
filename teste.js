{ // página do teste grátis: monta o prompt com a ideia da pessoa e a referência que ela escolheu
  const $ = (id) => document.getElementById(id);
  const semPonto = (t) => t.replace(/\s+/g, ' ').trim().replace(/[.!;,]+$/, '');
  const guardar = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
  const ler = (k) => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };

  // ---------- prompt com referência: troca só as duas linhas da ideia
  const MODELO = $('prompt').textContent;
  const EXEMPLO = { ideia: 'aulas de violão para adultos que nunca tocaram', acao: 'marca a primeira aula' };
  let quero = ''; // o que a pessoa escolheu nos cartões de referência
  const montar = () => {
    const ideia = semPonto($('ideia').value) || EXEMPLO.ideia, acao = semPonto($('acao').value) || EXEMPLO.acao;
    $('prompt').textContent = MODELO.replace(`Minha ideia: ${EXEMPLO.ideia}.`, () => `Minha ideia: ${ideia}.`)
      .replace(`na página: ${EXEMPLO.acao}.`, () => `na página: ${acao}.`);
    if (quero) $('prompt').textContent = $('prompt').textContent.replace(/(\nO que a pessoa faz na página: .*)\n/, (_, l) => `${l}\nO que eu mais quero aproveitar da referência: ${quero}.\n`);
    $('copiado').textContent = '';
    guardar('ideia', $('ideia').value); guardar('acao', $('acao').value);
  };
  const escolher = (botao) => {
    const ligar = botao.getAttribute('aria-pressed') !== 'true';
    for (const b of document.querySelectorAll('.quero')) {
      const este = ligar && b === botao;
      b.setAttribute('aria-pressed', este); b.textContent = este ? 'Está no seu prompt' : 'Quero isso no meu';
    }
    quero = ligar ? botao.dataset.quero : '';
    montar();
  };
  const copiar = async () => {
    const usouExemplo = !semPonto($('ideia').value);
    try {
      await navigator.clipboard.writeText($('prompt').textContent);
      $('copiado').textContent = usouExemplo ? 'Copiado com a ideia do exemplo. Agora, anexe a sua referência.' : 'Copiado. Agora, anexe a sua referência.';
    } catch (e) { // navegador sem permissão de copiar: mostra o texto e deixa selecionado
      document.querySelector('.ver-prompt').open = true;
      const s = getSelection(), r = document.createRange();
      r.selectNodeContents($('prompt')); s.removeAllRanges(); s.addRange(r);
      $('copiado').textContent = 'Selecionei o texto do prompt. Toque nele e escolha Copiar.';
    }
  };

  $('ideia').value = ler('ideia'); $('acao').value = ler('acao');
  $('montador').addEventListener('submit', (e) => e.preventDefault());
  $('montador').addEventListener('input', montar);
  $('copiar').addEventListener('click', copiar);
  $('refs').addEventListener('click', (e) => { const b = e.target.closest('.quero'); if (b) escolher(b); });
  montar();
}
