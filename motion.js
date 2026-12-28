(function(){
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Film(el, opt){
    this.el = el; this.opt = opt; this.t = 0; this.last = 0; this.seen = false; this.paused = false; this.raf = 0;
    this.steps = opt.steps || []; this.length = opt.length; this.done = {};
    this.button = opt.button || null;
    var me = this;
    this.frame = function(now){ me.tick(now); };
    if (still){ this.end(); if (this.button) this.button.hidden = true; return; }
    if (this.button){
      this.button.hidden = false;
      this.button.addEventListener('click', function(){ me.setPaused(!me.paused); });
    }
    el.classList.add('film-on');
    this.reset();
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ var e = es[es.length - 1], h = e.rootBounds ? e.rootBounds.height : window.innerHeight; me.seen = e.isIntersecting && (e.intersectionRatio >= .25 || e.intersectionRect.height > h*.33); me.wake(); }, { threshold: [0, .04, .08, .12, .16, .2, .25] }).observe(el);
    } else { this.seen = true; }
    document.addEventListener('visibilitychange', function(){ me.wake(); });
    this.wake();
  }
  Film.prototype.running = function(){ return this.seen && !this.paused && !this.holding && !document.hidden; };
  Film.prototype.wake = function(){
    var on = this.running();
    this.el.classList.toggle('film-held', !on);
    if (on && !this.raf){ this.last = 0; this.raf = requestAnimationFrame(this.frame); }
  };
  Film.prototype.setPaused = function(v){
    this.paused = v; this.button.setAttribute('aria-pressed', v ? 'true' : 'false'); this.wake();
  };
  Film.prototype.tick = function(now){
    this.raf = 0;
    if (!this.running()) return;
    var dt = this.last ? Math.min(.1, (now - this.last) / 1000) : 0;
    this.last = now; this.t += dt;
    if (this.t >= this.length){ this.t = 0; this.reset(); }
    this.apply();
    this.raf = requestAnimationFrame(this.frame);
  };
  Film.prototype.apply = function(){
    for (var i = 0; i < this.steps.length; i++){
      var s = this.steps[i];
      if (!this.done[s[0]] && this.t >= s[1]){ this.done[s[0]] = 1; this.el.classList.add('at-' + s[0]); }
    }
    if (this.opt.draw) this.opt.draw(this.t);
  };
  Film.prototype.reset = function(){
    var el = this.el;
    this.done = {};
    el.classList.add('film-cut');
    this.steps.forEach(function(s){ el.classList.remove('at-' + s[0]); });
    void el.offsetWidth;
    el.classList.remove('film-cut');
  };
  Film.prototype.end = function(){
    var el = this.el;
    el.classList.add('film-still');
    this.steps.forEach(function(s){ el.classList.add('at-' + s[0]); });
    if (this.opt.draw) this.opt.draw(this.opt.still === undefined ? this.length - .01 : this.opt.still);
  };
  Film.prototype.show = function(t){
    this.paused = true; this.reset(); this.t = t; this.apply();
  };

  var M = window.MSETMotion = {
    films: [],
    still: still,
    make: function(el, opt){ var f = new Film(el, opt); M.films.push(f); return f; },
    steps: function(text){
      return (text || '').trim().split(/\s+/).filter(Boolean).map(function(p){ var q = p.split(':'); return [q[0], parseFloat(q[1])]; });
    }
  };

  function settle(){
    [].forEach.call(document.querySelectorAll('.world'), function(el){ if (!el.classList.contains('world-on')) el.classList.add('world-off'); });
    document.documentElement.classList.remove('world-wait');
  }

  function mapButton(b){
    var box = b.parentNode, held = false;
    function film(){ return M.films.filter(function(f){ return f.el === box; })[0]; }
    function show(v){
      var f = film();
      if (v === box.classList.contains('show-map')) return;
      if (f && !still){ if (v){ held = f.paused; f.setPaused(true); } else if (!held) f.setPaused(false); }
      box.classList.toggle('show-map', v); b.setAttribute('aria-pressed', v ? 'true' : 'false');
    }
    b.addEventListener('click', function(){ show(!box.classList.contains('show-map')); });
    [].forEach.call(box.querySelectorAll('.world-steps button'), function(e){ e.addEventListener('click', function(){ held = false; show(false); }); });
  }

  function start(){
    [].forEach.call(document.querySelectorAll('[data-map-button]'), mapButton);
    settle();
    [].forEach.call(document.querySelectorAll('[data-film-loop]'), function(el){
      if (el.hasAttribute('data-film-own') || el.classList.contains('world-on')) return;
      M.make(el, {
        steps: M.steps(el.getAttribute('data-steps')),
        length: parseFloat(el.getAttribute('data-film-loop')),
        button: el.parentNode.querySelector('.film-button')
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
