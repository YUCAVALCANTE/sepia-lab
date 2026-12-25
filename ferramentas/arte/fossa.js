/* Sepia.lab: pranchas da Fossa (nível avançado), na mesma técnica de pontilhado de pontilhado.js.
   Quinze espécies reais do mar profundo, uma por estação, e as quatro paredes da fossa em pontos claros. */
(function () {
  'use strict';
  var U = window.Pranchas.util, E = window.Pranchas.pecas, Prancha = window.Pranchas.Prancha;
  var semente = U.semente, lerp = U.lerp, n1 = U.n1, poli = U.poli, curva = U.curva, el = U.el, tubo = U.tubo, fio = U.fio;
  var AMB = '#E3B368', COR = '#D08A6C', PET = '#7FB5AC', MAR = '#F3E3C0', OLI = '#B9B27C', ROS = '#DDA99A';
  function pinta(P, x, y, r) { P.peca(el(x, y, r), { tom: 0, s: 0, cor: '#E9FFF6', l: 1.3 }).brilho(x, y, r * 3.4); }

  // 1 peixe-tripé (Bathypterois grallator): fica em pé na lama sobre três raios finos
  E.f1 = function (P) {
    fio(P, [[196, 196], [178, 262], [150, 330], [128, 388]], 4.6, 2, { cor: AMB }); fio(P, [[182, 198], [150, 262], [106, 330], [70, 384]], 4.6, 2, { cor: AMB });
    fio(P, [[336, 180], [352, 250], [362, 320], [366, 388]], 4.6, 2, { cor: AMB });
    P.peca('M322 158C346 142 366 130 388 126C382 146 376 162 372 176C364 186 350 192 334 194Z', { cor: AMB, tom: .2, r: 12 }).linha('M334 166L382 132M336 174L378 152M338 182L372 172', 1, .7);
    var i; for (i = 0; i < 8; i++) fio(P, [[134, 152], [150 + i * 11, 108 - i * 1], [178 + i * 20, 70 + i * 4], [196 + i * 25, 28 + i * 13]], 2.6, 1, { cor: '#F6DDA0', tom: .1 });
    P.peca('M204 142C214 106 236 92 256 90C252 112 252 128 256 146Z', { cor: AMB, tom: .2, r: 12 }).linha('M214 140L244 98M224 140L250 104M236 142L254 112', 1, .7);
    P.peca('M252 194C262 214 276 222 292 222C288 210 288 200 290 190Z', { cor: AMB, tom: .2, r: 10 });
    var c = 'M34 176C52 152 92 138 140 138C210 138 280 150 336 162C342 172 342 182 338 192C284 204 214 212 146 208C96 206 52 198 34 176Z';
    P.peca(c, { cor: '#C9BFA4', tom: .2, r: 46, s: .9, l: 1.8 });
    P.dentro(c, function (p) { p.sombra('M20 130H350V160C260 148 140 146 40 172Z', .38, 12); for (var a = 0; a < 20; a++) for (var b = -2; b < 3; b++) p.linha('M' + (124 + a * 10.6 + (b & 1) * 5) + ' ' + (174 + b * 13) + 'q6 6 0 12', .8, .4); });
    P.linha('M34 178C56 184 78 184 98 178', 2).linha('M112 144C124 160 124 188 110 204', 1.6); P.olho(82, 162, 6, '#CFE3DD');
    P.peca('M184 200C196 196 206 198 212 204C204 212 192 212 184 208Z', { cor: AMB, tom: .2, r: 6 });
  };
  // 2 peixe-víbora (Chauliodus sloani)
  E.f2 = function (P) {
    fio(P, [[150, 146], [146, 92], [110, 48], [66, 52]], 3.6, 1.6, { cor: '#4F6A70' });
    var l = curva([[92, 180], [140, 176], [196, 190], [246, 220], [292, 246], [334, 244], [366, 218]], 110);
    P.peca('M352 222C364 200 376 188 392 182C390 200 388 210 390 222C388 236 392 248 396 260C378 254 364 242 356 232Z', { cor: '#5D7F86', tom: .35, r: 12 }).linha('M362 216L388 190M364 224L388 222M364 232L390 254', 1, .7);
    P.peca('M306 226C318 206 332 200 344 204C340 216 340 224 342 234Z', { cor: '#5D7F86', tom: .3, r: 8 }).peca('M300 258C310 278 324 284 338 280C332 268 332 260 332 252Z', { cor: '#5D7F86', tom: .3, r: 8 });
    var t = tubo(l, function (u) { return u < .16 ? lerp(24, 33, u / .16) : lerp(33, 7, (u - .16) / .84); });
    P.peca(t.d, { cor: '#6F949B', tom: .34, r: 40, s: .95, l: 1.8 });
    P.dentro(t.d, function (p) { for (var i = 14; i < 104; i += 6) for (var j = 0; j < 4; j++) { var v = .16 + j * .22 + (i / 6 & 1) * .1, x = lerp(t.e[i][0], t.f[i][0], v), y = lerp(t.e[i][1], t.f[i][1], v); p.linha(poli([0, 1, 2, 3, 4, 5].map(function (q) { var a = q * Math.PI / 3; return [x + Math.cos(a) * 7, y + Math.sin(a) * 6]; }), true), .8, .5); } });
    // cabeça de boca escancarada
    P.peca('M52 196C70 204 100 212 118 206C124 224 112 244 92 252C74 254 56 246 44 232C50 220 52 208 52 196Z', { cor: '#2B1A17', tom: .9, s: 0 });
    P.peca('M40 236C54 252 84 262 108 252C122 246 130 232 130 216C136 236 128 262 104 272C76 280 46 266 34 244Z', { cor: '#6F949B', tom: .3, r: 16, l: 1.8 });
    P.peca('M46 176C54 152 84 142 116 146C136 150 146 166 144 192C140 210 128 220 116 214C96 208 70 204 48 196C42 190 42 182 46 176Z', { cor: '#6F949B', tom: .26, r: 28, l: 1.8 });
    [[56, 196, -3, 52], [72, 200, 2, 26], [86, 204, 3, 34], [100, 207, 4, 22]].forEach(function (q) { P.peca('M' + (q[0] - 4) + ' ' + q[1] + 'L' + (q[0] + q[2]) + ' ' + (q[1] + q[3]) + 'L' + (q[0] + 5) + ' ' + (q[1] + 1) + 'Z', { cor: '#FFFDF2', tom: 0, s: .3, r: 4, l: 1.2 }); });
    [[42, 242, 0, -62], [58, 252, 4, -34], [76, 258, 5, -40], [94, 256, 6, -26]].forEach(function (q) { P.peca('M' + (q[0] - 5) + ' ' + q[1] + 'L' + (q[0] + q[2]) + ' ' + (q[1] + q[3]) + 'L' + (q[0] + 5) + ' ' + (q[1] + 2) + 'Z', { cor: '#FFFDF2', tom: 0, s: .3, r: 4, l: 1.2 }); });
    P.olho(92, 172, 12, '#CFE3DD'); P.peca('M152 210C168 226 172 250 162 268C150 256 142 236 142 216Z', { cor: '#5D7F86', tom: .3, r: 8 });
    for (var i = 12; i < 104; i += 7) pinta(P, lerp(t.f[i][0], t.e[i][0], .1), lerp(t.f[i][1], t.e[i][1], .1), i < 60 ? 3.6 : 2.8);
    pinta(P, 62, 53, 6); P.brilho(62, 53, 42);
  };
  // 3 vermes-tubo gigantes (Riftia pachyptila)
  E.f3 = function (P) {
    [[96, 372, 70, 150, 16], [300, 374, 336, 170, 15], [140, 380, 134, 96, 18], [252, 380, 262, 116, 17], [196, 384, 196, 60, 20], [66, 384, 38, 226, 12], [330, 386, 372, 250, 11]].forEach(function (q, z) {
      var l = curva([[q[0], q[1]], [lerp(q[0], q[2], .3) + (z % 2 ? 9 : -9), lerp(q[1], q[3], .36)], [lerp(q[0], q[2], .7) - (z % 2 ? 7 : -7), lerp(q[1], q[3], .7)], [q[2], q[3]]], 60), W = q[4];
      var n = 9, i; for (i = 0; i < n; i++) { var a = lerp(-2.5, -.64, i / (n - 1)), L = W * (3 + .7 * Math.sin(i * 2.1)); fio(P, [[q[2], q[3] + 4], [q[2] + Math.cos(a) * L * .55 + Math.sin(i) * 3, q[3] + Math.sin(a) * L * .6], [q[2] + Math.cos(a) * L * .9, q[3] + Math.sin(a) * L]], W * .36, W * .16, { cor: i % 2 ? '#B2392B' : '#C9503C', tom: .28, s: .7 }); }
      P.peca('M' + (q[2] - W * .7) + ' ' + q[3] + 'C' + (q[2] - W * .8) + ' ' + (q[3] - W * 1.5) + ' ' + (q[2] - W * .3) + ' ' + (q[3] - W * 2.3) + ' ' + q[2] + ' ' + (q[3] - W * 2.4) + 'C' + (q[2] + W * .3) + ' ' + (q[3] - W * 2.3) + ' ' + (q[2] + W * .8) + ' ' + (q[3] - W * 1.5) + ' ' + (q[2] + W * .7) + ' ' + q[3] + 'Z', { cor: '#C64634', tom: .2, r: W, s: .8 });
      var t = tubo(l, function (u) { return lerp(W * 1.05, W * .92, u); }); P.peca(t.d, { cor: '#F1E8D2', tom: .08, r: W * 1.3, s: .8, l: 1.8 });
      for (i = 6; i < 58; i += 7) P.linha(poli(curva([t.e[i], [l[i][0], l[i][1] + 5], t.f[i]], 8)), 1, .5);
      P.peca(el(q[2], q[3], W * .98, W * .34), { cor: '#8C2A20', tom: .5, s: .2, r: 5 });
    });
    P.peca('M8 392C40 362 84 372 120 366C170 360 226 366 276 364C324 362 366 370 394 392Z', { cor: '#5E5249', tom: .5, r: 24 });
  };
  // 4 mexilhões de fonte hidrotermal (Bathymodiolus thermophilus)
  E.f4 = function (P) {
    function mexilhao(x, y, g, k, cor) {
      var R = function (a, b) { return n1(x + (a * Math.cos(g) - b * Math.sin(g)) * k) + ' ' + n1(y + (a * Math.sin(g) + b * Math.cos(g)) * k); };
      var d = 'M' + R(-96, 14) + 'C' + R(-92, -8) + ' ' + R(-52, -34) + ' ' + R(-2, -46) + 'C' + R(48, -56) + ' ' + R(96, -34) + ' ' + R(100, 0) + 'C' + R(100, 34) + ' ' + R(60, 44) + ' ' + R(16, 36) + 'C' + R(-20, 28) + ' ' + R(-70, 32) + ' ' + R(-96, 14) + 'Z';
      P.peca(d, { cor: cor, tom: .22, r: 40 * k, s: .9, l: 1.9 });
      P.dentro(d, function (p) { for (var i = 1; i < 9; i++) { var f = i / 9; p.linha('M' + R(-96, 14) + 'C' + R(-92 + 8 * f, 14 - 22 * f) + ' ' + R(-70 + 60 * f, -40 * f - 4) + ' ' + R(-96 + 180 * f, 8 - 44 * f) + 'C' + R(-96 + 206 * f, 8 - 30 * f) + ' ' + R(-96 + 204 * f, 34 * f) + ' ' + R(-96 + 130 * f, 14 + 26 * f), 1.1, .5); } p.claro(el(x + 10 * k * Math.cos(g), y - 14 * k, 34 * k, 8 * k, g), .7, 7); p.sombra(el(x - 84 * k * Math.cos(g), y - 84 * k * Math.sin(g), 20 * k, 16 * k), .3, 6, '#D9C08A'); });
    }
    // moita: o bico (mais fino) preso à rocha, a boca aberta para a água
    mexilhao(200, 170, -1.5, 1.14, '#A87A40'); mexilhao(112, 208, -2.0, 1.06, '#B88A4A'); mexilhao(292, 206, -1.12, 1.08, '#B07E42'); mexilhao(84, 298, -2.55, .78, '#A87A40'); mexilhao(318, 300, -.58, .78, '#C39A58'); mexilhao(152, 272, -1.86, 1.02, '#C39A58'); mexilhao(250, 276, -1.24, 1.02, '#A87A40'); mexilhao(200, 326, -1.62, .74, '#B88A4A');
    [[96, 348, 84, 382], [150, 356, 150, 386], [246, 356, 256, 384], [304, 348, 316, 380]].forEach(function (q) { fio(P, [[q[0], q[1]], [(q[0] + q[2]) / 2 + 6, (q[1] + q[3]) / 2], [q[2], q[3]]], 2, 1); });
    P.peca('M14 392C60 360 130 372 200 366C270 360 340 366 388 392Z', { cor: '#5E5249', tom: .5, r: 20 });
  };
  // 5 caranguejo-yeti (Kiwa hirsuta), visto de cima
  E.f5 = function (P) {
    var r = semente(9), i;
    [-1, 1].forEach(function (s) {
      [[24, 250, 92, 236, 132, 296, 160, 330], [24, 266, 84, 268, 108, 336, 122, 376], [20, 236, 98, 206, 152, 236, 184, 262]].forEach(function (q) { fio(P, [[200 + s * q[0], q[1]], [200 + s * q[2], q[3]], [200 + s * q[4], q[5]], [200 + s * q[6], q[7]]], 8, 2.4, { cor: '#EFE3C6', tom: .12 }); });
      var l = curva([[200 + s * 34, 214], [200 + s * 96, 186], [200 + s * 140, 126], [200 + s * 128, 66]], 60);
      // cerdas: a "barba" onde ele cria bactérias
      for (i = 0; i < 210; i++) { var u = Math.floor(6 + r() * 50), a = r() * Math.PI * 2, L = 13 + r() * 20, x = l[u][0], y = l[u][1]; fio(P, [[x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * L * .7 + 2, y + Math.sin(a) * L * .7 + 4], [x + Math.cos(a) * (L + 4), y + Math.sin(a) * (L + 4) + 9]], 2.2, .7, { cor: i % 3 ? '#E8D5A6' : '#CDB27C', tom: .18, l: .8 }); }
      var t = tubo(l, function (u) { return u < .3 ? 11 : 14; }); P.peca(t.d, { cor: '#F3E9D0', tom: .1, r: 16, s: .8, l: 1.8 });
      P.peca('M' + (200 + s * 112) + ' 74C' + (200 + s * 104) + ' 50 ' + (200 + s * 112) + ' 28 ' + (200 + s * 124) + ' 14C' + (200 + s * 126) + ' 32 ' + (200 + s * 126) + ' 46 ' + (200 + s * 132) + ' 56C' + (200 + s * 136) + ' 42 ' + (200 + s * 142) + ' 30 ' + (200 + s * 152) + ' 22C' + (200 + s * 158) + ' 44 ' + (200 + s * 154) + ' 66 ' + (200 + s * 144) + ' 80Z', { cor: '#F3E9D0', tom: .1, r: 12, l: 1.8 });
      fio(P, [[200 + s * 14, 158], [200 + s * 26, 120], [200 + s * 62, 92]], 2.4, 1);
    });
    P.peca('M154 262C160 312 178 336 200 340C222 336 240 312 246 262Z', { cor: '#EFE3C6', tom: .16, r: 26 }).linha('M160 284C184 292 216 292 240 284M168 306C188 314 212 314 232 306M182 326C194 330 206 330 218 326', 1.3, .8);
    var c = 'M200 148C216 152 224 164 234 170C250 190 256 232 246 262C232 280 168 280 154 262C144 232 150 190 166 170C176 164 184 152 200 148Z';
    P.peca(c, { cor: '#F6EDD6', tom: .08, r: 50, s: .75, l: 2 }).linha('M160 216C184 204 216 204 240 216M200 160V204M172 236C176 250 180 262 186 270M228 236C224 250 220 262 214 270', 1.3, .7);
    P.peca(el(188, 168, 3), { cor: '#D8C8A4', tom: .3, s: 0, l: 1 }).peca(el(212, 168, 3), { cor: '#D8C8A4', tom: .3, s: 0, l: 1 });
  };
  // 6 chaminé negra: sulfetos que precipitam quando a água a mais de 300 °C encontra o mar
  E.f6 = function (P) {
    var i, r = semente(21); for (i = 0; i < 17; i++) { var u = i / 16; P.peca(el(208 + Math.sin(u * 7) * 18 + u * 54, 128 - u * 92, 12 + u * 30, 11 + u * 19, u), { cor: '#4B5357', tom: .72 - u * .34, s: .5, r: 16, l: 0 }); }
    for (i = 0; i < 8; i++) { var v = i / 7; P.peca(el(130 - v * 34 + Math.sin(v * 6) * 9, 210 - v * 108, 6 + v * 17, 6 + v * 12, v), { cor: '#4B5357', tom: .66 - v * .3, s: .5, r: 9, l: 0 }); }
    P.peca('M92 392C96 330 104 280 116 232C114 220 120 212 130 212C142 212 146 222 144 232C150 262 160 300 176 330L186 392Z', { cor: '#8A6A4E', tom: .45, r: 26, l: 1.8 });
    var c = 'M138 392C140 340 158 314 164 280C158 262 172 252 174 232C168 214 180 204 184 184C180 164 188 150 192 136C196 126 220 124 226 136C232 156 228 170 236 188C246 206 238 222 246 240C258 260 246 276 258 300C270 330 288 352 294 392Z';
    P.peca(c, { cor: '#9A7552', tom: .4, r: 60, s: .95, l: 2 });
    P.dentro(c, function (p) { for (i = 0; i < 46; i++) { var x = 150 + r() * 130, y = 160 + r() * 226; p.linha('M' + n1(x) + ' ' + n1(y) + 'q' + n1(8 + r() * 12) + ' ' + n1(-6 + r() * 14) + ' ' + n1(18 + r() * 16) + ' ' + n1(r() * 9), 1.1, .6); if (i % 3 === 0) p.sombra(el(x, y, 8 + r() * 9, 4 + r() * 5, r()), .5, 3); } p.sombra('M176 392C186 320 186 240 196 140H170L130 392Z', .1, 8, '#B98A4C'); });
    P.peca(el(209, 134, 18, 6), { cor: '#22181A', tom: .95, s: 0, l: 1.6 }).peca(el(130, 216, 9, 4), { cor: '#22181A', tom: .95, s: 0, l: 1.4 });
    P.brilho(209, 130, 26, 'rgba(255,170,90,.75)').brilho(130, 212, 14, 'rgba(255,170,90,.6)');
    for (i = 0; i < 9; i++) { var xx = 84 + i * 28 + r() * 8; P.peca(el(xx, 382 - r() * 10, 13, 8, r()), { cor: i % 2 ? '#F1E8D2' : '#C39A58', tom: .15, r: 8 }); }
    P.peca('M28 396C90 376 310 376 376 396Z', { cor: '#5E5249', tom: .5, r: 12 });
  };
  // 7 camarão das fontes (Rimicaris exoculata): sem olhos, com um órgão de luz nas costas
  E.f7 = function (P) {
    function camarao(X, Y, k, g) {
      var c = Math.cos(g), s = Math.sin(g), Q = function (a, b) { return [X + (a * c - b * s) * k, Y + (a * s + b * c) * k]; }, S = function (a, b) { var q = Q(a, b); return n1(q[0]) + ' ' + n1(q[1]); }, i;
      for (i = 0; i < 5; i++) fio(P, [Q(-46 + i * 17, 26), Q(-60 + i * 15, 56), Q(-46 + i * 14, 80 + (i % 2) * 6)], 3.6 * k, 1.4 * k, { cor: '#E9C9A6', tom: .15 });
      for (i = 0; i < 5; i++) P.peca('M' + S(34 + i * 17, 26 + i * 2) + 'C' + S(28 + i * 17, 46) + ' ' + S(34 + i * 17, 58) + ' ' + S(46 + i * 16, 60 + i) + 'C' + S(50 + i * 16, 48) + ' ' + S(50 + i * 17, 36) + ' ' + S(48 + i * 17, 26) + 'Z', { cor: '#E9C9A6', tom: .15, r: 6 * k });
      fio(P, [Q(-84, 6), Q(-120, -8), Q(-136, 22), Q(-130, 60)], 2.4 * k, 1, {}); fio(P, [Q(-84, 10), Q(-112, 16), Q(-116, 44), Q(-104, 76)], 2.4 * k, 1, {});
      [[-.5, 40], [0, 46], [.5, 40]].forEach(function (q) { P.peca('M' + S(136, 10) + 'C' + S(150, 0 + q[0] * 34) + ' ' + S(166, 4 + q[0] * 46) + ' ' + S(136 + q[1], 16 + q[0] * 62) + 'C' + S(160, 26 + q[0] * 40) + ' ' + S(148, 24 + q[0] * 20) + ' ' + S(134, 22) + 'Z', { cor: '#E2B58E', tom: .2, r: 7 * k }); });
      for (i = 5; i >= 0; i--) { var a = 26 + i * 20, w = 34 - i * 3.6; P.peca('M' + S(a, -w + i * 5) + 'C' + S(a + 18, -w + i * 6) + ' ' + S(a + 25, 0) + ' ' + S(a + 20, 28 - i) + 'L' + S(a - 4, 30 - i) + 'Z', { cor: '#EBCFAE', tom: .14, r: 16 * k, l: 1.6 }); }
      var d = 'M' + S(-90, 8) + 'C' + S(-86, -20) + ' ' + S(-40, -42) + ' ' + S(20, -38) + 'C' + S(40, -34) + ' ' + S(44, 10) + ' ' + S(36, 32) + 'C' + S(0, 42) + ' ' + S(-60, 38) + ' ' + S(-90, 8) + 'Z';
      P.peca(d, { cor: '#F0D7B6', tom: .1, r: 36 * k, s: .85, l: 1.8 }).linha('M' + S(-70, 20) + 'C' + S(-40, 14) + ' ' + S(0, 14) + ' ' + S(32, 20), 1.1, .6);
      P.peca('M' + S(-56, -22) + 'C' + S(-34, -36) + ' ' + S(0, -36) + ' ' + S(18, -28) + 'C' + S(0, -20) + ' ' + S(-34, -14) + ' ' + S(-56, -22) + 'Z', { cor: '#F3A7A0', tom: .05, s: .3, r: 8 * k }); var m = Q(-20, -26); P.brilho(m[0], m[1], 26 * k, 'rgba(255,196,180,.7)');
    }
    camarao(250, 92, .74, -.24); camarao(168, 214, 1.02, .1); camarao(268, 330, .66, -.1);
  };
  // 8 caracol-de-pé-escamoso (Chrysomallon squamiferum): escamas com sulfeto de ferro
  E.f8 = function (P) {
    var i, j, pe = 'M44 330C50 286 96 258 160 258C236 256 312 268 350 300C372 320 366 346 340 352C250 362 130 362 74 354C52 350 42 342 44 330Z';
    P.peca(pe, { cor: '#B9654D', tom: .3, r: 26 });
    for (j = 4; j >= 0; j--) for (i = 0; i < 15 - j; i++) { var x = 72 + j * 10 + i * 20 + (j % 2) * 9, y = 340 - j * 17; if (x > 352 - j * 6) continue; P.peca('M' + n1(x - 13) + ' ' + n1(y - 8) + 'C' + n1(x - 10) + ' ' + n1(y - 20) + ' ' + n1(x + 10) + ' ' + n1(y - 20) + ' ' + n1(x + 13) + ' ' + n1(y - 8) + 'C' + n1(x + 11) + ' ' + n1(y + 12) + ' ' + n1(x + 4) + ' ' + n1(y + 17) + ' ' + n1(x) + ' ' + n1(y + 18) + 'C' + n1(x - 6) + ' ' + n1(y + 16) + ' ' + n1(x - 12) + ' ' + n1(y + 10) + ' ' + n1(x - 13) + ' ' + n1(y - 8) + 'Z', { cor: '#4E5B63', tom: .4, r: 12, s: .8, l: 1.5 }).claro(el(x - 4, y - 4, 3, 5, .3), .7, 1.5); }
    // cabeça
    P.peca('M62 318C36 314 22 292 34 274C48 258 78 260 96 272C104 292 92 314 62 318Z', { cor: '#C98A72', tom: .2, r: 18 }); fio(P, [[48, 270], [34, 244], [20, 232]], 5, 2, { cor: '#C98A72' }); fio(P, [[70, 264], [66, 238], [54, 220]], 5, 2, { cor: '#C98A72' });
    var c = 'M88 262C70 208 96 126 170 90C214 70 270 78 300 116C336 156 344 218 322 260C290 286 130 288 88 262Z';
    P.peca(c, { cor: '#6B5A48', tom: .4, r: 80, s: .95, l: 2 });
    P.dentro(c, function (p) { for (i = 0; i < 17; i++) p.linha('M' + (70 + i * 17) + ' 290C' + (70 + i * 15) + ' 220 ' + (110 + i * 11) + ' 130 ' + (180 + i * 6) + ' 84', 1.1, .5); p.claro(el(180, 150, 44, 22, -.7), .5, 12); });
    P.linha('M300 116C276 100 244 110 234 134C226 160 246 180 270 174C288 168 292 146 276 138C264 134 254 144 260 154', 2.2).linha('M234 134C200 150 130 200 104 266M270 174C250 200 220 240 214 280', 1.8, .85);
  };
  // 9 lírio-do-mar (crinoide pedunculado)
  E.f9 = function (P) {
    var l = curva([[214, 392], [196, 330], [208, 270], [200, 206]], 90), t = tubo(l, function (u) { return lerp(8, 7, u); }), i, j;
    [[20, 1], [42, -1], [62, 1]].forEach(function (q) { for (j = 0; j < 3; j++) fio(P, [l[q[0]], [l[q[0]][0] + q[1] * (22 + j * 6), l[q[0]][1] - 6 + j * 9], [l[q[0]][0] + q[1] * (44 + j * 5), l[q[0]][1] + 8 + j * 16]], 2.4, 1, { cor: OLI }); });
    P.peca(t.d, { cor: '#D9C48E', tom: .16, r: 10 }); for (i = 3; i < 90; i += 4) P.linha(poli([t.e[i], t.f[i]]), 1.2, .8);
    // braços plumados em leque
    for (i = 0; i < 13; i++) { var a = lerp(-3.05, -.09, i / 12), L = 150 + 22 * Math.sin(i * 1.9), b = curva([[200 + Math.cos(a) * 14, 196 + Math.sin(a) * 10], [200 + Math.cos(a) * L * .5, 196 + Math.sin(a) * L * .56 + 8], [200 + Math.cos(a) * L * .92, 196 + Math.sin(a) * L * .92], [200 + Math.cos(a) * L * 1.06 + Math.cos(a) * 12, 196 + Math.sin(a) * L * 1.02 + (i === 0 || i === 12 ? 26 : 12)]], 46), cor = i % 2 ? '#E2B04E' : '#D99A48';
      for (j = 7; j < 46; j += 2) { var g = Math.atan2(b[j][1] - b[j - 1][1], b[j][0] - b[j - 1][0]), M = 19 * Math.sin((j - 4) / 43 * Math.PI) + 5; [-1, 1].forEach(function (s) { fio(P, [b[j], [b[j][0] + Math.cos(g + s * .95) * M, b[j][1] + Math.sin(g + s * .95) * M]], 2, .8, { cor: cor, tom: .2, l: .8 }); }); }
      fio(P, b.filter(function (_, z) { return z % 9 === 0; }), 4.4, 1.6, { cor: cor }); }
    P.peca('M176 196C178 180 222 180 224 196C222 212 212 222 200 224C188 222 178 212 176 196Z', { cor: '#C98A3E', tom: .25, r: 12, l: 1.8 }).linha('M188 186L192 218M200 184V222M212 186L208 218', 1, .7);
  };
  // 10 porco-do-mar (Scotoplanes globosa), um pepino-do-mar que anda
  E.f10 = function (P) {
    var i; [[112, 292, 96, 356], [150, 300, 142, 368], [192, 304, 190, 372], [234, 302, 240, 368], [274, 294, 288, 356]].forEach(function (q) { fio(P, [[q[0] + 10, q[1] - 14], [q[2] + 22, lerp(q[1], q[3], .5)], [q[2] + 8, q[3] - 6]], 11, 7, { cor: '#D49A94', tom: .3 }); });
    fio(P, [[142, 136], [128, 90], [96, 54]], 9, 4, { cor: '#E5B3AB', tom: .14 }); fio(P, [[178, 122], [178, 70], [156, 26]], 9, 4, { cor: '#E5B3AB', tom: .14 }); fio(P, [[262, 126], [288, 82], [324, 62]], 9, 4, { cor: '#E5B3AB', tom: .14 }); fio(P, [[294, 146], [330, 116], [366, 112]], 8, 3.6, { cor: '#E5B3AB', tom: .14 });
    var c = 'M52 230C50 170 110 120 204 118C292 118 350 166 348 226C346 284 290 312 204 312C116 312 54 286 52 230Z';
    P.peca(c, { cor: '#EDBFB6', tom: .1, r: 90, s: .85, l: 2 });
    P.dentro(c, function (p) { p.claro(el(150, 168, 60, 20, -.25), .9, 12); p.linha('M96 160C170 136 260 138 316 172M78 282C140 296 250 298 320 274', 1.1, .45); for (i = 0; i < 6; i++) p.linha('M' + (120 + i * 34) + ' 306C' + (112 + i * 36) + ' 292 ' + (122 + i * 34) + ' 280 ' + (130 + i * 32) + ' 276', 1, .5); });
    [[84, 296, 62, 346], [128, 308, 112, 378], [174, 312, 164, 388], [222, 312, 222, 390], [268, 306, 278, 380], [308, 292, 330, 350]].forEach(function (q) { var t = tubo(curva([[q[0], q[1] - 18], [lerp(q[0], q[2], .5) + 8, lerp(q[1], q[3], .5)], [q[2], q[3]]], 30), function (u) { return lerp(15, 9, u); }); P.peca(t.d, { cor: '#EDBFB6', tom: .12, r: 16, l: 1.7 }).peca(el(q[2], q[3], 10, 7), { cor: '#D49A94', tom: .2, r: 5 }); });
    for (i = 0; i < 9; i++) { var a = lerp(1.5, 4.5, i / 8), x = 62 + Math.cos(a) * 17, y = 252 + Math.sin(a) * 25; fio(P, [[62, 252], [x, y], [x - 9, y + 4]], 4.4, 4, { cor: '#D49A94', tom: .2 }).peca(el(x - 10, y + 4, 5.4), { cor: '#F6DAD2', tom: .06, r: 4 }); }
  };
  // 11 polvo-dumbo (Grimpoteuthis)
  E.f11 = function (P) {
    var i; [-1, 1].forEach(function (s) { var d = 'M' + (200 + s * 70) + ' 128C' + (200 + s * 96) + ' 82 ' + (200 + s * 146) + ' 56 ' + (200 + s * 178) + ' 78C' + (200 + s * 194) + ' 108 ' + (200 + s * 156) + ' 158 ' + (200 + s * 78) + ' 168Z'; P.peca(d, { cor: '#E5A184', tom: .16, r: 30, l: 1.8 }).linha([0, 1, 2, 3].map(function (z) { return 'M' + (200 + s * 84) + ' ' + (136 + z * 8) + 'L' + (200 + s * (168 - z * 8)) + ' ' + (88 + z * 17); }).join(''), 1, .5); });
    // saia de braços unidos por membrana
    var sa = 'M116 198C92 240 62 286 44 340C58 334 66 330 76 334C86 352 98 360 108 372C116 356 124 346 134 344C146 360 156 376 168 390C176 370 188 356 200 354C212 356 224 370 232 390C244 376 254 360 266 344C276 346 284 356 292 372C302 360 314 352 324 334C334 330 342 334 356 340C338 286 308 240 284 198Z';
    P.peca(sa, { cor: '#D98B6E', tom: .22, r: 46, s: .85, l: 1.8 });
    P.dentro(sa, function (p) { [[44, 340], [108, 372], [168, 390], [232, 390], [292, 372], [356, 340]].forEach(function (q) { var l = curva([[lerp(200, q[0], .3), 210], [lerp(200, q[0], .66), 280], q], 40); p.sombra(tubo(l, function (u) { return lerp(12, 5, u); }).d, .22, 5); p.linha(poli(l), 1.2, .55); for (i = 10; i < 38; i += 4) p.linha(el(l[i][0], l[i][1], 3.6), 1, .7); }); });
    var c = 'M106 176C96 98 142 40 200 40C258 40 304 98 294 176C290 214 252 232 200 232C148 232 110 214 106 176Z';
    P.peca(c, { cor: '#EBAF92', tom: .1, r: 80, s: .85, l: 2 }).dentro(c, function (p) { p.claro(el(166, 90, 34, 20, -.6), .9, 10); }); P.olho(150, 176, 15, '#CFE3DD').olho(250, 176, 15, '#CFE3DD');
  };
  // 12 esponja pingue-pongue (Chondrocladia lampadiglobus): uma esponja que caça
  E.f12 = function (P) {
    var l = curva([[204, 392], [198, 320], [204, 250], [200, 176]], 60); P.peca(tubo(l, function (u) { return lerp(9, 6, u); }).d, { cor: '#CFE0D6', tom: .16, r: 10 });
    for (var j = 0; j < 4; j++) fio(P, [[204, 380], [188 - j * 14 + (j > 1 ? 70 : 0), 386], [170 - j * 22 + (j > 1 ? 130 : 0), 396]], 4, 1.6, { cor: '#CFE0D6' });
    var bs = []; for (var i = 0; i < 17; i++) { var a = lerp(-3.3, .16, i / 16), L = i % 2 ? 158 : 102; bs.push([200 + Math.cos(a) * L, 184 + Math.sin(a) * L * .96, i % 2 ? 20 : 23, a, L]); }
    bs.forEach(function (b) { fio(P, [[200, 184], [200 + Math.cos(b[3]) * b[4] * .5, 184 + Math.sin(b[3]) * b[4] * .4 - 8], [b[0], b[1]]], 3.4, 2.4, { cor: '#CFE0D6' }); });
    P.peca(el(200, 184, 15, 13), { cor: '#CFE0D6', tom: .16, r: 10 });
    bs.concat([[200, 118, 21], [166, 232, 17], [236, 230, 17]]).forEach(function (b) { if (!b[3]) fio(P, [[200, 184], [b[0], b[1]]], 3, 2.4, { cor: '#CFE0D6' }); P.peca(el(b[0], b[1], b[2]), { cor: '#EAF6EE', tom: .06, r: b[2] * 1.4, s: .9, l: 1.6 }).claro(el(b[0] - b[2] * .34, b[1] - b[2] * .36, b[2] * .28, b[2] * .2, -.6), 1, 2); });
  };
  // 13 peixe-pelicano (Eurypharynx pelecanoides)
  E.f13 = function (P) {
    var l = curva([[128, 126], [190, 138], [252, 176], [306, 232], [320, 300], [272, 352], [206, 356], [182, 316]], 130), t = tubo(l, function (u) { return lerp(25, 1.6, Math.pow(u, .62)); });
    P.peca('M74 196C64 262 92 334 146 340C196 340 214 280 206 214C196 176 170 154 140 150Z', { cor: '#8A6E7A', tom: .4, r: 60, s: .8, l: 2 }).linha('M96 222C96 270 116 310 146 326M126 206C124 256 136 300 156 324M160 194C166 240 170 280 172 310', 1.1, .6);
    P.peca(t.d, { cor: '#9A8290', tom: .32, r: 26, s: .85, l: 1.8 }); P.linha(poli(l.slice(20, 124).map(function (q, i) { return [q[0] + 0, q[1]]; })), .9, .45);
    P.peca('M28 178C36 144 82 112 134 104C162 104 172 124 164 146C146 166 90 184 28 190Z', { cor: '#9A8290', tom: .28, r: 34, l: 1.9 });
    P.peca('M28 188C84 182 140 168 166 148C190 164 206 190 208 216C186 200 130 200 74 206C52 206 34 200 28 188Z', { cor: '#241518', tom: .92, s: 0, l: 1.6 });
    P.peca('M30 194C70 208 150 200 210 218C204 226 190 222 176 220C130 214 70 222 40 208Z', { cor: '#AE97A2', tom: .2, r: 9, l: 1.6 });
    P.olho(58, 158, 6, '#CFE3DD'); P.brilho(l[128][0], l[128][1], 26, 'rgba(255,150,170,.9)'); pinta(P, l[128][0], l[128][1], 4);
  };
  // 14 lula-de-braços-longos (Magnapinna)
  E.f14 = function (P) {
    var i; for (i = 0; i < 9; i++) { var m = i - 4, x = 200 + m * 7, ou = 200 + m * 40, y = 196 + Math.abs(m) * -4; fio(P, [[x, 176], [lerp(x, ou, .6), 190], [ou, y + 14], [ou + m * 1.6 + Math.sin(i * 2) * 5, 270], [ou + m * 2 - Math.sin(i * 3) * 7, 340], [ou + m * 1.4, 394]], 5, 1.2, { cor: '#E5B3AB', tom: .16 }); }
    [-1, 1].forEach(function (s) { var d = 'M' + (200 + s * 14) + ' 26C' + (200 + s * 74) + ' 2 ' + (200 + s * 150) + ' 24 ' + (200 + s * 158) + ' 66C' + (200 + s * 150) + ' 104 ' + (200 + s * 80) + ' 118 ' + (200 + s * 20) + ' 108Z'; P.peca(d, { cor: '#EDC7BC', tom: .08, r: 34, l: 1.8 }).linha([0, 1, 2, 3, 4].map(function (z) { return 'M' + (200 + s * 24) + ' ' + (40 + z * 14) + 'C' + (200 + s * 70) + ' ' + (30 + z * 16) + ' ' + (200 + s * 110) + ' ' + (32 + z * 16) + ' ' + (200 + s * (146 - z * 5)) + ' ' + (44 + z * 12); }).join(''), .9, .4); });
    var c = 'M200 14C224 30 236 70 232 112C230 136 222 148 200 150C178 148 170 136 168 112C164 70 176 30 200 14Z'; P.peca(c, { cor: '#DDA197', tom: .14, r: 34, s: .85, l: 1.9 });
    P.peca('M170 148C178 140 222 140 230 148C240 166 230 190 200 194C170 190 160 166 170 148Z', { cor: '#DDA197', tom: .16, r: 22, l: 1.8 }); P.olho(176, 166, 9, '#CFE3DD').olho(224, 166, 9, '#CFE3DD');
  };
  // 15 peixe-caracol das Marianas (Pseudoliparis swirei)
  E.f15 = function (P) {
    var c = 'M34 204C32 158 74 128 128 130C190 134 252 164 306 184C340 194 366 200 392 206C366 214 338 218 306 220C250 234 190 270 130 276C74 278 36 250 34 204Z';
    P.peca('M150 134C204 118 284 146 392 202C392 208 392 210 392 212C292 262 214 282 150 272Z', { cor: '#F7E3DB', tom: .03, r: 16, s: .5, l: 1.3 }).linha([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return 'M' + (184 + i * 18) + ' ' + (158 + i * 3.6) + 'l9 ' + (-22 + i * 1.6) + 'M' + (184 + i * 18) + ' ' + (252 - i * 3) + 'l9 ' + (18 - i * 1.3); }).join(''), .9, .5);
    P.peca(c, { cor: '#F0C5BC', tom: .06, r: 70, s: .7, l: 1.9 });
    P.dentro(c, function (p) { p.claro(el(110, 164, 46, 18, -.2), 1, 10); p.sombra(el(150, 232, 44, 24, .1), .22, 14, 'rgba(208,110,96,.35)'); p.linha('M176 200C240 200 320 204 386 207', 1.1, .5); for (var i = 0; i < 16; i++) p.linha('M' + (190 + i * 12) + ' ' + (190 + i * .8) + 'l5 10l-5 10', .8, .35); });
    P.peca('M120 226C132 214 166 222 186 246C196 264 190 288 176 300C166 292 160 292 152 300C144 288 134 286 126 288C116 266 112 242 120 226Z', { cor: '#F7E3DB', tom: .06, r: 14, l: 1.6 }).linha('M130 232L142 284M142 230L160 290M154 232L176 290M164 236L184 272', 1, .6);
    P.linha('M38 222C52 234 74 236 92 228', 2.2); P.olho(82, 184, 9, '#2F3A40'); [[56, 206], [68, 216], [104, 214], [118, 206]].forEach(function (q) { P.peca(el(q[0], q[1], 2.6), { cor: '#D89A90', tom: .5, s: 0, l: 1 }); });
  };

  // ---------- paredes da fossa ----------
  // Pontos claros sobre o escuro: preto no tom = muitos pontos. Rocha dos dois lados, água aberta no meio.
  window.Pranchas.parede = function (zona) {
    var W = 1600, H = 1000, k = 1, P = new Prancha(W, H, k), T = P.tom, r = semente({ talude: 11, fontes: 23, planicie: 37, fundo: 53 }[zona]), i, j;
    // vãos: largura da água de cada lado (as pontas de cada zona combinam com a seguinte)
    var vao = { talude: [60, 90, 70, 130, 120, 170, 150], fontes: [150, 190, 170, 230, 200, 240, 210], planicie: [210, 170, 190, 160, 200, 230, 260], fundo: [260, 330, 350, 430, 500, 600, 720] }[zona];
    function parede(s, extra, forca) {
      var p = [], q = curva(vao.map(function (v, z) { return [v, z]; }), 120).map(function (v) { return v[0]; });
      for (i = 0; i <= 200; i++) { var y = i / 200 * H, b = q[Math.min(120, Math.round(i * .6))] + extra; b += (Math.sin(y * .031 + s) * 13 + Math.sin(y * .083 + s * 2) * 7 + Math.sin(y * .19) * 4) * Math.sin(i / 200 * Math.PI); p.push([s > 0 ? b : W - b, y]); }
      var d = poli(p.concat([[s > 0 ? 0 : W, H], [s > 0 ? 0 : W, 0]]), true), c = new Path2D(d), L = Math.max.apply(null, vao) + extra;
      T.fillStyle = '#fff'; T.fill(c); var g = T.createLinearGradient(s > 0 ? L : W - L, 0, s > 0 ? 0 : W, 0); g.addColorStop(0, 'rgba(0,0,0,' + forca + ')'); g.addColorStop(1, 'rgba(0,0,0,' + forca * .28 + ')'); T.fillStyle = g; T.fill(c);
      T.save(); T.clip(c);
      for (j = 0; j < 60; j++) { var x = r() * L, yy = r() * H, w = 60 + r() * 150; if (s < 0) x = W - x; T.filter = 'blur(' + (3 + r() * 4) + 'px)'; T.strokeStyle = r() < .5 ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.5)'; T.lineWidth = 3 + r() * 9; T.beginPath(); T.moveTo(x - w / 2, yy); T.quadraticCurveTo(x, yy + (r() - .3) * 44, x + w / 2, yy + 14 * s); T.stroke(); }
      T.filter = 'none'; T.restore();
      T.strokeStyle = 'rgba(0,0,0,' + (forca + .2) + ')'; T.lineWidth = 5; T.stroke(new Path2D(poli(p)));
    }
    parede(1, 110, .22); parede(-1, 110, .22); parede(1, 0, .66); parede(-1, 0, .66);
    function mancha(x, y, a, b, f, bl) { T.save(); T.filter = 'blur(' + (bl || 8) + 'px)'; T.fillStyle = 'rgba(0,0,0,' + f + ')'; T.fill(new Path2D(el(x, y, a, b))); T.restore(); }
    if (zona === 'fontes') [[250, 930, 120, 34], [330, 960, 80, 24], [1330, 640, 140, 32], [1400, 690, 90, 22]].forEach(function (q) {
      T.fillStyle = 'rgba(0,0,0,.62)'; T.fill(new Path2D(tubo(curva([[q[0], q[1]], [q[0] - 6, q[1] - q[2] * .5], [q[0] + 4, q[1] - q[2]]], 20), function (u) { return lerp(q[3], q[3] * .34, u); }).d)); for (j = 0; j < 9; j++) mancha(q[0] + 6 + Math.sin(j * 1.2) * 16 + j * 7, q[1] - q[2] - 12 - j * 30, 12 + j * 7, 14 + j * 3, .34 - j * .032, 6 + j * 3);
    });
    if (zona === 'planicie') for (i = 0; i < 26; i++) { var nx = 430 + r() * 740, ny = 60 + r() * 900; mancha(nx, ny, 9 + r() * 14, 5 + r() * 5, .2, 2); }
    if (zona === 'fundo') { var pf = []; for (i = 0; i <= 120; i++) pf.push([i / 120 * W, 880 - 26 * Math.sin(i * .11) - 90 * Math.pow(Math.abs(i / 60 - 1), 3)]); var fd = new Path2D(poli(pf.concat([[W, H], [0, H]]), true)), gg = T.createLinearGradient(0, 840, 0, H); T.fillStyle = '#fff'; T.fill(fd); gg.addColorStop(0, 'rgba(0,0,0,.6)'); gg.addColorStop(1, 'rgba(0,0,0,.2)'); T.fillStyle = gg; T.fill(fd); }
    for (i = 0; i < 420; i++) { T.fillStyle = 'rgba(0,0,0,.5)'; T.fill(new Path2D(el(r() * W, r() * H, .8 + r()))); } // neve marinha
    return P.fechar({ lavagem: 0, tinta: 'rgb(150,196,190)', min: 2.2, max: 12, ponto: .85, tent: W * H * 1.6, semente: 7 });
  };
})();
