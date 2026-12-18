(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  /* Vídeos: tocam sozinhos, sem som, só quando estão na tela.
     Cada um tem um botão de pausar; uma pausa da pessoa é respeitada. */
  var players = Array.prototype.slice.call(document.querySelectorAll('.phone-screen'));

  function setButton(btn, paused){
    btn.classList.toggle('is-paused', paused);
    btn.setAttribute('aria-label', paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
  }

  players.forEach(function(screen){
    var video = screen.querySelector('video');
    var btn = screen.querySelector('.vid-toggle');
    if (!video || !btn) return;
    video.muted = true;

    if (reduceMotion) video.dataset.userPaused = '1';
    setButton(btn, true);

    video.addEventListener('play', function(){ setButton(btn, false); });
    video.addEventListener('pause', function(){ setButton(btn, true); });

    btn.addEventListener('click', function(){
      if (video.paused) {
        delete video.dataset.userPaused;
        video.play();
      } else {
        video.dataset.userPaused = '1';
        video.pause();
      }
    });
  });

  var videos = players.map(function(s){ return s.querySelector('video'); }).filter(Boolean);

  if (canObserve) {
    var videoObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        var v = entry.target;
        if (entry.isIntersecting) {
          if (!v.dataset.userPaused) {
            var p = v.play();
            if (p && p.catch) p.catch(function(){});
          }
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    videos.forEach(function(v){ videoObserver.observe(v); });
  } else if (!reduceMotion) {
    videos.forEach(function(v){ v.play(); });
  }

  /* Fundo do fechamento: decorativo, parado para quem pede menos movimento. */
  var ambient = document.querySelector('.closing-bg');
  if (ambient && reduceMotion) {
    ambient.removeAttribute('autoplay');
    ambient.pause();
  }

  /* ---------- Animações de rolagem ---------- */
  if (canObserve && !reduceMotion) {
    document.documentElement.classList.add('motion');

    function qsa(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); }

    /* 1. Entradas: cada bloco sobe e aparece ao chegar na tela.
          Grupos (true) entram em sequência, um depois do outro. */
    var groups = [
      ['.motivos-intro .kicker-title'],
      ['#motivos .section-title'],
      ['.bento .tile', true],
      ['.cert'],
      ['.videos-head > *', true],
      ['.reel', true],
      ['#atendimento .section-title'],
      ['.steps .step', true],
      ['#duvidas .section-title'],
      ['.faq details', true]
    ];
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        /* no celular os vídeos ficam num carrossel lateral: entram todos juntos */
        var batch = entry.target.classList.contains('reel') ? qsa('.reel') : [entry.target];
        batch.forEach(function(el){
          el.classList.add('is-in');
          revealObserver.unobserve(el);
        });
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    groups.forEach(function(g){
      qsa(g[0]).forEach(function(el, i){
        el.classList.add('rv');
        if (g[1]) el.style.setProperty('--i', i);
        revealObserver.observe(el);
      });
    });

    /* 2. Lista grande: as frases passam de bege para vinho conforme a rolagem. */
    var bigList = document.querySelector('.big-list');
    var bigParts = [];
    if (bigList) {
      var parts = bigList.textContent.trim().split(/(?<=\.)\s+/);
      bigList.textContent = '';
      parts.forEach(function(t, i){
        var s = document.createElement('span');
        s.className = 'bl-s';
        s.textContent = t;
        bigList.appendChild(s);
        if (i < parts.length - 1) bigList.appendChild(document.createTextNode(' '));
        bigParts.push(s);
      });
    }

    var closing = document.querySelector('.closing');
    var heroPhoto = document.querySelector('.hero-photo');
    var ticking = false;

    function clamp01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }

    function onScroll(){
      ticking = false;
      var vh = window.innerHeight;

      if (bigList) {
        var r = bigList.getBoundingClientRect();
        var p = clamp01((vh * 0.85 - r.top) / (r.height + vh * 0.3));
        var lit = Math.round(p * bigParts.length);
        bigParts.forEach(function(s, i){ s.classList.toggle('on', i < lit); });
      }

      /* 3. Fechamento: o painel cresce até o tamanho cheio ao entrar na tela. */
      if (closing) {
        var c = closing.getBoundingClientRect();
        var q = clamp01((vh - c.top) / (vh * 0.7));
        closing.style.setProperty('--cl-scale', (0.9 + 0.1 * q).toFixed(4));
      }

      /* 4. Foto do topo: desce um pouco mais devagar que a página. */
      if (heroPhoto && window.scrollY < vh * 1.2) {
        heroPhoto.style.setProperty('--hp-y', (window.scrollY * 0.12).toFixed(1) + 'px');
      }
    }
    function requestTick(){
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick);
    onScroll();
  }

  /* Capítulo escuro: cada frase acende quando chega ao centro da tela. */
  var lines = document.querySelectorAll('.chapter-text .lit');
  if (!canObserve || reduceMotion) {
    Array.prototype.forEach.call(lines, function(l){ l.classList.add('is-lit'); });
    return;
  }
  var lineObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting) {
        entry.target.classList.add('is-lit');
        lineObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -38% 0px', threshold: 0 });
  Array.prototype.forEach.call(lines, function(l){ lineObserver.observe(l); });
})();
