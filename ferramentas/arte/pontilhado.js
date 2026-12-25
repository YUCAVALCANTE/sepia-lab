/* Sepia.lab: pranchas de espécimes em pontilhado, a técnica da ilustração científica (o volume é feito só de pontos de tinta).
   Cada peça entra em três folhas: tom (cinza, vira pontos), lavagem (cor de aquarela, clara) e traço (contorno a bico de pena).
   Roda no navegador (canvas); quem grava as imagens é ferramentas/arte/gerar_pranchas.cjs. */
(function () {
  'use strict';
  var TAU = Math.PI * 2, TINTA = [58, 34, 20];
  var AMB = '#E3B368', COR = '#D08A6C', PET = '#7FB5AC', MAR = '#F3E3C0', AZU = '#8FB4C6', OLI = '#B9B27C', ROS = '#DDA99A';
  function semente(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function n1(v) { return Math.round(v * 10) / 10; }
  function poli(p, fecha) { return 'M' + p.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + (fecha ? 'Z' : ''); }
  function curva(p, n) { // Catmull-Rom
    var o = [], m = p.length;
    for (var k = 0; k <= n; k++) { var t = k / n * (m - 1), i = Math.min(m - 2, Math.floor(t)), f = t - i, g = function (q) { return p[Math.max(0, Math.min(m - 1, q))]; }, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1].map(function (z) { return .5 * (2 * b[z] + (c[z] - a[z]) * f + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * f * f + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * f * f * f); })); }
    return o;
  }
  function el(x, y, a, b, r) { var p = []; r = r || 0; for (var i = 0; i < 60; i++) { var t = i / 60 * TAU, X = Math.cos(t) * a, Y = Math.sin(t) * (b || a); p.push([x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]); } return poli(p, true); }
  // tubo: contorno de largura variável em volta de uma linha
  function tubo(l, w) { var e = [], d = [], m = l.length; for (var i = 0; i < m; i++) { var a = l[Math.max(0, i - 1)], b = l[Math.min(m - 1, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]), q = w(i / (m - 1)); e.push([l[i][0] + Math.sin(g) * q, l[i][1] - Math.cos(g) * q]); d.push([l[i][0] - Math.sin(g) * q, l[i][1] + Math.cos(g) * q]); } return { d: poli(e.concat(d.slice().reverse()), true), e: e, f: d }; }

  function Prancha(W, H, k) {
    var self = this, mk = function () { var c = document.createElement('canvas'); c.width = W * k; c.height = H * k; var x = c.getContext('2d'); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; return x; };
    this.W = W; this.H = H; this.k = k; this.tom = mk(); this.cor = mk(); this.traco = mk(); this.luz = mk();
    this.tom.fillStyle = '#fff'; this.tom.fillRect(0, 0, W, H);
  }
  Prancha.prototype = {
    // tom: 0 papel, 1 tinta; s: força da sombra; r: largura da sombra; l: traço
    peca: function (d, o) {
      o = o || {}; var p = new Path2D(d), T = this.tom, r = o.r || 34, v = Math.round(255 * (1 - (o.tom === undefined ? .14 : o.tom)));
      T.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; T.fill(p);
      T.save(); T.clip(p); T.filter = 'blur(' + r * this.k * .34 + 'px)'; T.strokeStyle = 'rgba(0,0,0,' + (o.s === undefined ? .8 : o.s) + ')'; T.lineWidth = r; T.translate(-r * .3, -r * .34); T.stroke(p); T.restore(); T.filter = 'none';
      this.cor.fillStyle = o.cor || MAR; this.cor.fill(p); this.luz.save(); this.luz.globalCompositeOperation = 'destination-out'; this.luz.fill(p); this.luz.restore();
      var I = this.traco; I.save(); I.globalCompositeOperation = 'destination-out'; I.fill(p); I.restore();
      if (o.l !== 0) this.linha(d, o.l || 1.5);
      return this;
    },
    linha: function (d, w, a) { var I = this.traco; I.strokeStyle = 'rgba(' + TINTA + ',' + (a || 1) + ')'; I.lineWidth = w; I.stroke(new Path2D(d)); return this; },
    // mancha de tom por dentro de um contorno
    dentro: function (d, fn) { var p = new Path2D(d), t = this; [this.tom, this.cor, this.traco].forEach(function (c) { c.save(); c.clip(p); }); fn(this); [this.tom, this.cor, this.traco].forEach(function (c) { c.restore(); }); return t; },
    sombra: function (d, a, b, cor) { var T = this.tom; T.save(); T.filter = 'blur(' + (b || 0) * this.k + 'px)'; T.fillStyle = 'rgba(0,0,0,' + a + ')'; T.fill(new Path2D(d)); T.restore(); T.filter = 'none'; if (cor) { this.cor.fillStyle = cor; this.cor.fill(new Path2D(d)); } return this; },
    claro: function (d, a, b) { var T = this.tom; T.save(); T.filter = 'blur(' + (b || 0) * this.k + 'px)'; T.fillStyle = 'rgba(255,255,255,' + a + ')'; T.fill(new Path2D(d)); T.restore(); T.filter = 'none'; return this; },
    olho: function (x, y, r, cor) {
      this.peca(el(x, y, r * 1.25), { tom: .5, cor: MAR, s: .3, r: 6, l: 1.3 }).peca(el(x, y, r), { tom: .12, cor: cor || AMB, s: .5, r: r * .7, l: 1.4 });
      var I = this.traco; I.fillStyle = 'rgb(28,16,12)'; I.beginPath(); I.arc(x, y, r * .55, 0, TAU); I.fill(); I.fillStyle = '#FFF9EA'; I.beginPath(); I.arc(x - r * .22, y - r * .26, r * .19, 0, TAU); I.fill(); return this;
    },
    brilho: function (x, y, r, c) { var L = this.luz, g = L.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c || 'rgba(150,236,220,.95)'); g.addColorStop(1, 'rgba(150,236,220,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); return this; },
    // junta tudo: lavagem, pontos por densidade e traço
    fechar: function (o) {
      o = o || {}; var W = this.W, H = this.H, k = this.k, c = document.createElement('canvas'); c.width = W * k; c.height = H * k; var x = c.getContext('2d');
      x.globalAlpha = o.lavagem === undefined ? 1 : o.lavagem; x.drawImage(this.cor.canvas, 0, 0); x.globalAlpha = 1;
      var T = this.tom.getImageData(0, 0, W * k, H * k).data, rnd = semente(o.semente || 5), C = o.lavagem === 0 ? null : this.cor.getImageData(0, 0, W * k, H * k).data, cel = 1.5, gx = Math.ceil(W / cel), gy = Math.ceil(H / cel), G = new Array(gx * gy), min = o.min || 1.55, max = o.max || 9, tent = o.tent || W * H * 5;
      x.scale(k, k); x.fillStyle = o.tinta || 'rgb(' + TINTA + ')';
      for (var i = 0; i < tent; i++) {
        var a = rnd() * W, b = rnd() * H, v = 1 - T[((b * k | 0) * W * k + (a * k | 0)) * 4] / 255; if (v < .035 || (C && C[((b * k | 0) * W * k + (a * k | 0)) * 4 + 3] < 200)) continue;
        var r = lerp(max, min, Math.pow(v, .5)), q = Math.ceil(r / cel), cx = a / cel | 0, cy = b / cel | 0, ok = true;
        for (var j = Math.max(0, cy - q); ok && j <= Math.min(gy - 1, cy + q); j++) for (var h = Math.max(0, cx - q); h <= Math.min(gx - 1, cx + q); h++) { var z = G[j * gx + h]; if (z && (z[0] - a) * (z[0] - a) + (z[1] - b) * (z[1] - b) < r * r) { ok = false; break; } }
        if (!ok) continue; G[cy * gx + cx] = [a, b]; x.beginPath(); x.arc(a, b, (o.ponto || .62) + v * .5, 0, TAU); x.fill();
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.traco.canvas, 0, 0); x.drawImage(this.luz.canvas, 0, 0);
      return c;
    },
  };

  // antenas, fios e tentáculos
  function fio(P, l, w0, w1, o) { return P.peca(tubo(curva(l, 40), function (u) { return lerp(w0, w1, u); }).d, Object.assign({ tom: .3, s: .5, r: w0 * 1.4, l: 1 }, o)); }
  function raios(x, y, r0, r1, a0, a1, n) { var d = ''; for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n); d += 'M' + n1(x + Math.cos(a) * r0) + ' ' + n1(y + Math.sin(a) * r0) + 'L' + n1(x + Math.cos(a) * r1) + ' ' + n1(y + Math.sin(a) * r1); } return d; }

  var E = {};
  // 1 peixe-lanterna (Myctophum punctatum)
  E[1] = function (P) {
    var tail = 'M318 196C340 180 356 150 378 132C370 170 368 190 362 201C370 214 374 236 384 268C358 254 340 226 318 212Z';
    P.peca(tail, { cor: AMB, tom: .2, r: 14 }).linha('M322 200L370 146M322 203L364 172M324 206L366 232M322 208L374 256', 1, .7);
    P.peca('M176 126C190 84 226 78 252 92C246 112 244 128 250 146Z', { cor: AMB, tom: .2, r: 14 }).linha('M188 128L206 92M202 128L222 88M216 132L236 90M230 136L246 96', 1, .7);
    P.peca('M216 262C224 296 252 304 276 296C264 280 262 262 264 246Z', { cor: AMB, tom: .2, r: 14 }).linha('M228 262L240 294M242 258L258 294', 1, .7);
    var c = 'M30 212C40 158 96 120 168 124C236 128 284 168 324 192C328 200 328 208 322 214C290 232 246 262 176 270C104 278 46 262 30 212Z';
    P.peca(c, { cor: AZU, tom: .22, r: 70, s: .9 });
    P.dentro(c, function (p) { p.sombra('M20 120H340V178C250 150 120 150 20 196Z', .42, 16); for (var i = 0; i < 15; i++) for (var j = -4; j < 5; j++) p.linha('M' + (118 + i * 14 + (j & 1) * 7) + ' ' + (196 + j * 15) + 'q8 7 0 15', .8, .45); });
    P.linha('M112 146C130 180 128 226 104 262', 1.6).linha('M34 222C56 226 72 224 88 234', 2);
    P.olho(76, 190, 24, '#CFE3DD');
    P.peca('M126 214C150 210 178 222 196 244C168 246 142 240 126 226Z', { cor: AMB, tom: .15, r: 12 });
    [[96, 254], [120, 260], [146, 262], [172, 261], [198, 257], [224, 250], [248, 241], [272, 231], [296, 220], [130, 238], [190, 238], [58, 236]].forEach(function (q) { P.peca(el(q[0], q[1], 4.6), { tom: 0, s: 0, cor: '#E9FFF6', l: 1.4 }).brilho(q[0], q[1], 13); });
  };
  // 2 água-viva-coroa (Atolla wyvillei)
  E[2] = function (P) {
    var i; for (i = 0; i < 17; i++) { var x = 76 + i * 15.5, m = (i - 8) / 8; fio(P, [[x, 196], [x + m * 16 + Math.sin(i * 2) * 8, 246], [x + m * 30 - Math.sin(i * 3) * 14, 300], [x + m * 26 + Math.sin(i * 1.7) * 16, 330 + (i * 37 % 40)]], 3.2, .8, { cor: COR }); }
    fio(P, [[236, 200], [270, 270], [230, 320], [284, 372], [336, 388]], 4.6, 1, { cor: '#A9483A', tom: .4 });
    var b = []; for (i = 0; i <= 20; i++) { b.push([lerp(44, 356, i / 20), 188 + Math.sin(i / 20 * Math.PI) * 26 + (i % 2 ? 13 : -3)]); }
    P.peca('M44 188C50 168 80 150 200 150C320 150 350 168 356 188L' + b.reverse().map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z', { cor: COR, tom: .2, r: 26 });
    for (i = 1; i < 20; i++) P.linha('M' + (44 + i * 15.6) + ' ' + (190 + Math.sin(i / 20 * Math.PI) * 18) + 'L' + n1(200 + (44 + i * 15.6 - 200) * .8) + ' 160', 1, .6);
    var s = 'M78 164C76 94 138 52 200 52C262 52 324 94 322 164C300 182 250 188 200 188C150 188 100 182 78 164Z';
    P.peca(s, { cor: '#C4604A', tom: .2, r: 80, s: .95 });
    P.dentro(s, function (p) { p.claro(el(156, 92, 34, 18, -.5), .8, 9); for (i = -5; i <= 5; i++) p.linha('M200 56C' + (200 + i * 22) + ' 84 ' + (200 + i * 26) + ' 130 ' + (200 + i * 23) + ' 184', .9, .4); });
    P.linha('M78 164C110 178 150 180 200 180C250 180 290 178 322 164', 1.2);
    for (i = 0; i < 9; i++) P.brilho(66 + i * 33.5, 190 + Math.sin(i / 8 * Math.PI) * 18, 14);
  };
  // 3 vieira (Pecten maximus)
  E[3] = function (P) {
    var n = 13, cx = 200, cy = 306, p = [], i, R = function (a) { return 236 * (.8 + .2 * Math.sin(a)); };
    for (i = 0; i <= n * 8; i++) { var a = lerp(.32, Math.PI - .32, i / n / 8); p.push([cx + Math.cos(a) * (R(a) + 7 * Math.abs(Math.sin(i / 8 * Math.PI)) - 6), cy - Math.sin(a) * (R(a) + 9 * Math.abs(Math.sin(i / 8 * Math.PI)) - 6)]); }
    P.peca('M142 296L128 336C170 344 230 344 272 336L258 296Z', { cor: COR, tom: .25, r: 18 }).linha('M150 300L142 336M166 302L162 339M234 302L238 339M250 300L258 336', 1, .6);
    var d = poli([[cx + 14, cy + 12]].concat(p, [[cx - 14, cy + 12]]), true);
    P.peca(d, { cor: '#E7A07C', tom: .1, r: 70, s: .75 });
    P.dentro(d, function (q) {
      for (i = 0; i < n; i++) { var a0 = lerp(.32, Math.PI - .32, (i + .62) / n), a1 = lerp(.32, Math.PI - .32, (i + 1) / n); q.sombra(poli([[cx, cy], [cx + Math.cos(a0) * 270, cy - Math.sin(a0) * 270], [cx + Math.cos(a1) * 270, cy - Math.sin(a1) * 270]], true), .5, 3); q.linha('M' + cx + ' ' + cy + 'L' + n1(cx + Math.cos(a1) * 270) + ' ' + n1(cy - Math.sin(a1) * 270), 1.3, .85); }
      [.42, .6, .76, .9].forEach(function (f, z) { var l = []; for (i = 0; i <= 60; i++) { var a = lerp(.2, Math.PI - .2, i / 60); l.push([cx + Math.cos(a) * R(a) * f, cy - Math.sin(a) * R(a) * f]); } q.linha(poli(l), 1, .45); q.sombra(tubo(l, function () { return 5; }).d, .28, 2, z % 2 ? '#C9684C' : undefined); });
    });
  };
  // 4 cavalo-marinho (Hippocampus reidi)
  E[4] = function (P) {
    var l = [[206, 104], [178, 138], [172, 178], [196, 222], [214, 262], [206, 306], [176, 334], [142, 332], [126, 306], [140, 284], [164, 290], [164, 308], [152, 312]], c = curva(l, 150), W = function (u) { return u < .1 ? lerp(24, 27, u / .1) : u < .34 ? lerp(27, 40, Math.sin((u - .1) / .24 * Math.PI)) : lerp(27, 3, Math.pow((u - .34) / .66, .6)); };
    P.peca('M196 166C240 158 278 176 288 204C284 224 262 240 206 242Z', { cor: OLI, tom: .15, r: 14 }).linha('M206 182L276 186M206 196L286 202M206 210L282 218M206 224L266 232', 1, .6);
    var t = tubo(c, W); P.peca(t.d, { cor: AMB, tom: .2, r: 34, s: .85 });
    for (var i = 6; i < 146; i += i < 60 ? 5 : 4) P.linha(poli(curva([t.e[i], [c[Math.min(150, i + 2)][0], c[Math.min(150, i + 2)][1]], t.f[i]], 8)), 1.1, .75).peca(el(t.f[i][0], t.f[i][1], i < 90 ? 2.6 : 1.6), { cor: '#F6DDA0', tom: .1, s: .3, r: 3, l: 1 });
    P.dentro(t.d, function (p) { p.linha(poli(c.slice(4, 120)), 1, .5); });
    var h = 'M262 112C250 82 226 66 200 70C188 60 192 48 182 40C178 54 172 58 166 62C150 72 146 96 160 116C140 128 112 142 78 152C72 156 72 166 80 168C116 164 154 160 184 152C214 156 252 142 262 112Z';
    h = 'M176 138C148 146 116 157 82 163C73 160 72 150 80 146C110 138 136 125 149 108C150 84 164 68 184 63L184 36L199 54L214 34L219 62C242 74 252 98 249 124C245 148 232 162 214 170C202 158 190 146 176 138Z';
    P.peca(h, { cor: AMB, tom: .16, r: 30, s: .8 }).linha('M222 142C230 126 230 108 222 92M100 150L104 160M116 146L120 156', 1.2, .7); P.olho(182, 100, 13, '#D9C07A');
    [[190, 180], [206, 200], [190, 210], [212, 240], [200, 262]].forEach(function (q) { P.sombra(el(q[0], q[1], 5), .5, 1.5); });
  };
  // 5 cesto-de-vênus (Euplectella aspergillum)
  E[5] = function (P) {
    for (var i = 0; i < 26; i++) P.linha('M' + (178 + i * 1.8) + ' 318C' + (172 + i * 2.2) + ' 344 ' + (150 + i * 4) + ' 360 ' + (138 + i * 5) + ' ' + (374 + i * 7 % 14), .9, .7);
    var l = curva([[204, 326], [196, 240], [208, 150], [232, 66]], 90), t = tubo(l, function (u) { return 26 + 34 * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI * .56), .8); });
    P.peca(t.d, { cor: '#E9E2CB', tom: .34, r: 60, s: .8 });
    P.dentro(t.d, function (p) {
      var q = function (u, v) { var k = u * 90, a = Math.min(90, Math.max(0, Math.round(k))); return [lerp(t.e[a][0], t.f[a][0], v), lerp(t.e[a][1], t.f[a][1], v)]; }, v;
      for (var a = 0; a <= 26; a++) { var r = []; for (v = 0; v <= 10; v++) r.push(q(Math.min(1, a / 26 + .02 * Math.sin(v / 10 * Math.PI)), v / 10)); p.linha(poli(r), 1.7, .9); }
      for (a = 0; a <= 9; a++) { r = []; var w = .5 - .5 * Math.cos(a / 9 * Math.PI); for (v = 0; v <= 30; v++) r.push(q(v / 30, w)); p.linha(poli(r), 1.7, .9); }
      for (a = -9; a < 18; a++) for (var s = 0; s < 2; s++) { r = []; for (v = 0; v <= 30; v++) { w = (a + v / 30 * 9) / 9; if (s) w = 1 - w; if (w >= 0 && w <= 1) r.push(q(v / 30, .5 - .5 * Math.cos(w * Math.PI))); } if (r.length > 1) p.linha(poli(r), .9, .6); }
    });
    var f = l[90]; P.peca(el(f[0] - 1, f[1], 41, 15, .34), { cor: '#F7F1DC', tom: .08, r: 12, s: .5 }); P.dentro(el(f[0] - 1, f[1], 41, 15, .34), function (p) { for (i = -6; i < 7; i++) p.linha('M' + (f[0] + i * 8) + ' 40l22 60M' + (f[0] + i * 8) + ' 100l22 -60', 1, .7); });
  };
  // 6 isópode gigante (Bathynomus giganteus), visto de cima
  E[6] = function (P) {
    var i, s; [-1, 1].forEach(function (s) { fio(P, [[200 + s * 18, 74], [200 + s * 60, 44], [200 + s * 120, 52], [200 + s * 158, 100]], 4.5, 1, { cor: OLI }); for (i = 0; i < 7; i++) fio(P, [[200 + s * 70, 122 + i * 24], [200 + s * (112 + i * 2), 112 + i * 30], [200 + s * (126 + i * 2), 138 + i * 32]], 5.5, 1.6, { cor: OLI }); });
    P.peca('M150 316C160 366 180 384 200 384C220 384 240 366 250 316Z', { cor: OLI, tom: .2, r: 30 }).linha('M172 372L170 384M186 378L184 392M200 380V394M214 378L216 392M228 372L230 384M200 322V372', 1.6);
    [-1, 1].forEach(function (s) { P.peca(poli(curva([[200 + s * 44, 322], [200 + s * 74, 340], [200 + s * 72, 376], [200 + s * 46, 358]], 30), true), { cor: OLI, tom: .25, r: 12 }); });
    for (i = 11; i >= 0; i--) { var y = 96 + i * 20.5, w = 44 + 46 * Math.sin(Math.PI * Math.min(1, (i + 1.6) / 11.5)) + (i > 7 ? -8 : 0), h = i > 6 ? 24 : 34; P.peca('M' + (200 - w) + ' ' + (y + 6) + 'C' + (200 - w * .6) + ' ' + (y - 14) + ' ' + (200 + w * .6) + ' ' + (y - 14) + ' ' + (200 + w) + ' ' + (y + 6) + 'C' + (200 + w + 5) + ' ' + (y + h) + ' ' + (200 + w - 8) + ' ' + (y + h + 6) + ' ' + (200 + w - 16) + ' ' + (y + h - 2) + 'C' + (200 + w * .4) + ' ' + (y + h - 12) + ' ' + (200 - w * .4) + ' ' + (y + h - 12) + ' ' + (200 - w + 16) + ' ' + (y + h - 2) + 'C' + (200 - w + 8) + ' ' + (y + h + 6) + ' ' + (200 - w - 5) + ' ' + (y + h) + ' ' + (200 - w) + ' ' + (y + 6) + 'Z', { cor: '#C9BE92', tom: .16, r: 20, s: .85 }); }
    var c = 'M152 104C152 70 176 58 200 58C224 58 248 70 248 104C230 114 170 114 152 104Z'; P.peca(c, { cor: '#C9BE92', tom: .16, r: 26 });
    [-1, 1].forEach(function (s) { P.peca('M' + (200 + s * 20) + ' 90L' + (200 + s * 44) + ' 82L' + (200 + s * 42) + ' 104Z', { cor: '#5A4632', tom: .75, s: .3, r: 8 }); P.claro(el(200 + s * 35, 90, 4, 2.4), .9, .5); });
  };
  // 7 radiolário (Hexacontium)
  E[7] = function (P) {
    var i, a; for (i = 0; i < 12; i++) { a = i / 12 * TAU + .13; var r = i % 2 ? 150 : 182, w = i % 2 ? 6 : 10; P.peca(poli([[200 + Math.cos(a + 1.57) * w, 200 + Math.sin(a + 1.57) * w], [200 + Math.cos(a) * r, 200 + Math.sin(a) * r], [200 + Math.cos(a - 1.57) * w, 200 + Math.sin(a - 1.57) * w]], true), { cor: PET, tom: .15, r: 9 }).linha('M200 200L' + n1(200 + Math.cos(a) * r) + ' ' + n1(200 + Math.sin(a) * r), 1, .6); }
    var c = el(200, 200, 104); P.peca(c, { cor: '#A9CDBE', tom: .12, r: 90, s: .95, l: 2 });
    P.dentro(c, function (p) { var N = 150; for (i = 0; i < N; i++) { var z = 1 - (i + .5) / N * 1.02, q = Math.sqrt(1 - z * z), f = i * 2.399963, x = Math.cos(f) * q, y = Math.sin(f) * q; if (z < .06) continue; var b = 8.8 * Math.max(.24, z), g = Math.atan2(y, x), hx = []; for (var k = 0; k < 6; k++) { var X = Math.cos(k * TAU / 6) * b, Y = Math.sin(k * TAU / 6) * 8.8; hx.push([200 + x * 102 + X * Math.cos(g) - Y * Math.sin(g), 200 + y * 102 + X * Math.sin(g) + Y * Math.cos(g)]); } p.sombra(poli(hx, true), .72, .4, '#3F7F78').linha(poli(hx, true), 1.1); } });
    for (i = 0; i < 6; i++) { a = i / 6 * TAU + .6; var x = 200 + Math.cos(a) * 54, y = 200 + Math.sin(a) * 54, X = 200 + Math.cos(a) * 92, Y = 200 + Math.sin(a) * 92; P.peca(poli([[x + Math.sin(a) * 7, y - Math.cos(a) * 7], [X, Y], [x - Math.sin(a) * 7, y + Math.cos(a) * 7]], true), { cor: '#DDEBDD', tom: .05, r: 7 }); }
  };
  // 8 camarão-limpador (Lysmata amboinensis)
  E[8] = function (P) {
    var i; [[-46, 60], [-30, 44], [-16, 30]].forEach(function (q, k) { fio(P, [[106, 176], [70, 120 + k * 12], [40 + k * 10, 60 + k * 26], [16 + k * 40, 24 + k * 6]], 2.6, .8, { cor: '#FFFDF2', tom: 0, s: .2 }); });
    fio(P, [[106, 180], [60, 210], [26, 270], [40, 340]], 2.6, .8, { cor: '#FFFDF2', tom: 0, s: .2 });
    for (i = 0; i < 5; i++) fio(P, [[134 + i * 15, 186], [104 + i * 21, 252 + i % 2 * 10], [96 + i * 28, 292 - i % 2 * 12], [70 + i * 37, 350 - Math.abs(i - 2) * 11]], 4.6, 1, { cor: '#F1C9A0' });
    for (i = 0; i < 5; i++) fio(P, [[222 + i * 18, 186 + i * 9], [218 + i * 20, 250 + i * 6], [226 + i * 19, 268 + i * 9 - i % 2 * 6]], 6.5, 2, { cor: '#F1C9A0' });
    [[-22, 0], [0, 6], [22, 0]].forEach(function (q) { P.peca('M326 288C' + (336 + q[0]) + ' 318 ' + (344 + q[0] * 1.5) + ' 340 ' + (350 + q[0] * 1.9) + ' ' + (356 - Math.abs(q[0]) * .6) + 'C' + (330 + q[0] * 1.4) + ' 352 ' + (318 + q[0]) + ' 322 326 288Z', { cor: COR, tom: .2, r: 12 }); });
    var l = curva([[92, 184], [150, 176], [206, 176], [262, 190], [304, 226], [328, 292]], 100), t = tubo(l, function (u) { return u < .4 ? lerp(12, 36, Math.sin(u / .4 * Math.PI / 2)) : lerp(36, 12, (u - .4) / .6); });
    P.peca(t.d, { cor: '#EBC088', tom: .12, r: 40, s: .85 });
    P.dentro(t.d, function (p) { var A = l.map(function (q, i) { return [lerp(t.e[i][0], t.f[i][0], .2), lerp(t.e[i][1], t.f[i][1], .2)]; }).slice(0, 93); p.sombra(tubo(A, function (u) { return lerp(15, 7, u); }).d, .62, 1, '#B23A2A'); p.claro(tubo(A, function (u) { return 4.4 * Math.min(1, (1 - u) * 5); }).d, 1, 0); p.cor.fillStyle = '#FFFDF2'; p.cor.fill(new Path2D(tubo(A, function (u) { return 4.4 * Math.min(1, (1 - u) * 5); }).d)); });
    [44, 54, 64, 74, 84, 93].forEach(function (i) { P.linha(poli(curva([t.e[i], [l[Math.min(100, i + 5)][0], l[Math.min(100, i + 5)][1]], t.f[i]], 10)), 1.6); });
    P.peca('M100 172C86 158 66 152 44 152C62 164 78 176 96 188Z', { cor: COR, tom: .3, r: 8 }).olho(110, 172, 8, '#5A4632');
  };
  // 9 ouriço-de-espinhos-longos (Diadema antillarum)
  E[9] = function (P) {
    var r = semente(9), i; for (i = 0; i < 120; i++) { var a = r() * TAU, d = i === 118 ? 0 : 96 + r() * 44, L = d; if (i > 116) { a = i === 117 ? -.62 : 2; L = i === 117 ? 214 : 130; } P.peca(poli([[200 + Math.cos(a + .07) * 44, 214 + Math.sin(a + .07) * 44], [200 + Math.cos(a) * L, 214 + Math.sin(a) * L], [200 + Math.cos(a - .07) * 44, 214 + Math.sin(a - .07) * 44]], true), { cor: i === 117 ? COR : '#6F5A78', tom: i === 117 ? .1 : .5, s: .5, r: 5, l: 1 }); }
    P.peca(el(200, 214, 62, 56), { cor: '#5E4A68', tom: .5, r: 50, s: .9 });
    for (i = 0; i < 5; i++) { a = i / 5 * TAU - 1.57; P.peca(el(200 + Math.cos(a) * 30, 214 + Math.sin(a) * 27, 4.5), { cor: '#FFFDF2', tom: 0, s: .1, r: 3 }); for (var k = 0; k < 4; k++) P.claro(el(200 + Math.cos(a + .6) * (18 + k * 11), 214 + Math.sin(a + .6) * (16 + k * 10), 2.6), .9, .4); }
    for (i = 0; i < 46; i++) { a = r() * TAU; var b = 16 + r() * 30, e = 30 + r() * 26; P.linha('M' + n1(200 + Math.cos(a) * b) + ' ' + n1(214 + Math.sin(a) * b) + 'L' + n1(200 + Math.cos(a) * (b + e)) + ' ' + n1(214 + Math.sin(a) * (b + e)), 2, .9); }
    P.peca(el(200, 214, 11, 10), { cor: COR, tom: .1, r: 8 });
  };
  // 10 cone-têxtil (Conus textile): o desenho sai de um autômato celular (regra 30)
  E[10] = function (P) {
    var c = 'M112 118C150 92 250 92 288 118C286 210 246 306 206 366C200 372 192 370 188 362C152 300 116 210 112 118Z', i, j; P.peca(c, { cor: '#F0D9A8', tom: .06, r: 80, s: .8 });
    P.dentro(c, function (p) { var n = 61, L = [], row = []; for (i = 0; i < n; i++) row.push(i === 30 || i % 13 === 4 ? 1 : 0); for (j = 0; j < 62; j++) { for (i = 0; i < n; i++) if (row[i]) { var v = i / n, y = 112 + j * 4.3, w = 90 * Math.pow(Math.max(0, 1 - (y - 118) / 262), .82) + 4, x0 = 200 - w * 1.0 - 2, s = -Math.cos(v * Math.PI), s1 = -Math.cos((v + 1 / n) * Math.PI), yy = y + Math.sin(v * Math.PI) * 9; p.sombra(poli([[200 + s * w, yy], [200 + s1 * w + .4, yy], [200 + s1 * w + .4, yy + 4.6], [200 + s * w, yy + 4.6]], true), .78, 0, '#A9622F'); } var a = row.slice(); row = a.map(function (z, q) { return (a[(q + n - 1) % n]) ^ (z | a[(q + 1) % n]); }); } });
    P.dentro(c, function (p) { p.claro('M140 120C150 200 168 270 186 320L176 320C150 260 128 190 124 120Z', .75, 5); });
    P.peca('M112 118C130 104 170 78 196 40C200 36 204 36 206 40C230 78 270 104 288 118C250 138 150 138 112 118Z', { cor: '#D9A25E', tom: .2, r: 30 });
    P.dentro('M112 118C130 104 170 78 196 40C200 36 204 36 206 40C230 78 270 104 288 118C250 138 150 138 112 118Z', function (P) { [[.25, 48], [.45, 66], [.65, 84], [.85, 101]].forEach(function (q) { var w = 88 * Math.pow(q[0], .9); P.linha('M' + n1(200 - w) + ' ' + q[1] + 'Q200 ' + (q[1] + 22 * q[0] + 6) + ' ' + n1(200 + w) + ' ' + q[1], 1.6); }); });
    P.peca('M276 134C292 190 262 290 214 356C238 290 258 210 262 140Z', { cor: '#FFF6E0', tom: .02, r: 14, s: .6 });
  };
  // 11 bolacha-do-mar (Mellita quinquiesperforata)
  E[11] = function (P) {
    var p = [], i, k; for (i = 0; i < 120; i++) { var a = i / 120 * TAU; p.push([200 + Math.cos(a) * (152 + 5 * Math.cos(a * 5 + 1.57)), 204 + Math.sin(a) * (142 + 5 * Math.cos(a * 5 + 1.57))]); }
    P.peca(poli(p, true), { cor: '#D9C3A0', tom: .1, r: 90, s: .75, l: 2 });
    var r = semente(3); for (i = 0; i < 260; i++) { a = r() * TAU; var d = Math.sqrt(r()) * 138; P.linha(el(200 + Math.cos(a) * d, 204 + Math.sin(a) * d * .93, 1.4), .7, .45); }
    for (k = 0; k < 5; k++) { a = k / 5 * TAU - 1.57; var rot = function (x, y) { return [200 + Math.cos(a) * x - Math.sin(a) * y, 204 + (Math.sin(a) * x + Math.cos(a) * y) * .95]; }, e = [], f = []; for (i = 0; i <= 20; i++) { var u = i / 20, w = 19 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .8); e.push(rot(14 + u * 78, w)); f.push(rot(14 + u * 78, -w)); }
      P.peca(poli(e.concat(f.reverse()), true), { cor: '#C7A777', tom: .3, r: 14 }); f.reverse(); for (i = 2; i < 19; i++) P.linha(poli([e[i], rot(14 + i / 20 * 78, 5)]) + poli([f[i], rot(14 + i / 20 * 78, -5)]), 1, .85);
      var b = k === 0 ? null : 1; if (b) { var g = []; for (i = 0; i < 30; i++) { var z = i / 30 * TAU; g.push(rot(118 + Math.cos(z) * 17, Math.sin(z) * 6.5)); } P.peca(poli(g, true), { cor: '#4A3626', tom: .85, s: 0, r: 4 }); } }
    P.peca(el(200, 250, 7, 15), { cor: '#4A3626', tom: .85, s: 0, r: 4 }); P.linha(poli([0, 1, 2, 3, 4].map(function (k) { return [200 + Math.cos(k / 5 * TAU - 1.57) * 9, 204 + Math.sin(k / 5 * TAU - 1.57) * 9]; }), true), 1.6);
  };
  // 12 estrela-do-mar-comum (Asterias rubens)
  E[12] = function (P) {
    var k, i, bracos = []; for (k = 0; k < 5; k++) { var a = k / 5 * TAU - 1.5, c = [.28, -.2, .22, -.26, .2][k], l = []; for (i = 0; i <= 30; i++) { var u = i / 30; l.push([200 + Math.cos(a + c * u * u) * u * 176, 208 + Math.sin(a + c * u * u) * u * 176]); } bracos.push(l); }
    var W = function (u) { return 50 * Math.pow(1 - u, .75) + 7 * (1 - u) + 5; }, T = bracos.map(function (l) { return tubo(l, W); });
    T.forEach(function (t) { P.peca(t.d, { cor: '#DF9560', tom: .14, r: 44, s: .85, l: 2 }); });
    P.peca(el(200, 208, 50), { cor: '#DF9560', tom: .14, s: 0, l: 0 });
    var r = semente(6); bracos.forEach(function (l, k) { for (i = 1; i < 30; i++) [-.62, -.32, 0, .32, .62].forEach(function (v) { var w = W(i / 30) * v, t = T[k], x = lerp(t.e[i][0], t.f[i][0], .5 + v / 2), y = lerp(t.e[i][1], t.f[i][1], .5 + v / 2); if (r() < .86) P.peca(el(x, y, v ? 2.6 : 3.4), { cor: '#FBE9C4', tom: 0, s: .5, r: 3, l: 1 }); }); });
    P.peca(el(214, 196, 7), { cor: '#FBE9C4', tom: .1, r: 5 });
  };
  // 13 golfinho-nariz-de-garrafa (Tursiops truncatus)
  E[13] = function (P) {
    var c = 'M26 236C28 226 44 222 66 218C76 188 112 160 164 150C236 138 296 164 326 206C340 226 346 246 352 262C376 260 392 270 396 284C378 282 364 286 354 292C346 306 334 322 312 326C314 306 326 288 334 274C312 250 280 246 240 256C186 270 132 276 90 254C70 250 44 250 30 246C24 244 24 240 26 236Z';
    P.peca('M196 150C204 122 224 100 252 92C246 116 250 138 262 156Z', { cor: '#8FA9B4', tom: .34, r: 22 });
    P.peca(c, { cor: '#9DB5BD', tom: .2, r: 60, s: .85, l: 1.8 });
    P.dentro(c, function (p) { p.sombra('M60 214C120 150 260 120 340 220L340 120H60Z', .5, 14); p.claro('M30 246C90 262 180 262 250 240C200 280 110 296 40 262Z', .95, 8); });
    P.peca('M136 252C140 290 164 320 196 330C200 304 192 276 178 252Z', { cor: '#8FA9B4', tom: .34, r: 24 });
    P.linha('M28 240C50 238 72 238 92 230', 1.8).olho(108, 220, 7.5, '#6A5640'); P.linha('M150 162q8 -5 14 1', 2);
  };
  // 14 tamboril (Melanocetus johnsonii)
  E[14] = function (P) {
    fio(P, [[150, 126], [128, 74], [84, 46], [52, 72]], 4.5, 2.4, { cor: '#6B5348' }); P.peca(el(48, 84, 12, 15), { cor: '#E9FFF6', tom: 0, s: .2, r: 6 });
    P.peca('M306 184C340 160 366 150 388 152C376 176 376 214 390 246C364 244 336 232 308 218Z', { cor: '#7A6054', tom: .4, r: 20 }).linha('M316 192L380 160M318 200L378 190M318 208L380 220M316 214L384 240', 1.2, .8);
    P.peca('M236 108C250 84 276 78 296 88C288 104 288 120 294 138Z', { cor: '#7A6054', tom: .4, r: 14 });
    var c = 'M92 150C126 104 196 84 256 112C300 134 322 168 324 200C322 248 280 300 208 312C150 320 92 306 74 264C62 292 70 316 92 326C60 316 42 280 52 236C56 200 70 172 92 150Z';
    c = 'M88 146C126 100 200 84 258 112C302 134 322 168 324 200C322 250 280 304 208 316C146 326 84 312 60 272C50 252 52 234 58 222C96 250 142 246 170 214C150 178 116 160 88 146Z';
    P.peca('M88 146C116 158 154 178 172 216C146 250 96 252 56 222C56 192 66 166 88 146Z', { cor: '#3A2018', tom: .92, s: 0, l: 2 });
    var i; P.peca(c, { cor: '#8A6C5C', tom: .42, r: 80, s: .9, l: 2 });
    for (i = 0; i < 9; i++) { var u = i / 8, x = lerp(92, 162, u), y = lerp(150, 198, u), L = i % 2 ? 26 : 40; P.peca('M' + n1(x) + ' ' + n1(y) + 'l' + (-12 - i * .6) + ' ' + L + 'l' + (19) + ' ' + (-L + 9) + 'Z', { cor: '#FFFDF2', tom: 0, s: .4, r: 4, l: 1.2 }); }
    for (i = 0; i < 9; i++) { u = i / 8; x = lerp(62, 158, u); y = 226 + Math.sin(u * Math.PI) * 16 - u * 4; L = i % 2 ? 24 : 40; P.peca('M' + n1(x - 6) + ' ' + n1(y + 2) + 'l' + (7) + ' ' + (-L) + 'l7 ' + (L + 1) + 'Z', { cor: '#FFFDF2', tom: 0, s: .4, r: 4, l: 1.2 }); }
    P.olho(178, 150, 10, '#CFE3DD'); P.peca('M236 232C262 226 288 240 298 262C272 272 246 264 232 250Z', { cor: '#7A6054', tom: .4, r: 14 }).linha('M242 240L290 254M242 246L288 264', 1, .8);
    P.brilho(48, 84, 52).brilho(48, 84, 22, 'rgba(240,255,250,1)');
  };
  // 15 dragão-azul (Glaucus atlanticus), visto de cima
  E[15] = function (P) {
    var l = curva([[92, 88], [132, 128], [182, 170], [232, 220], [280, 278], [326, 338], [352, 372]], 90), g = [[26, 1.02, 86, 13], [50, 1, 62, 10], [70, 1, 42, 8]];
    g.forEach(function (q) { [-1, 1].forEach(function (s) { var p = l[q[0]], a = .85 + s * 1.5; var x = p[0] + Math.cos(a) * 24, y = p[1] + Math.sin(a) * 24; fio(P, [p, [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], 17, 12, { cor: '#6FA3C2', tom: .3 }); for (var i = 0; i < q[3]; i++) { var b = a + lerp(-1.15, 1.15, i / (q[3] - 1)), L = q[2] * (.72 + .28 * Math.cos(b - a)); fio(P, [[x, y], [x + Math.cos(b) * L * .6, y + Math.sin(b) * L * .6], [x + Math.cos(b + s * .14) * L, y + Math.sin(b + s * .14) * L]], 6.4, 1.6, { cor: i % 2 ? '#3E79A6' : '#8FC0D6', tom: i % 2 ? .4 : .15, s: .6 }); } }); });
    var t = tubo(l, function (u) { return u < .5 ? lerp(22, 25, Math.sin(u * Math.PI)) : lerp(24, 1.5, (u - .5) * 2); }); P.peca(t.d, { cor: '#CFE0E4', tom: .08, r: 24, s: .7 });
    P.dentro(t.d, function (p) { [.16, .84].forEach(function (v) { var m = l.map(function (z, i) { return [lerp(t.e[i][0], t.f[i][0], v), lerp(t.e[i][1], t.f[i][1], v)]; }); p.sombra(tubo(m, function () { return 4; }).d, .6, 1, '#2F6B98'); }); });
    P.peca(el(94, 90, 27, 24, .8), { cor: '#CFE0E4', tom: .08, r: 18 }).peca(el(108, 104, 21, 20), { cor: '#CFE0E4', tom: .1, s: 0, l: 0 }).peca(el(80, 88, 3), { cor: '#22303A', tom: 1, s: 0, r: 2, l: 0 }).peca(el(94, 76, 3), { cor: '#22303A', tom: 1, s: 0, r: 2, l: 0 }); [[70, 78, -2.6], [96, 62, -1.3], [104, 74, -.7], [80, 100, 2.4]].forEach(function (q) { fio(P, [[q[0], q[1]], [q[0] + Math.cos(q[2]) * 22, q[1] + Math.sin(q[2]) * 22]], 4, 2, { cor: '#6FA3C2' }); });
  };
  // 16 límulo (Limulus polyphemus), visto de cima
  E[16] = function (P) {
    P.peca('M192 292L200 392L208 292Z', { cor: '#8C7248', tom: .4, r: 8, l: 1.8 });
    [-1, 1].forEach(function (s) { for (var i = 0; i < 6; i++) P.peca(poli([[200 + s * (78 - i * 12), 228 + i * 14], [200 + s * (104 - i * 8), 244 + i * 15], [200 + s * (72 - i * 12), 240 + i * 14]], true), { cor: '#8C7248', tom: .3, r: 5 }); });
    P.peca('M116 184C122 254 156 300 200 306C244 300 278 254 284 184C240 170 160 170 116 184Z', { cor: '#B4935A', tom: .2, r: 44, s: .85, l: 1.8 }).linha('M200 214V298M166 224C172 252 182 276 192 292M234 224C228 252 218 276 208 292', 1.2, .7);
    var c = 'M58 236C40 120 116 34 200 34C284 34 360 120 342 236C328 232 306 220 292 206C250 192 150 192 108 206C94 220 72 232 58 236Z'; P.peca(c, { cor: '#C4A266', tom: .12, r: 90, s: .85, l: 2 });
    P.dentro(c, function (p) { p.claro(el(150, 86, 44, 20, -.6), .8, 12); p.linha('M72 214C64 126 124 52 200 52C276 52 336 126 328 214', 1.2, .6); });
    P.linha('M200 70V196M142 196C126 160 130 116 152 86M258 196C274 160 270 116 248 86', 1.5, .85);
    [-1, 1].forEach(function (s) { P.peca(el(200 + s * 76, 136, 13, 8, s * 1.1), { cor: '#4A3626', tom: .8, s: .2, r: 5 }); P.claro(el(200 + s * 76 - 3, 132, 3, 2), .9, .4); P.peca(el(200 + s * 7, 84, 3), { cor: '#4A3626', tom: .8, s: 0 }); });
  };
  // 17 estrela-cesto (Gorgonocephalus caputmedusae)
  E[17] = function (P) {
    var r = semente(17), S = []; function ramo(x, y, a, L, w, n) { var g = (r() - .5) * .8, p = [[x, y]], i; for (i = 1; i <= 8; i++) { a += g / 8 + (n < 2 ? .16 : 0); x += Math.cos(a) * L / 8; y += Math.sin(a) * L / 8; p.push([x, y]); } S.push([p, w, n]); if (n > 0) { ramo(x, y, a - .42, L * .76, w * .7, n - 1); ramo(x, y, a + .42, L * .76, w * .7, n - 1); } }
    for (var k = 0; k < 5; k++) ramo(200 + Math.cos(k / 5 * TAU - 1.57) * 26, 200 + Math.sin(k / 5 * TAU - 1.57) * 26, k / 5 * TAU - 1.57, 54, 9.5, 5);
    S.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { P.peca(tubo(q[0], function (u) { return q[1] * lerp(1, .74, u); }).d, { cor: q[2] > 2 ? '#D98E63' : '#EBBf8E', tom: .16, s: .75, r: Math.max(3, q[1] * 1.3), l: q[1] > 2 ? 1.2 : .8 }); });
    var c = []; for (k = 0; k < 40; k++) { var a = k / 40 * TAU; c.push([200 + Math.cos(a) * (38 + 5 * Math.cos(a * 5 + 1.57)), 200 + Math.sin(a) * (38 + 5 * Math.cos(a * 5 + 1.57))]); } P.peca(poli(c, true), { cor: '#D98E63', tom: .14, r: 34, l: 1.8 });
    for (k = 0; k < 5; k++) { a = k / 5 * TAU - 1.57; P.linha('M' + n1(200 + Math.cos(a - .2) * 36) + ' ' + n1(200 + Math.sin(a - .2) * 36) + 'L200 200L' + n1(200 + Math.cos(a + .2) * 36) + ' ' + n1(200 + Math.sin(a + .2) * 36), 1.1, .7); }
  };
  // 18 baleia-jubarte (Megaptera novaeangliae)
  E[18] = function (P) {
    var c = 'M22 214C30 176 78 146 146 142C214 138 262 164 296 178C322 178 334 154 338 128L356 130C360 172 346 206 318 226C300 238 286 244 268 252C220 278 146 292 88 270C48 256 26 238 22 214Z';
    P.peca('M216 150C224 130 242 120 258 124C254 138 256 152 264 168Z', { cor: '#6F8A96', tom: .45, r: 12 });
    P.peca(c, { cor: '#7E99A5', tom: .3, r: 70, s: .9, l: 1.8 }).peca('M346 142C334 130 310 122 278 126C290 100 324 92 347 112C366 88 388 82 399 92C392 112 372 132 346 142Z', { cor: '#7E99A5', tom: .34, r: 16, l: 1.8 });
    var v = 'M24 222C60 232 110 226 146 214C176 222 200 240 206 266C166 288 60 288 24 222Z'; P.dentro(c, function (p) { p.dentro(v, function (q) { q.tom.fillStyle = '#eee'; q.tom.fillRect(0, 200, 230, 100); q.cor.fillStyle = '#F1E7CF'; q.cor.fillRect(0, 200, 230, 100); for (var i = 0; i < 10; i++) q.linha('M' + (26 + i * 5) + ' ' + (224 + i * 5) + 'C' + (80 + i * 6) + ' ' + (238 + i * 5) + ' ' + (130 + i * 5) + ' ' + (234 + i * 5) + ' ' + (190 + i * 4) + ' ' + (232 + i * 6), 1.6, .85); }); });
    P.linha('M22 214C56 226 104 222 146 208', 2);
    P.peca('M150 226C160 262 196 316 250 344C254 332 246 318 240 306C236 288 214 256 188 226Z', { cor: '#E9E1CE', tom: .12, r: 24, l: 1.8 });
    [[44, 186], [62, 172], [82, 162], [104, 156], [58, 196], [80, 184]].forEach(function (q) { P.peca(el(q[0], q[1], 3.6), { cor: '#93ACB6', tom: .1, r: 4, s: .6, l: 1 }); });
    P.olho(136, 200, 5, '#5A4632');
  };

  // ---------- ajudantes ----------
  // Ada, caranguejo-eremita (Pagurus bernhardus): guarda tudo na concha, com etiquetas
  E.ada = function (P) {
    var i, e = curva([[214, 236], [270, 270], [336, 250], [356, 180], [318, 110], [248, 92], [198, 126], [196, 176], [232, 204], [274, 192], [282, 160], [258, 144]], 160), t = tubo(e, function (u) { return lerp(62, 5, Math.pow(u, .62)); });
    P.peca(el(272, 176, 104, 100), { cor: '#D9B98A', tom: .16, r: 90, s: .85, l: 2 });
    P.linha('M196 246C160 190 176 104 250 86C330 72 376 140 350 206C330 254 268 256 240 220C218 188 236 146 274 146C306 148 312 186 290 196', 2.2); for (i = 0; i < 12; i++) { var a = -2.6 + i * .3; P.linha('M' + n1(272 + Math.cos(a) * 66) + ' ' + n1(176 + Math.sin(a) * 62) + 'L' + n1(272 + Math.cos(a + .1) * 102) + ' ' + n1(176 + Math.sin(a + .1) * 98), 1.1, .6); }
    P.peca('M168 178C196 168 220 200 222 250C214 288 176 292 158 262C146 232 148 192 168 178Z', { cor: '#4A3020', tom: .85, s: 0, r: 5 });
    [[336, 104, .5], [364, 178, -.2]].forEach(function (q) { P.linha('M' + (q[0] - 26) + ' ' + (q[1] + 10) + 'Q' + (q[0] - 8) + ' ' + (q[1] - 4) + ' ' + q[0] + ' ' + q[1], 1.4); });
    fio(P, [[196, 262], [232, 292], [250, 340], [226, 366]], 11, 3, { cor: COR }); fio(P, [[186, 270], [204, 310], [192, 350], [168, 372]], 11, 3, { cor: COR });
    fio(P, [[130, 236], [92, 260], [66, 300], [76, 340]], 11, 3, { cor: COR });
    P.peca('M112 214C124 186 160 178 186 194C204 214 200 250 178 268C148 280 116 264 110 240Z', { cor: '#E09A74', tom: .14, r: 34, l: 1.8 });
    fio(P, [[128, 200], [100, 150], [64, 128], [30, 140]], 2, .8, { cor: COR }); fio(P, [[140, 194], [128, 130], [92, 84], [50, 72]], 2, .8, { cor: COR });
    fio(P, [[138, 206], [128, 172]], 5.5, 5, { cor: '#E09A74' }); fio(P, [[162, 200], [164, 164]], 5.5, 5, { cor: '#E09A74' }); P.olho(126, 162, 12, '#7FB5AC').olho(165, 154, 12, '#7FB5AC');
    fio(P, [[132, 262], [104, 286], [90, 306]], 13, 15, { cor: COR }); P.peca('M84 286C116 282 134 306 126 336C116 354 100 366 80 370C88 354 90 344 86 334C76 344 66 350 52 350C50 320 62 294 84 286Z', { cor: '#E09A74', tom: .14, r: 24, l: 1.8 }).linha('M86 334C92 322 96 314 104 308', 1.4);
  };
  // Marea, moreia-pintada (Gymnothorax moringa)
  E.marea = function (P) {
    var l = curva([[96, 128], [160, 112], [224, 126], [262, 172], [246, 226], [190, 254], [160, 300], [196, 352], [268, 372], [346, 356]], 150), W = function (u) { return u < .12 ? lerp(24, 42, u / .12) : lerp(42, 3, Math.pow((u - .12) / .88, 1.5)); }, t = tubo(l, W), t2 = tubo(l, function (u) { return W(u) + (u > .1 ? 15 * Math.pow(1 - u, .45) : 0); });
    P.peca(poli(t2.e.slice(14).concat(t.e.slice(14).reverse()), true), { cor: '#B79A4A', tom: .3, r: 12 }); for (var i = 16; i < 150; i += 3) P.linha(poli([t.e[i], t2.e[i]]), .9, .7);
    P.peca(t.d, { cor: '#D9C27A', tom: .12, r: 46, s: .85, l: 1.8 });
    var r = semente(12); P.dentro(t.d, function (p) { for (i = 0; i < 260; i++) { var k = Math.floor(r() * 150), v = r(), s = 2 + r() * 5; p.sombra(el(lerp(t.e[k][0], t.f[k][0], v), lerp(t.e[k][1], t.f[k][1], v), s, s * .8, r() * 3), .75, .3, '#6A4A2A'); } });
    var h = 'M54 150C44 134 56 114 82 102C116 86 160 78 190 88C214 108 214 148 190 166C160 172 130 164 104 160C82 160 64 160 54 150Z'; P.peca(h, { cor: '#D9C27A', tom: .1, r: 40, s: .75, l: 1.8 });
    P.dentro(h, function (p) { for (i = 0; i < 46; i++) { var x = 100 + r() * 110, y = 84 + r() * 80, s = 1.6 + r() * 3.4; p.sombra(el(x, y, s, s * .8), .75, .3, '#6A4A2A'); } });
    P.peca('M54 150C82 158 122 156 152 146C140 166 96 178 66 168C56 164 52 156 54 150Z', { cor: '#E9D79A', tom: .1, r: 14, l: 1.8 }); P.olho(100, 118, 11, '#E9F0E4'); P.linha('M62 132l-10 -6M70 124l-7 -8', 2.4); P.peca(el(204, 134, 5, 9), { cor: '#3A2018', tom: .9, s: 0 });
  };
  // Echo, a sonda: batisfera de latão com lente e braço coletor
  E.echo = function (P) {
    var i; P.linha('M200 60C196 40 210 22 204 0', 3); P.linha('M206 60C202 40 216 22 210 0', 1.2);
    [[-1, 0], [1, 0]].forEach(function (s) { P.peca(poli(curva([[200 + s[0] * 92, 250], [200 + s[0] * 120, 320], [200 + s[0] * 96, 352]], 20).concat([[200 + s[0] * 76, 352], [200 + s[0] * 70, 262]]), true), { cor: '#8FA9A2', tom: .3, r: 14 }); P.peca(el(200 + s[0] * 92, 358, 36, 9), { cor: '#8FA9A2', tom: .3, r: 10 }); });
    fio(P, [[304, 212], [352, 230], [364, 284], [338, 312]], 8, 6, { cor: AMB }); P.peca('M338 306C320 312 316 332 326 346L334 330L344 348C358 338 356 316 338 306Z', { cor: AMB, tom: .2, r: 10 });
    P.peca('M172 62H232V96H172Z', { cor: AMB, tom: .2, r: 16 });
    P.peca(el(200, 200, 118, 116), { cor: '#7FB0A6', tom: .16, r: 110, s: .95, l: 2.2 }); P.linha('M84 176C130 158 270 158 316 176M84 226C130 244 270 244 316 226', 1.8);
    for (i = 0; i < 22; i++) { var u = i / 21, x = lerp(92, 308, u), c = Math.sin(u * Math.PI) * 14; P.peca(el(x, 186 - c, 3), { cor: AMB, tom: 0, s: .4, r: 3, l: 1 }).peca(el(x, 217 + c, 3), { cor: AMB, tom: 0, s: .4, r: 3, l: 1 }); }
    P.peca(el(190, 202, 66), { cor: AMB, tom: .2, r: 26, l: 2 }); for (i = 0; i < 10; i++) P.peca(el(190 + Math.cos(i / 10 * TAU) * 58, 202 + Math.sin(i / 10 * TAU) * 58, 4), { cor: '#F6DDA0', tom: 0, s: .5, r: 4, l: 1.1 });
    P.peca(el(190, 202, 48), { cor: '#1F4A52', tom: .7, r: 30, s: .6, l: 1.8 }).claro(el(172, 182, 17, 10, -.7), .95, 3); P.cor.fillStyle = '#D9F3EA'; P.cor.fill(new Path2D(el(172, 182, 15, 8, -.7))); P.peca(el(198, 210, 12), { cor: '#F6DDA0', tom: 0, s: 0, l: 1.4 }).brilho(198, 210, 34, 'rgba(255,226,150,.95)');
  };
  // Sepia, choco-comum (Sepia officinalis), de perfil: manto listrado, nadadeira ondulada, pupila em W
  E.sepia = function (P) {
    var i, c = [], d = [], r = semente(21);
    function braco(l, w0, w1, vent) { var q = curva(l, 60), t = tubo(q, function (u) { return lerp(w0, w1, Math.pow(u, .8)); }); P.peca(t.d, { cor: '#D99A5C', tom: .16, r: w0 * 1.5, s: .8, l: 1.5 }); if (vent) for (var k = 6; k < 56; k += 4) P.peca(el(lerp(q[k][0], t.f[k][0], .55 * vent), lerp(q[k][1], t.f[k][1], .55 * vent), lerp(4, 1.6, k / 60)), { cor: '#FFF3D6', tom: 0, s: .5, r: 3, l: .9 }); }
    braco([[480, 166], [540, 142], [580, 100], [620, 70]], 15, .8); braco([[486, 214], [548, 238], [586, 280], [576, 316]], 15, .8);
    braco([[490, 176], [560, 160], [606, 126], [646, 118]], 15, .8, 1); braco([[490, 206], [560, 224], [612, 236], [640, 270]], 15, .8, -1);
    braco([[494, 186], [566, 180], [620, 160], [672, 168]], 14, .8, 1); braco([[494, 198], [566, 202], [622, 206], [668, 194]], 14, .8, -1);
    for (i = 0; i <= 160; i++) { var a = lerp(-2.86, 2.86, i / 160) + Math.PI, X = 246 + Math.cos(a) * 214, Y = 186 + Math.sin(a) * 104, k = 24 + 7 * Math.sin(i * .62); c.push([X + Math.cos(a) * k, Y + Math.sin(a) * k]); d.push([X, Y]); }
    P.peca(poli(c.concat(d.slice().reverse()), true), { cor: '#F0CF92', tom: .1, r: 18, s: .6, l: 1.6 }); for (i = 2; i < 160; i += 2) P.linha(poli([d[i], [lerp(d[i][0], c[i][0], .82), lerp(d[i][1], c[i][1], .82)]]), .9, .6);
    var m = 'M32 186C34 104 140 72 268 80C352 86 420 106 456 132C468 150 470 216 456 238C410 270 340 292 262 292C136 294 32 268 32 186Z';
    P.peca(m, { cor: '#E0AC62', tom: .14, r: 96, s: .85, l: 2.2 });
    P.dentro(m, function (p) {
      p.claro(el(220, 116, 130, 20, -.02), .7, 14);
      for (i = 0; i < 15; i++) { var x = 74 + i * 26, h = 58 + 26 * Math.sin(i * 1.7), l = curva([[x, 78], [x + 13, 78 + h * .3], [x - 7, 78 + h * .66], [x + 9, 78 + h], [x + 2, 92 + h * 1.35]], 26); p.sombra(tubo(l, function (u) { return 6.5 * Math.sin(Math.PI * Math.min(1, u * .9 + .1)) + 1; }).d, .62, 1, '#8E5426'); }
      for (i = 0; i < 90; i++) p.sombra(el(60 + r() * 380, 180 + r() * 100, 1.6 + r() * 3.4), .55, .4, '#B06E38');
      for (i = 0; i < 46; i++) p.claro(el(80 + r() * 340, 92 + r() * 70, 1.4 + r() * 1.8), .95, .2);
    });
    P.linha('M60 232C160 262 320 262 440 232', 1.2, .6);
    var h = 'M446 128C474 116 508 124 522 152C532 176 530 212 516 232C498 250 468 250 446 240C462 204 462 164 446 128Z'; P.peca(h, { cor: '#E0AC62', tom: .12, r: 34, s: .75, l: 2 });
    P.dentro(h, function (p) { for (i = 0; i < 40; i++) p.sombra(el(456 + r() * 66, 124 + r() * 116, 1.2 + r() * 2), .5, .4, '#B06E38'); });
    P.peca(el(486, 178, 27, 25), { cor: '#C98B4C', tom: .3, r: 12, l: 1.8 }).peca(el(487, 179, 20, 18), { cor: '#FFF3D6', tom: .02, s: .3, r: 8, l: 1.4 });
    var I = P.traco; I.fillStyle = 'rgb(22,14,12)'; I.fill(new Path2D('M471 175C476 171 480 173 483 180C485 184 489 184 491 180C494 173 499 171 503 175C504 188 497 192 487 192C477 192 470 188 471 175Z')); I.fillStyle = '#FFFDF2'; I.fill(new Path2D(el(479, 172, 3.4))); P.linha('M460 168C466 152 480 146 498 150C508 153 513 160 514 168', 2.4);
  };
  // módulo do Observatório Nereida
  E.cupula = function (P) {
    var i; [[90, 300, 60, 386], [160, 300, 146, 392], [300, 300, 314, 392], [370, 300, 400, 386]].forEach(function (q) { fio(P, [[q[0], q[1]], [q[2], q[3]]], 9, 6, { cor: '#6FA39B', tom: .35 }); P.peca(el(q[2], q[3], 19, 7), { cor: '#6FA39B', tom: .35, r: 8 }); });
    fio(P, [[230, 100], [230, 22]], 4, 3, { cor: AMB }); P.linha('M206 52H254M212 68H248', 3); P.peca(el(230, 18, 9), { cor: '#FFE7A8', tom: 0, s: .3, r: 6 });
    var c = 'M62 288C62 164 130 92 230 92C330 92 398 164 398 288Z'; P.peca(c, { cor: '#7FB0A6', tom: .2, r: 110, s: .95, l: 2.2 });
    P.linha('M230 92V288M230 92C170 120 134 190 132 288M230 92C290 120 326 190 328 288M78 206C170 190 290 190 382 206', 1.5, .8);
    for (i = 0; i < 4; i++) { var x = 110 + i * 80; P.peca(el(x, 248, 27), { cor: AMB, tom: .22, r: 10, l: 1.8 }).peca(el(x, 248, 19), { cor: '#FFDF97', tom: 0, s: .35, r: 9, l: 1.4 }).brilho(x, 248, 48, 'rgba(255,222,140,.42)'); }
    P.peca('M44 284H416C424 284 428 292 426 302C424 314 418 318 408 318H52C42 318 36 314 34 302C32 292 36 284 44 284Z', { cor: AMB, tom: .2, r: 16, l: 2 }); for (i = 0; i < 19; i++) P.peca(el(56 + i * 19.4, 301, 3.4), { cor: '#F6DDA0', tom: 0, s: .5, r: 3, l: 1 });
  };
  var TAM = { sepia: [688, 380], cupula: [460, 412] };

  // cenário em pontos claros sobre o azul abissal: perfis do fundo do mar de cada ato
  function fundo(tipo, W, H, k) {
    var P = new Prancha(W, H, k), T = P.tom, r = semente(tipo * 31), i, j; // aqui o tom é a luz: preto = muitos pontos claros
    function relevo(y0, amp, f, esc, s) { var p = []; for (i = 0; i <= 200; i++) { var x = i / 200 * W; p.push([x, y0 - amp * (.5 + .5 * Math.sin(x * f + s)) - amp * .34 * Math.sin(x * f * 2.7 + s * 2) - amp * .12 * Math.sin(x * f * 7 + s)]); } var d = poli(p.concat([[W, H], [0, H]]), true), g = T.createLinearGradient(0, y0 - amp, 0, H); T.fillStyle = '#fff'; T.fill(new Path2D(d)); g.addColorStop(0, 'rgba(0,0,0,' + esc + ')'); g.addColorStop(.5, 'rgba(0,0,0,' + esc * .28 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); T.fillStyle = g; T.fill(new Path2D(d)); return p; }
    function alga(x, y, h) { var l = []; for (var q = 0; q <= 20; q++) l.push([x + Math.sin(q * .5 + x) * 7 * q / 20, y - h * q / 20]); T.fillStyle = 'rgba(0,0,0,.5)'; T.fill(new Path2D(tubo(l, function (u) { return 2.6 * (1 - u) + .8; }).d)); for (q = 2; q < 20; q++) { var s = q % 2 ? 1 : -1; T.fill(new Path2D(el(l[q][0] + s * 11, l[q][1] - 3, 11, 3, s * -.5))); } }
    if (tipo === 1) { relevo(H * .5, 90, .006, .3, 1); for (i = 0; i < 9; i++) alga(W * (.04 + i * .035) + r() * 20, H * .8, 120 + r() * 120); relevo(H * .82, 70, .0045, .75, 4); for (i = 0; i < 12; i++) alga(W * (.7 + i * .026), H * .9, 80 + r() * 130); }
    if (tipo === 2) { relevo(H * .56, 60, .005, .3, 2); [[.12, 210, 34], [.17, 150, 24], [.8, 240, 40], [.86, 170, 28], [.92, 120, 22]].forEach(function (q) { var x = W * q[0], y = H * .96; for (j = 0; j < 7; j++) { T.save(); T.filter = 'blur(' + (6 + j * 4) * k + 'px)'; T.fillStyle = 'rgba(0,0,0,' + (.34 - j * .035) + ')'; T.fill(new Path2D(el(x + Math.sin(j * 1.3) * 16 + j * 6, y - q[1] - 14 - j * 26, 14 + j * 9, 16 + j * 5))); T.restore(); T.filter = 'none'; } var l = []; for (j = 0; j <= 14; j++) l.push([x + Math.sin(j) * 3, y - q[1] * j / 14]); P.tom.fillStyle = '#fff'; P.peca(tubo(l, function (u) { return q[2] * (1 - u * .62) + Math.sin(u * 40) * 3; }).d, { tom: .75, s: 0, l: 0 }); T.save(); T.clip(new Path2D(tubo(l, function (u) { return q[2] * (1 - u * .62) + 3; }).d)); T.filter = 'blur(' + 9 * k + 'px)'; T.fillStyle = 'rgba(255,255,255,.95)'; T.fillRect(x + q[2] * .1, y - q[1] - 20, q[2] * 2, q[1] + 20); T.restore(); T.filter = 'none'; }); relevo(H * .9, 46, .006, .8, 1); }
    if (tipo === 3) { relevo(H * .5, 120, .003, .26, 3.4); relevo(H * .8, 60, .005, .7, 2); for (i = 0; i < 11; i++) { var x = W * .58 + i * 34, a = 120 * Math.sin((i + 1.4) / 12.5 * Math.PI) + 26, b = curva([[x, H * .9], [x - 26, H * .9 - a * .7], [x + 8, H * .9 - a], [x + 34, H * .9 - a * .72]], 20); T.fillStyle = 'rgba(0,0,0,.78)'; T.fill(new Path2D(tubo(b, function (u) { return 5 * (1 - u * .6); }).d)); } relevo(H * .95, 26, .008, .8, 5); }
    for (i = 0; i < 260; i++) { T.fillStyle = 'rgba(0,0,0,.5)'; T.fill(new Path2D(el(r() * W, r() * H * .8, .8 + r()))); }
    return P.fechar({ lavagem: 0, tinta: 'rgb(176,214,206)', min: 2, max: 11, ponto: .7, tent: W * H * 2.2, semente: tipo });
  }
  window.Pranchas = {
    especime: function (id, k) { var t = TAM[id] || [400, 400], P = new Prancha(t[0], t[1], k); E[id](P); return P.fechar({ lavagem: .92 }); },
    fundo: fundo,
    // para ferramentas/arte/fossa.js, que desenha o nível avançado com a mesma técnica
    pecas: E, tamanhos: TAM, Prancha: Prancha, util: { semente: semente, lerp: lerp, n1: n1, poli: poli, curva: curva, el: el, tubo: tubo, fio: fio, raios: raios },
  };
})();
