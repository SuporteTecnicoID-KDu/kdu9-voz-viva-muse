(function () {
  'use strict';

  // v1.6.3: ao abrir/recarregar, a conversa ainda está nascendo na tela e
  // os botões antigos chegam depois da primeira varredura — eram tratados
  // como novos e tocavam todos. Agora há uma fase de assentamento: tudo
  // que aparece nela é marcado como antigo. Só arma depois que a página
  // para de trazer botões (ou quando a pessoa envia uma mensagem).
  // v1.6: confirmação no botão certo. A v1.5 olhava qualquer Pausar da
  // página e a fila travava esperando; agora segue o rótulo do próprio
  // botão clicado, com teto de espera.
  // Agora: espera o botão assentar, clica, confirma o Pausar aparecer,
  // espera terminar, e só então vai para o próximo. Sem Pausar em 2,5 s,
  // tenta de novo (até 3 cliques) antes de desistir daquele áudio.
  var PREFIX = '[KDu9 Ponte]';
  var seen = new WeakSet();
  var queue = [];
  var busy = false;
  var armed = false;
  var bornAt = Date.now();
  var lastFreshAt = Date.now();

  function log() {
    console.log.apply(console, [PREFIX].concat(Array.prototype.slice.call(arguments)));
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function playButtons() {
    return Array.prototype.slice.call(document.querySelectorAll('button[aria-label="Reproduzir"]'));
  }
  function isPlaying() {
    var btns = document.querySelectorAll('button[aria-label]');
    for (var i = 0; i < btns.length; i++) {
      if (/pausar|pause/i.test(btns[i].getAttribute('aria-label') || '')) return true;
    }
    return false;
  }
  async function waitFor(cond, timeoutMs) {
    var t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      if (cond()) return true;
      await sleep(250);
    }
    return cond();
  }

  async function playOne(btn) {
    await sleep(700); // botão assentar / áudio carregar
    for (var attempt = 1; attempt <= 3; attempt++) {
      if (!btn.isConnected) { log('botão saiu do DOM, pulando'); return; }
      if (btn.getAttribute('aria-label') !== 'Reproduzir') { log('botão já não é Reproduzir, pulando'); return; }
      log('clicando (tentativa ' + attempt + ') | fila:', queue.length);
      btn.click();
      var started = await waitFor(function () {
        return /pausar|pause/i.test(btn.getAttribute('aria-label') || '');
      }, 2500);
      if (started) {
        log('tocando confirmado no botão, esperando terminar');
        var ended = await waitFor(function () {
          return !btn.isConnected || (btn.getAttribute('aria-label') === 'Reproduzir' && !isPlaying());
        }, 3 * 60 * 1000);
        log(ended ? 'terminou' : 'teto de espera atingido, liberando a fila');
        return;
      }
      log('sem confirmação de reprodução');
      await sleep(800);
    }
    log('desisti deste áudio após 3 tentativas');
  }

  async function pump() {
    if (busy) return;
    busy = true;
    while (queue.length > 0) {
      var btn = queue.shift();
      try { await playOne(btn); } catch (e) { log('erro:', e && e.message); }
      await sleep(400);
    }
    busy = false;
  }

  function nearBottom(b) {
    // Resposta nova nasce no fim da conversa, perto da parte visível.
    // Botão antigo que surge ao rolar para cima nasce longe, acima.
    var r = b.getBoundingClientRect();
    return r.top < window.innerHeight * 1.5 && r.bottom > -window.innerHeight;
  }

  function scan() {
    var btns = playButtons();
    var fresh = [];
    btns.forEach(function (b) {
      if (!seen.has(b)) { seen.add(b); fresh.push(b); }
    });
    if (!fresh.length) return;
    lastFreshAt = Date.now();
    if (!armed) { log('assentando; antigos ignorados:', fresh.length); return; }
    var novos = fresh.filter(nearBottom);
    if (novos.length < fresh.length) log('antigos fora da vista ignorados:', fresh.length - novos.length);
    if (novos.length) {
      novos.forEach(function (b) { queue.push(b); });
      log('novos na fila:', novos.length, '| total:', queue.length);
      pump();
    }
  }

  function arm(why) {
    if (armed) return;
    scan(); // marca tudo que já existe como antigo antes de armar
    armed = true;
    log('armada (' + why + '); só resposta nova toca');
  }

  // Arma quando a página assenta: pelo menos 6 s de vida e 3 s sem
  // botão novo chegando. Teto de 30 s para nunca ficar desarmada.
  var armTimer = setInterval(function () {
    var now = Date.now();
    if ((now - bornAt >= 6000 && now - lastFreshAt >= 3000) || now - bornAt >= 30000) {
      clearInterval(armTimer);
      arm('página assentou');
    }
  }, 500);

  // Se a pessoa enviar mensagem antes de assentar, arma na hora:
  // a próxima fala que nascer é resposta nova. Não lê conteúdo nenhum.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) arm('mensagem enviada');
  }, true);

  scan();
  new MutationObserver(function () { scan(false); }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label']
  });
})();
