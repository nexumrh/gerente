/* NexumCell · Plano Fidelidade no Portal do Gerente (21/12/2026)
   Menu Financeiro > Plano Fidelidade: mostra os dois níveis (Básica e Premium), com o desconto, o prazo e as licenças
   de venda grátis, e leva ao NEXUM PAY para contratar (lá a loja assina o contrato e o desconto vale na hora).
   Os números vêm do NEXUM PAY (Portal do Dono > Plano Fidelidade). Para tirar, apague a linha do script no fim do index.html. */
(function () {
  'use strict';
  // o script principal do portal é um módulo: as referências vêm de window.__NXC (definido no fim dele)
  var X = window.__NXC || {}, PAGES = X.PAGES, TABS = X.TABS, P = X.P, NAV_GRUPOS = X.NAV_GRUPOS || [], IC = X.IC || {}, S = X.S || {}, render = X.render;
  if (!PAGES || !TABS || !P) return;
  var PAY = 'https://pay.nexumdp.com.br/';
  var API_PADRAO = 'https://nexumpay.wevellenerrera21.workers.dev';
  var PADRAO = [
    { k: 'basica', nome: 'Fidelidade Básica', meses: 12, descontoPct: 10, licencas: 2 },
    { k: 'premium', nome: 'Fidelidade Premium', meses: 24, descontoPct: 10, licencas: 10, destaque: true }
  ];
  var I = {
    selo: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.6 5 2.6-1.5-7"/>',
    pct: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    lic: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h6M7 14h4"/><circle cx="16.5" cy="13" r="1.6"/>',
    ok: '<path d="m5 12 5 5 9-10"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/>',
    cel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'
  };
  var ic = function (d, t) { return '<svg width="' + (t || 18) + '" height="' + (t || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var dinheiro = function (n) { return (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var num = function (n) { return String(n).replace('.', ','); };
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // aba nova no menu (grupo Financeiro, logo depois de Licenças)
  if (!TABS.some(function (t) { return t.id === 'fidelidade'; })) TABS.push({ id: 'fidelidade', label: 'Plano Fidelidade', roles: ['GERENTE', 'DONO'] });
  if (P.tabs.indexOf('fidelidade') < 0) { var iL = P.tabs.indexOf('licLoja'); P.tabs.splice(iL >= 0 ? iL + 1 : P.tabs.length, 0, 'fidelidade'); }
  try { var g = NAV_GRUPOS.find(function (x) { return x[0] === 'Financeiro'; }); if (g && g[1].indexOf('fidelidade') < 0) { var j = g[1].indexOf('licLoja'); g[1].splice(j >= 0 ? j + 1 : g[1].length, 0, 'fidelidade'); } } catch (er) { /* segue */ }
  try { IC.fidelidade = I.selo; } catch (er) { /* segue */ }

  var CSS = '.nxf{display:flex;flex-direction:column;gap:18px;max-width:1080px}'
    + '.nxf-hero{position:relative;overflow:hidden;border-radius:20px;padding:30px 32px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,#3B2A8C 0%,rgba(59,42,140,0) 55%),linear-gradient(135deg,#0A1733 0%,#13244D 60%,#1B2F63 100%);box-shadow:0 18px 50px rgba(10,23,51,.22)}'
    + '.nxf-hero:after{content:"";position:absolute;right:-60px;bottom:-80px;width:280px;height:280px;border-radius:50%;border:1px solid rgba(255,255,255,.08)}'
    + '.nxf-tag{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#C9B8FF;background:rgba(124,58,237,.18);border:1px solid rgba(201,184,255,.25);padding:6px 12px;border-radius:999px}'
    + '.nxf-hero h1{margin:14px 0 6px;font-size:30px;line-height:1.15;letter-spacing:-.02em;color:#fff}'
    + '.nxf-hero p{margin:0;max-width:620px;color:rgba(255,255,255,.78);font-size:15px;line-height:1.55}'
    + '.nxf-kpis{display:flex;gap:28px;flex-wrap:wrap;margin-top:22px}.nxf-kpis div{display:flex;flex-direction:column}.nxf-kpis b{font-size:22px;color:#fff}.nxf-kpis small{color:rgba(255,255,255,.62);font-size:12.5px}'
    + '.nxf-planos{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}'
    + '.nxf-p{position:relative;background:#fff;border:1px solid var(--line,#E2E1EC);border-radius:18px;padding:26px;display:flex;flex-direction:column;gap:14px;box-shadow:0 2px 10px rgba(16,24,40,.04)}'
    + '.nxf-p.dest{border:1.5px solid #7C3AED;box-shadow:0 18px 44px rgba(124,58,237,.16)}'
    + '.nxf-sel{position:absolute;top:-12px;left:22px;background:linear-gradient(90deg,#7C3AED,#5B21B6);color:#fff;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:5px 12px;border-radius:999px}'
    + '.nxf-p h3{margin:0;font-size:19px;color:var(--ink,#0A1733)}.nxf-p .sub{margin:-8px 0 0;color:var(--mut,#696784);font-size:13.5px}'
    + '.nxf-big{display:flex;align-items:baseline;gap:8px}.nxf-big b{font-size:44px;line-height:1;letter-spacing:-.03em;color:var(--ink,#0A1733)}.nxf-big span{color:var(--mut,#696784);font-size:14px}'
    + '.nxf-lic{display:flex;align-items:center;gap:12px;background:#F5F3FF;border:1px solid #E4DCFF;border-radius:14px;padding:12px 14px;color:#4C1D95}.nxf-lic b{font-size:20px}.nxf-lic small{display:block;color:#6D5BA8;font-size:12.5px}'
    + '.nxf-li{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px;flex:1}.nxf-li li{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:var(--txt,#1B1A2E)}.nxf-li li svg{flex:none;color:#0E9F6E;margin-top:1px}'
    + '.nxf-bt{display:inline-flex;justify-content:center;align-items:center;gap:8px;border-radius:12px;padding:13px 18px;font-weight:700;font-size:14.5px;text-decoration:none;border:1px solid var(--ink,#0A1733);color:var(--ink,#0A1733);background:#fff;transition:transform .15s,box-shadow .15s}'
    + '.nxf-bt:hover{transform:translateY(-1px);box-shadow:0 8px 22px rgba(10,23,51,.14)}.nxf-bt.pri{background:linear-gradient(135deg,#7C3AED,#5B21B6);border-color:transparent;color:#fff}'
    + '.nxf-sec{background:#fff;border:1px solid var(--line,#E2E1EC);border-radius:18px;padding:24px}.nxf-sec h2{margin:0 0 14px;font-size:17px;display:flex;align-items:center;gap:10px;color:var(--ink,#0A1733)}'
    + '.nxf-passos{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.nxf-passo{display:flex;gap:12px}.nxf-n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#0A1733;color:#fff;font-weight:700}.nxf-passo b{display:block;font-size:14.5px;color:var(--ink,#0A1733)}.nxf-passo span{font-size:13.5px;color:var(--mut,#696784);line-height:1.5}'
    + '.nxf-ct{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.nxf-ct div{border:1px solid var(--line2,#EEEDF4);border-radius:12px;padding:14px;background:#FAFAFD}.nxf-ct b{display:block;font-size:13.5px;color:var(--ink,#0A1733);margin-bottom:4px}.nxf-ct span{font-size:13px;color:var(--mut,#696784);line-height:1.5}'
    + '.nxf-nota{font-size:12.5px;color:var(--mut,#696784);margin:0}'
    + '@media(max-width:640px){.nxf-hero{padding:24px 20px}.nxf-hero h1{font-size:24px}.nxf-big b{font-size:38px}}';

  async function precos() {
    var base = API_PADRAO;
    try { var j = await (await fetch(PAY + 'api.json', { cache: 'no-store' })).json(); if (j && /^https:\/\//.test(j.api)) base = j.api.replace(/\/+$/, ''); } catch (er) { /* usa o padrão */ }
    var r = await fetch(base + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'NEXUMCELL' }) });
    var d = await r.json(); if (!r.ok) throw new Error(d.erro || 'sem resposta');
    return d;
  }

  function cartao(n, valorLic) {
    var link = PAY + '?fidelidade=1&sistema=nexumcell&plano=' + encodeURIComponent(n.k);
    var vl = n.licencas && valorLic ? ' <small>o mesmo que ' + dinheiro(n.licencas * valorLic) + ' em licenças compradas</small>' : '';
    return '<div class="nxf-p' + (n.destaque ? ' dest' : '') + '">' + (n.destaque ? '<span class="nxf-sel">Mais vantagens</span>' : '')
      + '<h3>' + e(n.nome) + '</h3><p class="sub">' + (n.destaque ? 'Para a loja que quer o máximo de benefício' : 'Para começar a economizar já') + '</p>'
      + '<div class="nxf-big"><b>' + num(n.descontoPct) + '%</b><span>de desconto na mensalidade, por ' + n.meses + ' meses</span></div>'
      + (n.licencas ? '<div class="nxf-lic">' + ic(I.lic, 22) + '<div><b>' + n.licencas + ' licenças de venda grátis</b>' + vl + '</div></div>' : '')
      + '<ul class="nxf-li"><li>' + ic(I.ok, 16) + '<span>Mensalidade com desconto já na próxima fatura do NEXUM PAY</span></li>'
      + '<li>' + ic(I.ok, 16) + '<span>Prazo de ' + n.meses + ' meses; depois o preço volta ao normal sozinho</span></li>'
      + (n.licencas ? '<li>' + ic(I.ok, 16) + '<span>As licenças entram na loja em até 2 dias úteis e não vencem</span></li>' : '')
      + '<li>' + ic(I.ok, 16) + '<span>Contrato assinado no app, com cópia em PDF no e-mail</span></li></ul>'
      + '<a class="nxf-bt' + (n.destaque ? ' pri' : '') + '" href="' + e(link) + '" target="_blank" rel="noopener">Contratar a ' + e(n.nome.replace(/^Fidelidade /, '')) + ' ' + ic(I.seta, 16) + '</a></div>';
  }

  PAGES.fidelidade = async function () {
    var v = document.getElementById('view'); if (!v) return;
    if (!document.getElementById('nxfCss')) { var st = document.createElement('style'); st.id = 'nxfCss'; st.textContent = CSS; document.head.appendChild(st); }
    v.innerHTML = '<div class="empty">Carregando o Plano Fidelidade…</div>';
    var d = null, aviso = '';
    try { d = await precos(); } catch (er) { aviso = 'Não consegui buscar os valores atualizados agora. Os números abaixo são os do plano padrão; no NEXUM PAY aparecem os valores certos antes de você assinar.'; }
    if (d && d.disponivel === false) {
      v.innerHTML = '<div class="nxf"><div class="nxf-sec"><h2>' + ic(I.selo, 20) + 'Plano Fidelidade</h2><p class="muted" style="margin:0">O Plano Fidelidade da NexumCell está pausado no momento. Fale com a NexumCell pelo chat para saber quando volta.</p></div></div>';
      return;
    }
    var niveis = (d && Array.isArray(d.niveis) && d.niveis.length ? d.niveis : PADRAO);
    var valorLic = 0; try { valorLic = Number(S.cfg && S.cfg.saasLicencaValor) || 54.99; } catch (er) { valorLic = 54.99; }
    var maxLic = Math.max.apply(null, niveis.map(function (n) { return n.licencas || 0; })), maxPct = Math.max.apply(null, niveis.map(function (n) { return n.descontoPct || 0; }));
    v.innerHTML = '<div class="nxf">'
      + '<section class="nxf-hero"><span class="nxf-tag">' + ic(I.selo, 14) + 'Exclusivo para lojas parceiras</span>'
      + '<h1>Plano Fidelidade NexumCell</h1><p>Fique com a NexumCell por mais tempo e pague menos todo mês. Além do desconto na mensalidade, a sua loja ganha licenças de venda grátis para vender mais sem gastar com licença.</p>'
      + '<div class="nxf-kpis"><div><b>até ' + num(maxPct) + '%</b><small>de desconto na mensalidade</small></div><div><b>até ' + maxLic + '</b><small>licenças de venda grátis</small></div><div><b>na hora</b><small>o desconto vale ao assinar</small></div></div></section>'
      + (aviso ? '<div class="msg">' + e(aviso) + '</div>' : '')
      + '<div class="nxf-planos">' + niveis.map(function (n) { return cartao(n, valorLic); }).join('') + '</div>'
      + '<section class="nxf-sec"><h2>' + ic(I.cel, 20) + 'Como contratar</h2><div class="nxf-passos">'
      + '<div class="nxf-passo"><span class="nxf-n">1</span><div><b>Escolha o nível</b><span>Toque em Contratar no plano que faz mais sentido para a sua loja.</span></div></div>'
      + '<div class="nxf-passo"><span class="nxf-n">2</span><div><b>Entre no NEXUM PAY</b><span>Use o CNPJ da empresa e a senha do app em que você paga a mensalidade.</span></div></div>'
      + '<div class="nxf-passo"><span class="nxf-n">3</span><div><b>Leia e assine o contrato</b><span>O desconto vale na hora e as licenças entram na loja em até 2 dias úteis.</span></div></div></div></section>'
      + '<section class="nxf-sec"><h2>' + ic(I.doc, 20) + 'O que diz o contrato</h2><div class="nxf-ct">'
      + '<div><b>Prazo de permanência</b><span>A loja fica com a NexumCell pelo prazo do nível escolhido. Ao fim, o desconto termina e a mensalidade volta ao preço do plano.</span></div>'
      + '<div><b>Se sair antes</b><span>A multa são as mensalidades que faltam até o fim do prazo, já com o desconto. O valor exato aparece no contrato antes de assinar.</span></div>'
      + '<div><b>Licenças em bônus</b><span>Funcionam como as compradas e não vencem, mas não têm valor em dinheiro e não são devolvidas no cancelamento.</span></div>'
      + '<div><b>Assinatura eletrônica</b><span>Feita no NEXUM PAY por quem representa a empresa, com data, hora e cópia em PDF no e-mail da loja.</span></div></div>'
      + '<p class="nxf-nota" style="margin-top:14px">' + ic(I.escudo, 14) + ' Quem assina é o responsável pela empresa no NEXUM PAY. Se a sua empresa já estiver no Plano Fidelidade, o app mostra o contrato ativo.</p></section>'
      + '</div>';
  };
  // reabre na aba certa se a pessoa estava nela
  try { if (S && S.me && S.tab === 'fidelidade') render(); } catch (er) { /* segue */ }
})();
