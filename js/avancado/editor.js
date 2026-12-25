// Sepia.lab · nível avançado: o editor da "linguagem da Echo". Uma caixa de texto comum por cima do mesmo texto colorido:
// funciona com teclado, leitor de tela e teclado do celular, sem biblioteca.
import { h, ic } from '../ui.js';
import { L } from '../i18n.js';
import { CADERNETA } from './caderneta.js';
import { PALAVRAS, FUNCOES, semAcento } from './lingua.js';

const CH = new Set(PALAVRAS.flatMap(p => [p[1], p[2]]).map(x => semAcento(x).toLowerCase()));
const FN = new Set(FUNCOES.flatMap(f => [f[1], f[2]]).map(x => semAcento(x).toLowerCase()));
const PADRAO = /(#[^\n]*)|("[^"\n]*"?)|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(←|<-|<=|>=|!=|[≤≥≠=<>+\-*/^])/gu;

// Linhas coloridas: um <span class="ln"> por linha, para o passo a passo e os erros poderem marcar.
export function realcar(codigo) {
  return codigo.split('\n').map(linha => {
    const el = h('span', { class: 'ln' });
    let i = 0;
    for (const m of linha.matchAll(PADRAO)) {
      if (m.index > i) el.append(linha.slice(i, m.index));
      const palavra = m[4] && semAcento(m[4]).toLowerCase();
      const depois = linha.slice(m.index + m[0].length);
      const cls = m[1] ? 'c' : m[2] ? 't' : m[3] ? 'n' : m[5] ? 'o' : CH.has(palavra) ? 'k' : FN.has(palavra) && /^\s*\(/.test(depois) ? 'f' : /^\s*\(/.test(depois) ? 'g' : '';
      el.append(cls ? h('span', { class: `r-${cls}` }, m[0]) : m[0]);
      i = m.index + m[0].length;
    }
    el.append(linha.slice(i) || (linha ? '' : '\u200b'));
    return el;
  });
}

export function codigoParado(codigo, nome = L('Programa', 'Program')) {
  return h('pre', { class: 'crt-parado', tabindex: '0', role: 'region', 'aria-label': nome }, h('code', {}, realcar(codigo).flatMap((l, i) => (i ? ['\n', l] : [l]))));
}

let serie = 0;
// devolve { el, valor(), definir(texto), marcar(linha, tipo), foco() }
export function editor({ codigo, rotulo, aoMudar, aoRodar, teclas = true }) {
  const id = `ed-${++serie}`;
  const pinta = h('pre', { class: 'crt-pinta', 'aria-hidden': 'true' });
  const ta = h('textarea', { id, class: 'crt-texto', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': rotulo, 'aria-describedby': `${id}-dica` });
  const rolo = h('div', { class: 'crt-rolo' }, h('div', { class: 'crt-folha' }, pinta, ta));
  // sinal de que o código continua para o lado: some quando a pessoa chega ao fim da linha
  const quadro = h('div', { class: 'crt-quadro' }, rolo);
  const sinal = () => { const resta = rolo.scrollWidth - rolo.clientWidth - rolo.scrollLeft; quadro.classList.toggle('mais-dir', resta > 6); quadro.classList.toggle('mais-esq', rolo.scrollLeft > 6); };
  rolo.addEventListener('scroll', sinal, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(sinal).observe(rolo);
  let marca = null;
  const redesenha = () => {
    const linhas = realcar(ta.value);
    pinta.replaceChildren(...linhas);
    ta.style.height = `${linhas.length * 1.6 + 0.2}em`;
    if (marca && linhas[marca.linha - 1]) linhas[marca.linha - 1].classList.add(`m-${marca.tipo}`);
    sinal();
  };
  const mudou = () => { marca = null; redesenha(); aoMudar?.(ta.value); };
  // insere como se a pessoa tivesse digitado: Ctrl+Z continua funcionando
  const insere = (texto, volta = 0) => {
    ta.focus();
    if (!document.execCommand?.('insertText', false, texto)) { ta.setRangeText(texto, ta.selectionStart, ta.selectionEnd, 'end'); mudou(); }
    if (volta) ta.setSelectionRange(ta.selectionStart - volta, ta.selectionStart - volta);
  };
  const inicioDaLinha = p => ta.value.lastIndexOf('\n', p - 1) + 1;
  function recuo(sinal) {
    const a = inicioDaLinha(ta.selectionStart), b = ta.selectionEnd;
    const antes = ta.value.slice(a, b), linhas = antes.split('\n');
    if (sinal > 0 && ta.selectionStart === b) return insere('    ');
    const novo = linhas.map(l => (sinal > 0 ? `    ${l}` : l.replace(/^ {1,4}/, ''))).join('\n');
    if (novo === antes) return undefined;
    const pos = ta.selectionStart;
    ta.setSelectionRange(a, b); insere(novo);
    if (linhas.length === 1) { const p = Math.max(a, pos + novo.length - antes.length); ta.setSelectionRange(p, p); } else ta.setSelectionRange(a, a + novo.length);
    return undefined;
  }
  let livre = false; // depois de Esc, Tab volta a sair do editor
  ta.addEventListener('input', () => {
    // "<-" vira a seta
    const p = ta.selectionStart;
    if (ta.value.slice(p - 2, p) === '<-') { ta.setSelectionRange(p - 2, p); insere('←'); return; }
    mudou();
  });
  ta.addEventListener('blur', () => { livre = false; });
  ta.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') { livre = true; return; }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aoRodar?.(); return; }
    if (e.key === 'Tab' && !livre && !e.ctrlKey && !e.altKey) { e.preventDefault(); recuo(e.shiftKey ? -1 : 1); return; }
    if (e.key === 'Enter') {
      const p = ta.selectionStart, linha = ta.value.slice(inicioDaLinha(p), p);
      e.preventDefault(); insere(`\n${linha.match(/^ */)[0]}${/:\s*(#.*)?$/.test(linha) ? '    ' : ''}`); return;
    }
    if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd) {
      const p = ta.selectionStart, antes = ta.value.slice(inicioDaLinha(p), p);
      if (antes && /^ +$/.test(antes) && antes.length % 4 === 0) { e.preventDefault(); ta.setSelectionRange(p - 4, p); if (!document.execCommand?.('delete')) { ta.setRangeText('', p - 4, p, 'end'); mudou(); } }
    }
  });
  const tecla = (mostra, nome, fn) => h('button', { type: 'button', class: 'tecla', 'aria-label': nome, title: nome, onmousedown: e => e.preventDefault(), onclick: fn }, mostra);
  const barra = teclas ? h('div', { class: 'crt-teclas', role: 'group', 'aria-label': L('Símbolos', 'Symbols') },
    tecla('←', L('Seta de guardar', 'Store arrow'), () => insere('←')),
    tecla('( )', L('Parênteses', 'Parentheses'), () => insere('()', 1)),
    tecla('[ ]', L('Colchetes', 'Square brackets'), () => insere('[]', 1)),
    tecla('" "', L('Aspas', 'Quotes'), () => insere('""', 1)),
    tecla('≠', L('Diferente de', 'Not equal to'), () => insere('≠')),
    tecla('⇥', L('Aumentar o recuo', 'Indent'), () => recuo(1)),
    tecla('⇤', L('Diminuir o recuo', 'Outdent'), () => recuo(-1))) : null;
  ta.value = codigo; redesenha();
  const el = h('div', { class: 'crt' }, quadro, barra,
    h('p', { class: 'sr', id: `${id}-dica` }, L('Tab aumenta o recuo. Para sair do editor com Tab, aperte Esc antes. Ctrl e Enter rodam o programa.', 'Tab indents. To leave the editor with Tab, press Esc first. Ctrl and Enter run the program.')));
  return {
    el, valor: () => ta.value,
    definir: texto => { ta.value = texto; mudou(); },
    marcar: (linha, tipo = 'erro') => {
      marca = linha ? { linha, tipo } : null; redesenha();
      const alvo = linha && pinta.children[linha - 1];
      if (alvo) { const y = alvo.offsetTop; if (y < rolo.scrollTop || y > rolo.scrollTop + rolo.clientHeight - 40) rolo.scrollTop = y - rolo.clientHeight / 2; }
    },
    foco: () => ta.focus({ preventScroll: true }),
  };
}

// ---------- caderneta da linguagem ----------
export function abrirCaderneta(md) {
  const volta = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); volta?.focus?.(); };
  const dlg = h('dialog', { class: 'caderneta', 'aria-labelledby': 'cad-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'cad-t' }, L('Caderneta da linguagem', 'Language notebook')), h('button', { class: 'icbtn', 'aria-label': L('Fechar', 'Close'), onclick: fechar }, ic('x'))),
    h('p', {}, L('É o mesmo pseudocódigo dos 18 mundos, agora com um computador que obedece.', 'It is the same pseudocode as in the 18 worlds, now with a computer that obeys.')),
    h('div', { class: 'cad-itens' }, CADERNETA.map(([tit, cod, nota]) => h('section', {}, h('h3', {}, L(...tit)), codigoParado(L(...cod), L(`Exemplo: ${tit[0]}`, `Example: ${tit[1]}`)), h('p', {}, md(L(...nota)))))));
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) fechar(); });
  document.body.append(dlg); dlg.showModal();
}
