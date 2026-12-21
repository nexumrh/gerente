/* NexumCell · Cancelar contrato (20/12/2026)
   No Portal do Gerente, em Licenças: o cancelamento do contrato da loja é feito no NEXUM PAY, que mostra a multa
   (quando o contrato tem prazo mínimo), manda o termo e o boleto por e-mail e encerra os acessos.
   Para tirar, apague a linha do script dele no fim do index.html. */
(function () {
  'use strict';
  var X = window.__NXC || {}, PAGES = X.PAGES; // o script principal é um módulo: as referências vêm de window.__NXC
  if (!PAGES || typeof PAGES.licLoja !== 'function') return;
  var ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>';
  var original = PAGES.licLoja;
  PAGES.licLoja = async function () {
    var r = await original.apply(this, arguments);
    try {
      var v = document.getElementById('view');
      if (v && !document.getElementById('nxCancelar')) {
        var d = document.createElement('div'); d.className = 'card mt'; d.id = 'nxCancelar'; d.style.borderColor = '#FECACA';
        d.innerHTML = '<h2 style="display:flex;align-items:center;gap:8px;color:#B91C1C">' + ICO + 'Cancelar contrato</h2>'
          + '<p class="muted" style="margin-top:-6px">O cancelamento do contrato da loja é feito no NEXUM PAY: lá aparece se há multa das mensalidades que faltam da fidelidade e você confirma. O termo de rescisão e o boleto, quando houver, chegam no e-mail da loja.</p>'
          + '<a class="btn" style="color:#B91C1C;border-color:#FECACA" href="https://pay.nexumdp.com.br/#cancelar" target="_blank" rel="noopener">Cancelar contrato no NEXUM PAY</a>';
        v.appendChild(d);
      }
    } catch (e) { /* segue */ }
    return r;
  };
})();
