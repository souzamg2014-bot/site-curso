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

  // ---------- fila da mentoria: as respostas viram uma mensagem pronta no WhatsApp. Cada campo com data-rotulo entra como uma linha
  const P = window.PAGINA, fila = $('form-fila');
  let falta = () => -1, ir = () => {}; // a conversa, logo abaixo, troca estas duas
  if (fila) fila.addEventListener('submit', (e) => {
    e.preventDefault();
    if (falta() >= 0) return ir(falta(), true);
    const linhas = [...fila.querySelectorAll('[data-rotulo]')].map((c) => `${c.dataset.rotulo}: ${c.value.trim()}`);
    const url = `https://wa.me/${(P && P.whatsapp) || '5511968864653'}?text=${encodeURIComponent(['Oi, Marcelo! Quero entrar na fila da mentoria.', ...linhas].join('\n'))}`;
    if (!open(url, '_blank')) location.href = url;
  });
  if (P && P.empresa) $('empresa').textContent = ' · ' + P.empresa;

  // ---------- fila em conversa: uma pergunta por vez, e a ficha do projeto se preenche a cada resposta.
  // Os campos do formulário continuam sendo a fonte das respostas; aqui só muda a forma de mostrar
  if (fila) {
    const cria = (tag, classe, texto) => { const e = document.createElement(tag); e.className = classe; e.textContent = texto || ''; return e; };
    const passos = [...fila.querySelectorAll('label')], campos = passos.map((l) => l.querySelector('[data-rotulo]')), total = passos.length;
    const prog = cria('div', 'prog'), palco = cria('div', 'palco-fila'), fim = cria('div', 'passo-fim'), nav = cria('div', 'nav');
    const volta = cria('button', 'volta', 'Voltar'), segue = cria('button', 'botao segue', 'Continuar'), ficha = cria('aside', 'ficha');
    const lista = cria('ol', ''), linhas = [], perguntas = [];
    let n = 0;
    volta.type = segue.type = 'button';
    ficha.setAttribute('aria-hidden', 'true');
    ficha.append(cria('p', 'f-topo', 'Ficha do projeto'), lista, cria('p', 'carimbo', 'Pronta'));
    passos.forEach((p, i) => {
      const c = campos[i], q = cria('span', 'q', p.firstChild.textContent.trim()), li = cria('li', '');
      p.firstChild.replaceWith(cria('span', 'num', `${i + 1} de ${total}`), q);
      perguntas.push(q.textContent);
      prog.append(cria('span', ''));
      linhas.push(cria('span', '')); li.append(cria('small', '', c.dataset.rotulo), linhas[i]); lista.append(li);
      if (c.tagName !== 'SELECT') return;
      const ops = cria('div', 'opcoes');
      [...c.options].filter((o) => o.value).forEach((o, k) => { const b = cria('button', '', o.value); b.type = 'button'; b.style.setProperty('--i', k); b.setAttribute('aria-pressed', 'false'); ops.append(b); });
      p.append(ops);
    });
    const nome = () => campos[0].value.trim().split(/\s+/)[0];
    const anotar = (i) => { // escreve a resposta na ficha, letra por letra, e acende a opção escolhida
      const alvo = linhas[i], texto = campos[i].value.trim();
      for (const b of passos[i].querySelectorAll('.opcoes button')) b.setAttribute('aria-pressed', b.textContent === texto);
      clearInterval(alvo.relogio);
      if (calmo) { alvo.textContent = texto; return; }
      let k = 0; alvo.textContent = '';
      alvo.relogio = setInterval(() => { alvo.textContent = texto.slice(0, ++k); if (k >= texto.length) clearInterval(alvo.relogio); }, 22);
    };
    falta = () => campos.findIndex((c) => !c.value.trim());
    ir = (k, foco) => {
      n = Math.max(0, Math.min(total, k));
      passos.forEach((p, i) => p.classList.toggle('ativo', i === n));
      fim.classList.toggle('ativo', n === total);
      [...prog.children].forEach((b, i) => b.classList.toggle('cheia', i < n));
      volta.hidden = n === 0;
      segue.hidden = n === total || (campos[n].tagName === 'SELECT' && !campos[n].value);
      ficha.classList.toggle('pronta', n === total && falta() < 0);
      passos[1].querySelector('.q').textContent = nome() ? `Prazer, ${nome()}. ${perguntas[1]}` : perguntas[1];
      fim.querySelector('.q').textContent = nome() ? `Pronto, ${nome()}. Agora é só enviar.` : 'Pronto. Agora é só enviar.';
      if (!foco) return;
      const alvo = n === total ? fim.querySelector('button') : campos[n].tagName === 'SELECT' ? passos[n].querySelector('[aria-pressed=true]') || passos[n].querySelector('button') : campos[n];
      alvo.focus({ preventScroll: true });
    };
    const avancar = () => {
      const p = passos[n], c = campos[n];
      if (c.value.trim()) { anotar(n); return ir(n + 1, true); }
      p.classList.remove('treme'); void p.offsetWidth; p.classList.add('treme'); (c.tagName === 'SELECT' ? p.querySelector('button') : c).focus({ preventScroll: true });
    };
    fim.append(cria('span', 'q', ''), fila.querySelector('[type=submit]'));
    palco.append(...passos, fim); nav.append(volta, segue);
    fila.prepend(prog, palco, nav); fila.after(ficha);
    fila.classList.add('conversa'); fila.noValidate = true;
    palco.addEventListener('click', (e) => {
      const b = e.target.closest('.opcoes button'); if (!b) return;
      e.preventDefault(); // o botão fica dentro do rótulo: sem isto, o clique também iria para o campo escondido
      const i = passos.indexOf(b.closest('label'));
      campos[i].value = b.textContent; anotar(i);
      setTimeout(() => { if (n === i) ir(i + 1, true); }, 260);
    });
    palco.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); avancar(); } });
    segue.addEventListener('click', avancar);
    volta.addEventListener('click', () => ir(n - 1, true));
    // as frases da capa já chegam com a resposta marcada
    for (const a of document.querySelectorAll('.dor')) a.addEventListener('click', () => {
      const i = campos.findIndex((c) => c.dataset.rotulo === a.dataset.campo);
      if (i >= 0) { campos[i].value = a.dataset.valor; anotar(i); ir(n); }
    });
    ir(0);
  }

  // ---------- capa: a palavra do título troca, e a arte acompanha o mouse e a rolagem
  const gira = $('gira'), capa = document.querySelector('.capa');
  if (gira && !calmo) {
    const palavras = gira.dataset.palavras.split(','); let i = 0;
    setInterval(() => {
      gira.classList.add('troca');
      setTimeout(() => { gira.textContent = palavras[i = (i + 1) % palavras.length]; gira.classList.remove('troca'); }, 380);
    }, 2600);
  }
  if (capa && !calmo) {
    // cada objeto tem uma profundidade: os de perto andam mais com o mouse e fogem dele; a luz e o robô acompanham
    const objs = [...capa.querySelectorAll('.obj')].map((el) => ({ el, d: el.classList.contains('perto') ? 1 : el.classList.contains('meio') ? .6 : .28, x: 0, y: 0, cx: 0, cy: 0 }));
    let mx = 0, my = 0, px = -9999, py = 0, lx = innerWidth * .72, ly = 300, rodando = false, r = capa.getBoundingClientRect();
    const medir = () => { r = capa.getBoundingClientRect(); for (const o of objs) { const b = o.el.getBoundingClientRect(); o.cx = b.left - r.left + b.width / 2 - o.x; o.cy = b.top - r.top + b.height / 2 - o.y; } };
    const passo = () => {
      let mexeu = false; const sy = Math.min(scrollY, 900);
      for (const o of objs) {
        let tx = -mx * 34 * o.d, ty = -my * 24 * o.d - sy * .12 * o.d;
        const dx = o.cx + tx - px, dy = o.cy + ty - py, dist = Math.hypot(dx, dy) || 1;
        if (dist < 240) { const f = (1 - dist / 240) * 70 * o.d; tx += dx / dist * f; ty += dy / dist * f; }
        o.x += (tx - o.x) * .09; o.y += (ty - o.y) * .09;
        if (Math.abs(tx - o.x) + Math.abs(ty - o.y) > .2) mexeu = true;
        o.el.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0)`;
      }
      if (px > -9000) { lx += (px - lx) * .07; ly += (py - ly) * .07; if (Math.abs(px - lx) + Math.abs(py - ly) > .5) mexeu = true; }
      capa.style.cssText = `--mx:${mx.toFixed(3)};--my:${my.toFixed(3)};--sy:${sy};--lx:${lx.toFixed(0)}px;--ly:${ly.toFixed(0)}px`;
      rodando = mexeu; if (mexeu) requestAnimationFrame(passo);
    };
    const pedir = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
    capa.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX - r.left; py = e.clientY - r.top; mx = px / r.width * 2 - 1; my = py / r.height * 2 - 1; pedir();
    });
    capa.addEventListener('pointerleave', () => { px = -9999; mx = my = 0; pedir(); });
    addEventListener('scroll', () => { r = capa.getBoundingClientRect(); pedir(); }, { passive: true });
    addEventListener('resize', medir); addEventListener('load', medir); medir();
  }

  // ---------- ao chegar na tela: os títulos entram e os números do placar contam até o valor
  if (temOlho && !calmo) {
    const aoVer = (alvos, fazer, parte) => {
      const olho = new IntersectionObserver((v) => { for (const i of v) if (i.isIntersecting) { olho.unobserve(i.target); fazer(i.target); } }, { threshold: parte });
      for (const a of alvos) olho.observe(a);
    };
    document.documentElement.classList.add('anima');
    aoVer(document.querySelectorAll('h2'), (h) => h.classList.add('visto'), .35);
    aoVer(document.querySelectorAll('[data-ate]'), (el) => {
      const ate = +el.dataset.ate, t0 = performance.now();
      const quadro = (t) => { const k = Math.min(1, (t - t0) / 1500); el.textContent = Math.round(ate * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(quadro); };
      requestAnimationFrame(quadro);
    }, .6);
  }

  // ---------- barra do celular: some quando já existe um convite na tela, na abertura e nos passos
  if (temOlho && $('barra')) {
    const vistos = new Set();
    const olho = new IntersectionObserver((v) => {
      for (const i of v) i.isIntersecting ? vistos.add(i.target) : vistos.delete(i.target);
      $('barra').classList.toggle('mostra', vistos.size === 0);
    });
    for (const alvo of [document.querySelector('.capa'), trilho, document.querySelector('footer'), ...document.querySelectorAll('.compara,main .grande,.fila-form,.ingresso')]) olho.observe(alvo);
  }
}
