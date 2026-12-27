{
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temOlho = 'IntersectionObserver' in window;
  // ---------- a roda da oficina: 25 quadros por lado. O desenho e o 3D usam a mesma cena, então abrem juntos
  const rodaViva = (caixa, parada) => {
    const TOTAL = 24, lados = [...caixa.querySelectorAll('.roda')].map((r, i, todas) => ({
      nome: i === todas.length - 1 ? 'c' : 'r', salto: i === todas.length - 1 ? 1 : 2, img: r.querySelector('img'), tela: r.querySelector('canvas'), fotos: [], visto: -1
    }));
    let alvo = TOTAL, atual = TOTAL, rodando = false;
    const pintar = () => {
      const n = Math.round(atual);
      for (const l of lados) {
        let k = -1;
        for (let d = 0; d <= TOTAL && k < 0; d++) k = [n - d, n + d].find((q) => l.fotos[q] && l.fotos[q].pronta) ?? -1;
        if (k < 0 || k === l.visto) continue;
        const c = l.tela.getContext('2d');
        c.clearRect(0, 0, l.tela.width, l.tela.height); c.drawImage(l.fotos[k], 0, 0, l.tela.width, l.tela.height);
        l.tela.hidden = false; l.img.hidden = true; l.visto = k;
      }
      if (parada) caixa.classList.toggle('fechada', n < TOTAL * .8);
    };
    const passo = () => {
      atual += (alvo - atual) * .2;
      if (Math.abs(alvo - atual) < .3) atual = alvo;
      pintar();
      if (atual !== alvo) requestAnimationFrame(passo); else rodando = false;
    };
    const carregar = () => {
      const fila = [];
      for (const salto of [24, 12, 6, 2, 1]) for (let i = 0; i <= TOTAL; i += salto) for (const l of lados) if (i % l.salto === 0 && !l.fotos[i]) { l.fotos[i] = new Image(); fila.push([l, i]); }
      const proximo = () => {
        const item = fila.shift(); if (!item) return;
        const [l, i] = item, f = l.fotos[i];
        f.onload = () => { f.pronta = true; pintar(); proximo(); };
        f.onerror = proximo;
        f.src = `img/roda/${l.nome}${String(i).padStart(2, '0')}.webp`;
      };
      for (let i = 0; i < 6; i++) proximo();
    };
    const perto = new IntersectionObserver((v) => { if (v.some((i) => i.isIntersecting)) { perto.disconnect(); carregar(); } }, { rootMargin: '80% 0px' });
    perto.observe(caixa);
    return (p) => { // a roda termina de abrir quando a divisória chega na posição de descanso
      alvo = Math.max(0, Math.min(1, (96 - p) / (96 - parada))) * TOTAL;
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    };
  };

  // ---------- antes e depois: arrasta de lado, toca para levar a divisória, e a rolagem continua livre
  for (const caixa of document.querySelectorAll('.compara')) {
    const regua = caixa.querySelector('input'), parada = +((innerWidth >= 900 && caixa.dataset.paradaLarga) || caixa.dataset.parada);
    let mexeu = false, x0 = 0, preso = false, tocou = false;
    const roda = caixa.classList.contains('oficina') && temOlho && !calmo ? rodaViva(caixa, parada) : null;
    const por = (p) => { p = Math.max(0, Math.min(100, p)); caixa.style.setProperty('--p', p + '%'); regua.value = Math.round(p); if (roda) roda(p); };
    const doDedo = (e) => { const r = caixa.getBoundingClientRect(); por((e.clientX - r.left) / r.width * 100); };
    caixa.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      x0 = e.clientX; tocou = true; preso = e.pointerType === 'mouse'; if (preso) mexeu = true;
      try { caixa.setPointerCapture(e.pointerId); } catch (erro) {}
      if (preso) doDedo(e);
    });
    caixa.addEventListener('pointermove', (e) => {
      if (!e.buttons && e.pointerType === 'mouse') return;
      if (tocou && !preso && Math.abs(e.clientX - x0) > 5) preso = mexeu = true;
      if (preso) doDedo(e);
    });
    caixa.addEventListener('pointerup', (e) => { if (tocou) { mexeu = true; doDedo(e); } tocou = preso = false; });
    caixa.addEventListener('pointercancel', () => { tocou = preso = false; });
    caixa.addEventListener('dragstart', (e) => e.preventDefault());
    regua.addEventListener('input', () => { mexeu = true; por(+regua.value); });

    // ao entrar na tela, começa no lado simples e revela o outro
    if (calmo || !temOlho) { por(parada); continue; }
    const passar = () => {
      const t0 = performance.now(), dura = roda ? 3000 : 1900, de = 100, ate = roda ? 6 : 14;
      const quadro = (t) => {
        if (mexeu) return;
        const k = Math.min(1, (t - t0) / dura), s = (v) => v * v * (3 - 2 * v);
        por(k < .62 ? de + (ate - de) * s(k / .62) : ate + (parada - ate) * s((k - .62) / .38));
        if (k < 1) requestAnimationFrame(quadro);
      };
      requestAnimationFrame(quadro);
    };
    por(100);
    const ver = new IntersectionObserver((itens) => {
      if (itens.some((i) => i.isIntersecting)) { ver.disconnect(); setTimeout(passar, roda ? 500 : 250); }
    }, { threshold: .45 });
    ver.observe(caixa);
  }

  // ---------- os passos: a rolagem acende um por vez, e o site do celular ganha cada parte. Lê a lista da página
  const $ = (id) => document.getElementById(id);
  const trilho = $('trilho'), mini = $('mini');
  if (temOlho && !calmo && trilho) {
    const itens = [...$('cenas').children], liga = itens.map((li) => (li.dataset.liga || '').split(' ').filter(Boolean));
    const abrir = rodaViva(mini, 0);
    trilho.style.setProperty('--n', itens.length);
    trilho.parentElement.classList.add('viva');
    for (let i = 1; i < itens.length; i++) $('conta').append(document.createElement('span'));
    let agora = -1;
    const acender = () => {
      const r = trilho.getBoundingClientRect(), curso = r.height - innerHeight;
      const n = Math.max(0, Math.min(itens.length - 1, Math.floor(-r.top / curso * itens.length)));
      if (n === agora) return;
      agora = n;
      itens.forEach((li, i) => { li.classList.toggle('ativa', i === n); li.classList.toggle('passou', i < n); });
      liga.forEach((partes, i) => partes.forEach((p) => { mini.classList.toggle('tem-' + p, i <= n); mini.classList.toggle('agora-' + p, i === n); }));
      [...$('conta').children].forEach((s, i) => s.classList.toggle('cheia', i < n));
      abrir(mini.classList.contains('tem-acabamento') ? 0 : 100);
    };
    addEventListener('scroll', acender, { passive: true });
    addEventListener('resize', acender);
    acender();
  }

  // ---------- situação do curso: vem do dados.js
  const P = window.PAGINA, convites = [...document.querySelectorAll('[data-cta]')];
  const aberto = P && P.curso.situacao === 'aberto' && P.curso.linkDeCompra;
  if (aberto && $('situacao')) {
    for (const a of convites) { a.href = aberto; const s = a.querySelector('small'); if (s) s.textContent = 'Inscrições abertas. Entrar no curso'; }
    $('situacao').textContent = 'Inscrições abertas';
    $('nota-curso').textContent = 'O pagamento é feito fora desta página, no site de venda.';
    $('resposta-data').textContent = 'Já abriu. Toque em “Quero tirar do papel” para entrar.';
    document.querySelector('.zero .nota').hidden = true;
  }
  if (P && P.empresa) $('empresa').textContent = ' · ' + P.empresa;

  // ---------- barra do celular: some quando já existe um convite na tela, na abertura e nos passos
  if (temOlho && $('barra')) {
    const vistos = new Set();
    const olho = new IntersectionObserver((v) => {
      for (const i of v) i.isIntersecting ? vistos.add(i.target) : vistos.delete(i.target);
      $('barra').classList.toggle('mostra', vistos.size === 0);
    });
    for (const alvo of [document.querySelector('.capa'), trilho, document.querySelector('footer'), ...document.querySelectorAll('.compara,main .grande')]) olho.observe(alvo);
  }
}
