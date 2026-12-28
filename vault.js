(function(){
  var box = document.getElementById('vaultFilm'), cv = document.getElementById('vaultScene');
  if (!box || !cv || !window.MSETMotion) return;
  var g = cv.getContext('2d'); if (!g) return;
  var LOOP = 17;
  var C = { ink:'#0A1628', white:'#F5F3ED', sage:'#ECE8DB', sage2:'#D9D3BF', left:'#CCC4B1', right:'#A9A28F', inL:'#5E5A4E', inR:'#4B483F',
            forest:'#1B4A22', em:'#5BA364', emB:'#7EC389', glow:'#9BD7A4', deep:'#3B7D44', amber:'#E5B35C', muted:'#6B7F94' };
  var W = 0, H = 0, dpr = 1, U = 60, OX = 0, OY = 0;

  function cl(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
  function pr(t, a, b){ return cl((t - a) / (b - a)); }
  function io(x){ return x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3)/2; }
  function out(x){ return 1 - Math.pow(1 - x, 3); }
  function mix(a, b, k){ return a + (b - a)*k; }
  function mv(a, b, k){ return [mix(a[0],b[0],k), mix(a[1],b[1],k), mix(a[2],b[2],k)]; }
  function rgba(hex, a){ var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n>>16) + ',' + (n>>8&255) + ',' + (n&255) + ',' + a + ')'; }

  var cy, sy, cp, sp;
  function camera(yaw, pitch){ cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch); }
  function P(v){
    var r = v[0]*cy - v[2]*sy, f = v[0]*sy + v[2]*cy;
    return [OX + U*r, OY - U*(v[1]*cp - f*sp)];
  }
  function camPoint(r, u, f){
    return [ r*cy + (f*cp - u*sp)*sy, u*cp + f*sp, -r*sy + (f*cp - u*sp)*cy ];
  }
  function poly(pts, fill, a){
    g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = fill; g.beginPath();
    pts.forEach(function(p, i){ var q = P(p); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
    g.closePath(); g.fill();
    g.strokeStyle = fill; g.lineWidth = .8; g.stroke(); g.globalAlpha = 1;
  }
  function edge(a, b, col, w, dash, al){
    var p = P(a), q = P(b);
    g.globalAlpha = al === undefined ? 1 : al; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round';
    g.setLineDash(dash || []); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  }
  function onPlane(o, r, d, fn){
    var a = P(o), b = P([o[0]+r[0], o[1]+r[1], o[2]+r[2]]), c = P([o[0]+d[0], o[1]+d[1], o[2]+d[2]]);
    g.save(); g.transform(b[0]-a[0], b[1]-a[1], c[0]-a[0], c[1]-a[1], a[0], a[1]); fn(); g.restore();
  }

  var ROWS = [[.34,.2],[.27,.16],[.38,.12],[.3,.2],[.24,.17]];
  var SIGN = [[.12,1.09],[.16,.98],[.2,1.12],[.235,1.0],[.26,1.1],[.31,1.03],[.34,1.1],[.4,1.05],[.44,1.09],[.52,1.02],[.6,1.07]];
  function rr(x, y, w, h, r){
    g.beginPath(); g.moveTo(x+r, y); g.arcTo(x+w, y, x+w, y+h, r); g.arcTo(x+w, y+h, x, y+h, r); g.arcTo(x, y+h, x, y, r); g.arcTo(x, y, x+w, y, r); g.closePath();
  }
  function tick(x, y, s, k, col){
    if (k <= 0) return;
    g.strokeStyle = col; g.lineWidth = s*.24; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    var a = cl(k*2.4), b = cl((k - .42)/.58);
    g.moveTo(x - s*.5, y); g.lineTo(x - s*.5 + s*.35*a, y + s*.38*a);
    if (b > 0) g.lineTo(x - s*.15 + s*.7*b, y + s*.38 - s*.8*b);
    g.stroke();
  }
  function record(t){
    var i, y, scan = pr(t, 2.1, 4.5), fixed = pr(t, 5.5, 6.0), sign = pr(t, 6.7, 8.0), sealed = pr(t, 8.0, 8.5);
    g.fillStyle = '#FBFAF6'; rr(0, 0, 1, 1.32, .05); g.fill();
    g.strokeStyle = rgba(C.ink, .16); g.lineWidth = .008; g.stroke();
    g.fillStyle = C.forest; rr(.09, .09, .13, .13, .03); g.fill();
    g.fillStyle = C.glow; g.beginPath(); g.moveTo(.155,.115); g.lineTo(.195,.155); g.lineTo(.155,.195); g.lineTo(.115,.155); g.fill();
    g.fillStyle = C.ink; g.font = '600 .105px "JetBrains Mono", monospace'; g.textBaseline = 'middle'; g.fillText('BR-2389', .27, .16);
    g.fillStyle = rgba(C.ink, .12); g.fillRect(.09, .29, .82, .008);
    for (i = 0; i < 5; i++){
      y = .385 + i*.118;
      var here = cl((scan*1.16 - (y - .3)/.9)*7), warn = i === 3;
      if (warn && here > 0){
        g.fillStyle = rgba(fixed < 1 ? C.amber : C.em, (fixed < 1 ? .26 : .14)*here); rr(.065, y - .052, .87, .104, .02); g.fill();
      }
      g.fillStyle = rgba(C.ink, .3); rr(.1, y - .017, ROWS[i][0], .034, .017); g.fill();
      g.fillStyle = warn && here > 0 && fixed < .5 ? '#A86E12' : rgba(C.ink, .72); rr(.54, y - .017, ROWS[i][1], .034, .017); g.fill();
      if (!warn) tick(.865, y, .06, here, C.deep);
      else {
        if (fixed < 1 && here > 0){
          var beat = 1 + .1*Math.sin(t*7);
          g.fillStyle = '#C98A22'; g.globalAlpha = here*(1 - fixed); g.beginPath(); g.arc(.865, y, .036*beat, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.fillRect(.859, y - .021, .012, .025); g.fillRect(.859, y + .011, .012, .012); g.globalAlpha = 1;
        }
        tick(.865, y, .06, fixed, C.deep);
      }
    }
    if (scan > 0 && scan < 1){
      y = .28 + scan*.78;
      var gr = g.createLinearGradient(0, y - .2, 0, y); gr.addColorStop(0, rgba(C.emB, 0)); gr.addColorStop(1, rgba(C.emB, .34));
      g.fillStyle = gr; g.fillRect(0, Math.max(.02, y - .2), 1, Math.min(.2, y - .02));
      g.fillStyle = C.em; g.fillRect(-.03, y - .006, 1.06, .012);
    }
    g.fillStyle = rgba(C.ink, .28); g.fillRect(.1, 1.17, .55, .007);
    if (sign > 0){
      var n = SIGN.length - 1, f = sign*n, m = Math.floor(f); g.strokeStyle = '#1D3F8A'; g.lineWidth = .02; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(SIGN[0][0], SIGN[0][1]);
      for (i = 1; i <= Math.min(n, m + 1); i++){
        var q = SIGN[i], z = SIGN[i-1], k = i <= m ? 1 : f - m;
        g.quadraticCurveTo(mix(z[0], mix(z[0], q[0], .5) + .012, k), mix(z[1], mix(z[1], q[1], .5) - .02, k), mix(z[0], q[0], k), mix(z[1], q[1], k));
      }
      g.stroke();
    }
    if (sealed > 0){
      var s = mix(1.7, 1, out(sealed)); g.save(); g.translate(.81, 1.12); g.scale(s, s); g.globalAlpha = sealed;
      g.fillStyle = C.em; g.beginPath(); g.arc(0, 0, .085, 0, 7); g.fill();
      g.strokeStyle = C.glow; g.lineWidth = .012; g.beginPath(); g.arc(0, 0, .067, 0, 7); g.stroke(); tick(0, 0, .075, 1, '#fff'); g.restore();
    }
  }

  function recordAt(t, yaw, pitch){
    var come = out(pr(t, .2, 1.7)), up = io(pr(t, 9.0, 10.5)), down = io(pr(t, 10.4, 12.0));
    var read = camPoint(mix(-2.75, -1.5, come), .1 + .035*Math.sin(t*1.5), 2.2);
    var top = [0, 2.05, 0], home = [0, -.02, 0];
    var pos = mv(read, top, up); pos[1] += Math.sin(up*Math.PI)*.35; pos = mv(pos, home, down);
    return { pos: pos, yaw: mix(yaw - .2, 0, up), pitch: mix(pitch*.72, 0, up), size: mix(mix(1.66, .84, up), .66, down), alpha: come, front: up < .62 };
  }
  function drawRecord(t, d){
    if (d.alpha <= 0) return;
    var a = Math.sin(d.yaw), b = Math.cos(d.yaw), c = Math.cos(d.pitch), s = Math.sin(d.pitch), z = d.size, h = 1.32*z;
    var r = [b, 0, -a], u = [-s*a, c, -s*b];
    var o = [0,1,2].map(function(i){ return d.pos[i] - r[i]*z/2 + u[i]*h/2; });
    var right = r.map(function(v){ return v*z; }), dn = u.map(function(v){ return -v*z; });
    if (d.front){
      g.save(); g.globalAlpha = .34*d.alpha; g.shadowColor = '#000'; g.shadowBlur = U*.35; g.shadowOffsetY = U*.18*dpr;
      onPlane(o, right, dn, function(){ g.fillStyle = C.ink; rr(.03, .03, .94, 1.26, .05); g.fill(); }); g.restore();
    }
    g.save(); g.globalAlpha = d.alpha; onPlane(o, right, dn, function(){ record(t); }); g.restore();
  }

  var S = .5, R = 1;
  function flap(side, open){
    var a = open*2.05, y = S + Math.sin(a)*S, z = side*(S - Math.cos(a)*S);
    return [[-S, S, side*S], [S, S, side*S], [S, y, z], [-S, y, z]];
  }
  function lines(from, to, k){ return mv(from, to, k); }
  function frame(t){
    var yaw = Math.PI/4 + .1*Math.sin(t/LOOP*Math.PI*2), pitch = .6155 + .035*Math.sin(t/LOOP*Math.PI*4);
    camera(yaw, pitch);
    OX = W*mix(mix(.5, .62, io(pr(t, 0, 1.6))), .5, io(pr(t, 11.6, 13.4)));
    var fade = 1 - pr(t, LOOP - .7, LOOP - .05);
    var open = io(pr(t, 8.7, 9.8)) - io(pr(t, 12.0, 12.9)), lock = io(pr(t, 13.0, 13.5)), run = pr(t, 13.3, 14.9), lit = lock*fade;
    var d = recordAt(t, yaw, pitch), w = Math.max(2.2, U*.052);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);

    var m = P([0, -R, 0]), rg = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], U*2.1);
    rg.addColorStop(0, rgba(C.em, .16 + .2*lit)); rg.addColorStop(1, rgba(C.em, 0)); g.save(); g.translate(0, m[1]*.62); g.scale(1, .38); g.fillStyle = rg; g.fillRect(0, m[1] - U*3, W, U*6); g.restore();
    [1.35, 1.75].forEach(function(q, i){
      var c = [[-q,-R,-q],[q,-R,-q],[q,-R,q],[-q,-R,q]];
      for (var e = 0; e < 4; e++) edge(c[e], c[(e+1)%4], C.white, 1, null, i ? .05 : .09);
    });

    var B = [-R,-R,-R]; edge(B, [R,-R,-R], C.white, w*.7, [U*.09, U*.1], .28); edge(B, [-R,-R,R], C.white, w*.7, [U*.09, U*.1], .28); edge(B, [-R,R,-R], C.white, w*.7, [U*.09, U*.1], .28);
    edge([-R,R,-R], [R,R,-R], C.white, w, null, .82); edge([-R,R,-R], [-R,R,R], C.white, w, null, .82);

    if (open > .001){
      poly([[-S,S,-S],[S,S,-S],[S,-S,-S],[-S,-S,-S]], C.inL); poly([[-S,S,-S],[-S,S,S],[-S,-S,S],[-S,-S,-S]], C.inR); poly([[-S,-S,-S],[S,-S,-S],[S,-S,S],[-S,-S,S]], '#3A382F');
      if (open > .3){ var ig = P([0, 0, 0]), q = g.createRadialGradient(ig[0], ig[1], 0, ig[0], ig[1], U*.95); q.addColorStop(0, rgba(C.emB, .38*open)); q.addColorStop(1, rgba(C.emB, 0)); g.fillStyle = q; g.fillRect(ig[0] - U, ig[1] - U, U*2, U*2); }
      poly(flap(-1, open), open > .5 ? '#BDB6A3' : C.sage);
    }
    if (!d.front && open > .001) drawRecord(t, d);
    poly([[-S,S,S],[S,S,S],[S,-S,S],[-S,-S,S]], C.left);
    poly([[S,S,S],[S,S,-S],[S,-S,-S],[S,-S,S]], C.right);
    if (open > .001){ poly(flap(1, open), open > .5 ? C.sage2 : C.white); }
    else { poly([[-S,S,-S],[S,S,-S],[S,S,S],[-S,S,S]], C.white); }
    if (open < .02){ edge([-S,S,0],[S,S,0], C.ink, 1, null, .16*(1 - lock)); }

    onPlane([S, S, S], [0,0,-2*S], [0,-2*S,0], function(){
      g.translate(.5, .5);
      if (lit > 0){ var kg = g.createRadialGradient(0,0,0,0,0,.42); kg.addColorStop(0, rgba(C.glow, .75*lit)); kg.addColorStop(1, rgba(C.glow, 0)); g.fillStyle = kg; g.fillRect(-.45,-.45,.9,.9); }
      g.fillStyle = lit > .5 ? '#2F8A3C' : C.forest; g.beginPath(); g.arc(0, -.05, .098, 0, 7); g.fill();
      g.save(); g.translate(0, -.05); g.rotate(lock*fade*Math.PI/2); g.fillRect(-.038, 0, .076, .25); g.restore();
      if (lit > 0){ g.fillStyle = rgba('#FFFFFF', .85*lit); g.beginPath(); g.arc(0, -.05, .034, 0, 7); g.fill(); }
    });

    var F = [[[-R,R,R],[R,R,R]],[[R,R,-R],[R,R,R]],[[-R,R,R],[-R,-R,R]],[[R,R,-R],[R,-R,-R]],[[-R,-R,R],[R,-R,R]],[[R,-R,-R],[R,-R,R]]];
    if (!d.front && open <= .001 && t < 9.2) drawRecord(t, d);
    F.forEach(function(e){ edge(e[0], e[1], C.white, w); });
    edge([R,-S*.98,R], [R,-R,R], C.white, w);

    if (run > 0 && fade > 0){
      var up1 = cl(run*3), up2 = cl(run*3 - 1), up3 = cl(run*3 - 2), gw = w*1.05, q1 = .95*fade*(1 - .45*pr(t, 15, 16));
      g.save(); g.shadowColor = C.emB; g.shadowBlur = U*.22*dpr;
      [[[R,-R,R],[-R,-R,R],up1],[[R,-R,R],[R,-R,-R],up1],[[-R,-R,R],[-R,R,R],up2],[[R,-R,-R],[R,R,-R],up2],[[-R,R,R],[R,R,R],up3],[[R,R,-R],[R,R,R],up3],[[-R,R,R],[-R,R,-R],up3],[[R,R,-R],[-R,R,-R],up3]]
        .forEach(function(e){ if (e[2] > 0) edge(e[0], lines(e[0], e[1], e[2]), C.emB, gw, null, q1); });
      g.restore();
    }
    if (d.front) drawRecord(t, d);

    var lap = io(pr(t, 13.4, 16.0)), an = -.35 + lap*Math.PI*2, sat = camPoint(Math.cos(an)*1.62 - .02, 1.12 + Math.sin(an)*.55 + .05*Math.sin(t*1.3), Math.sin(an) > .1 ? -2 : 2), s = .17;
    poly([[-s,s,-s],[s,s,-s],[s,s,s],[-s,s,s]].map(add), C.glow); poly([[-s,s,s],[s,s,s],[s,-s,s],[-s,-s,s]].map(add), C.emB); poly([[s,s,s],[s,s,-s],[s,-s,-s],[s,-s,s]].map(add), C.deep);
    function add(v){ return [v[0]+sat[0], v[1]+sat[1], v[2]+sat[2]]; }
  }

  function size(){
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
    U = Math.min(W/5.05, H/4.1); OY = H*.55;
  }
  size();
  var film = window.MSETMotion.make(box, {
    steps: window.MSETMotion.steps(box.getAttribute('data-steps')), length: LOOP, still: 15.2,
    button: document.getElementById('vaultButton'), draw: frame
  });
  function again(){ size(); frame(window.MSETMotion.still ? 15.2 : film.t); }
  if ('ResizeObserver' in window) new ResizeObserver(again).observe(cv); else window.addEventListener('resize', again);
  if (document.fonts && document.fonts.load) document.fonts.load('600 12px "JetBrains Mono"').then(again, again);
})();
