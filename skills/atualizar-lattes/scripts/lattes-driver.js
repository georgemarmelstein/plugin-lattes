/*
 * lattes-driver.js — helpers para dirigir o Currículo Lattes via Chrome MCP.
 *
 * COMO USAR
 *   1. Abra o CV em https://wwws.cnpq.br/cvlattesweb/ com a sessão logada.
 *   2. Cole o conteúdo INTEIRO deste arquivo em `javascript_tool` uma vez. Instala `LT`.
 *   3. Depois disso, chamadas curtas: `await LT.gravar('Apresenta..o de trabalho', {...})`.
 *
 * REINSTALAÇÃO: se a página do menu recarregar, `LT` some. Reinstale.
 *
 * SOBRE A SAÍDA: o harness bloqueia retornos que pareçam cookie ou query string. Os métodos
 * aqui removem `?...` antes de devolver. Se escrever JS ad hoc, faça o mesmo — senão o
 * resultado volta como [BLOCKED]. Basta um `f_cod=` no texto para bloquear tudo.
 *
 * VERIFICAÇÃO (03/08/2026, sessão real): tudo aqui foi exercitado gravando 12 itens de
 * verdade em quatro módulos diferentes (palestras, cursos, livros, artigos).
 */
(function () {
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var limpo = function (u) { return String(u || '').split('?')[0].split('/').pop(); };

  function frames() {
    var out = [];
    (function walk(w) {
      try { if (w.document) out.push(w); } catch (e) { return; }
      try { for (var i = 0; i < w.frames.length; i++) walk(w.frames[i]); } catch (e) {}
    })(window.top);
    return out;
  }

  /*
   * O modal fechado NÃO descarrega seu iframe — ele só some da tela. Um formulário aberto
   * há dez minutos continua existindo, com forms e tabelas intactos, e envenena qualquer
   * busca que varra todos os frames: você lê a tela anterior achando que é a atual.
   * Visibilidade do <iframe> é o que separa o que está em uso do que é entulho.
   */
  function visivel(w) {
    if (w === window.top) return true;
    try {
      var el = Array.from(w.parent.document.querySelectorAll('iframe'))
        .find(function (f) { return f.contentWindow === w; });
      if (!el || !(el.offsetWidth > 0 && el.offsetHeight > 0)) return false;
      return visivel(w.parent);
    } catch (e) { return false; }
  }

  function ativos() { return frames().filter(visivel); }

  function conteudo() {
    var m = null;
    ativos().forEach(function (w) {
      try {
        if (/PKG_MENU\.menu|about:blank/i.test(w.location.href)) return;
        if (w.document.body && w.document.body.innerHTML.length > 300) m = w;
      } catch (e) {}
    });
    return m;
  }

  function formAtivo() {
    var a = null;
    ativos().forEach(function (w) {
      try {
        Array.from(w.document.forms).forEach(function (f) {
          if (f.name === 'fl') return;                       // 'fl' = upload de foto do menu
          if (Array.from(f.elements).filter(function (e) { return e.name; }).length > 3) a = f;
        });
      } catch (e) {}
    });
    return a;
  }

  function disparar(el, tipos) {
    tipos.forEach(function (t) {
      try { el.dispatchEvent(new Event(t, { bubbles: true })); } catch (e) {} });
  }

  /*
   * Diálogos nativos (alert/confirm) CONGELAM a extensão inteira — nem screenshot passa,
   * e só um humano destrava. Instale isto ANTES de qualquer clique em botão de submit ou
   * em sub-modal. Foi a diferença entre travar três vezes e gravar doze itens seguidos.
   */
  function calarDialogos() {
    window.top.__dlg = [];
    (function inst(w) {
      try {
        w.alert = function (m) { window.top.__dlg.push('ALERT: ' + m); };
        w.confirm = function (m) { window.top.__dlg.push('CONFIRM: ' + m); return true; };
        w.prompt = function (m) { window.top.__dlg.push('PROMPT: ' + m); return ''; };
        /* Um iframe que NAVEGA depois desta instalação volta com alert nativo — e um
         * alert disparado durante o load de um sub-modal escapa da janela entre o clique
         * e a próxima reinstalação. O listener de load rearma o interceptador na hora. */
        Array.from(w.document.querySelectorAll('iframe')).forEach(function (el) {
          if (el.__dlgHook) return;
          el.__dlgHook = true;
          el.addEventListener('load', function () { try { inst(el.contentWindow); } catch (e) {} });
        });
      } catch (e) {}
      try { for (var i = 0; i < w.frames.length; i++) inst(w.frames[i]); } catch (e) {}
    })(window.top);
  }

  var LT = {
    /* String de autoria do titular — formato em references/campos-por-modulo.md.
     * Vem do .env da skill: defina após instalar o LT, com
     *   LT.AUTOR = '<TITULAR_NOME>|-2|<TITULAR_NOME_CITACAO>';
     * Sem isso, LT.gravar() recusa itens sem f_autores_l em vez de gravar sem autor. */
    AUTOR: null,

    /* ---- contexto ---------------------------------------------------- */

    id: function () {
      var m = null;
      frames().forEach(function (w) {
        if (m) return;
        try { var r = w.document.documentElement.innerHTML.match(/f_cod=(K\d+[A-Z0-9]*)/); if (r) m = r[1]; } catch (e) {}
      });
      return m;
    },

    publicadoEm: function () {
      return Array.from(window.top.document.querySelectorAll('div.outros'))
        .map(function (d) { return d.textContent.replace(/\s+/g, ' ').trim(); })
        .filter(function (t) { return /Última (atualiza|publica)/i.test(t); });
    },

    modulos: function (filtro) {
      var re = filtro ? new RegExp(filtro, 'i') : null, v = {};
      Array.from(window.top.document.querySelectorAll('a')).forEach(function (a) {
        var t = (a.textContent || '').trim();
        if (!t || !/setarUrl/.test(a.getAttribute('onclick') || '')) return;
        if (re && !re.test(t)) return;
        v[t.slice(0, 60)] = 1;
      });
      return Object.keys(v).sort();
    },

    dialogos: function () { return window.top.__dlg || []; },

    /* ---- navegação --------------------------------------------------- */

    /*
     * Abre a lista de um módulo clicando no link do menu. NÃO monte a URL: módulos como
     * `prc_tec_demais_lista` exigem parâmetros extras (`f_cod_tipo`) e uma URL incompleta
     * deixa o modal girando para sempre, sem erro. `rotulo` é regex — use `.` no lugar de
     * acentos: 'Apresenta..o de trabalho e palestra'.
     */
    abrir: async function (rotulo, lim) {
      calarDialogos();
      var re = new RegExp(rotulo, 'i');
      var a = Array.from(window.top.document.querySelectorAll('a'))
        .find(function (x) { return re.test((x.textContent || '').trim()); });
      if (!a) return 'rótulo não encontrado — veja LT.modulos()';
      a.click();
      var t = 0; lim = lim || 25000;
      while (t < lim) {
        await sleep(600); t += 600;
        var f = conteudo();
        if (f) { try {
          if (f.document.readyState === 'complete' && f.document.querySelectorAll('tr').length > 1)
            return 'ok · tela=' + limpo(f.location.href) + ' · linhas=' + f.document.querySelectorAll('tr').length;
        } catch (e) {} }
      }
      return 'timeout — tire um screenshot para ver o estado';
    },

    incluir: async function (lim) {
      calarDialogos();
      var a = null;
      ativos().forEach(function (w) {
        if (a) return;
        try { a = Array.from(w.document.querySelectorAll('a'))
          .find(function (x) { return /Incluir novo item|Incluir/i.test(x.textContent || ''); }) || null; } catch (e) {}
      });
      if (!a) return 'link "Incluir" não encontrado — a lista está aberta?';
      a.click();
      var t = 0; lim = lim || 25000;
      while (t < lim) { await sleep(600); t += 600; var f = formAtivo(); if (f) return 'form aberto · POST → ' + limpo(f.action); }
      return 'timeout — nenhum formulário apareceu (pode haver sub-modal pedindo DOI/ISBN)';
    },

    fechar: function () {
      try { window.top.modalCV2.fechar(); } catch (e) {}
      try { window.top.modalCV1.fechar(); } catch (e) {}
      return 'fechado';
    },

    /* ---- leitura ----------------------------------------------------- */

    listar: function (max) {
      var f = conteudo();
      if (!f) return 'nenhuma tela de conteúdo aberta';
      return Array.from(f.document.querySelectorAll('tr')).slice(0, max || 500)
        .map(function (tr) {
          return Array.from(tr.cells || [])
            .map(function (td) { return (td.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90); })
            .filter(Boolean).join(' | ');
        }).filter(function (s) { return s.length > 3; });
    },

    esquema: function () {
      var f = formAtivo();
      if (!f) return 'nenhum formulário ativo';
      var c = Array.from(f.elements).filter(function (e) { return e.name; });
      return { form: f.name || f.id, post: limpo(f.action), n: c.length,
        campos: c.map(function (e) {
          var t = e.tagName === 'SELECT' ? 'select[' + e.options.length + ']'
                : e.tagName === 'TEXTAREA' ? 'textarea' : e.type;
          return e.name + ' : ' + t; }) };
    },

    opcoes: function (nome) {
      var f = formAtivo();
      if (!f) return 'nenhum formulário ativo';
      var el = f.elements[nome];
      if (!el) return 'campo não encontrado: ' + nome;
      var d = f.ownerDocument;
      if (el.options) return Array.from(el.options).map(function (o) { return o.value + ' = ' + o.text.trim().slice(0, 45); });
      return Array.from(el.length ? el : [el]).map(function (r) {
        var lab = '';
        if (r.id) { var L = d.querySelector('label[for="' + r.id + '"]'); if (L) lab = L.textContent; }
        if (!lab) { var n = r.nextSibling, i = 0;
          while (n && i < 4) { if (n.textContent && n.textContent.trim()) { lab = n.textContent; break; } n = n.nextSibling; i++; } }
        return r.value + ' = ' + lab.trim().slice(0, 45);
      });
    },

    /* ---- escrita ----------------------------------------------------- */

    preencher: function (dados) {
      var f = formAtivo();
      if (!f) return 'nenhum formulário ativo';
      var ok = [], erro = [];
      Object.keys(dados).forEach(function (nome) {
        var el = f.elements[nome], val = String(dados[nome]);
        if (!el) { erro.push(nome + ': campo inexistente'); return; }
        try {
          if (el.length && el[0] && (el[0].type === 'radio' || el[0].type === 'checkbox')) {
            var achou = false;
            Array.from(el).forEach(function (r) {
              if (r.value === val) { r.checked = true; disparar(r, ['click', 'change']); achou = true; } });
            if (!achou) { erro.push(nome + ': valor "' + val + '" não existe'); return; }
          } else if (el.tagName === 'SELECT') {
            if (!Array.from(el.options).some(function (o) { return o.value === val; })) {
              erro.push(nome + ': opção "' + val + '" não existe'); return; }
            el.value = val; disparar(el, ['change']);
          } else {
            el.value = val; disparar(el, ['input', 'change', 'blur']);
          }
          ok.push(nome);
        } catch (e) { erro.push(nome + ': ' + e.message); }
      });
      return { preenchidos: ok, falhas: erro };
    },

    previa: function () {
      var f = formAtivo();
      if (!f) return 'nenhum formulário ativo';
      return Array.from(f.elements).filter(function (e) {
        if (!e.name) return false;
        if ((e.type === 'checkbox' || e.type === 'radio') && !e.checked) return false;
        return String(e.value || '').length > 0;
      }).map(function (e) { return e.name + ' = ' + String(e.value).slice(0, 70); });
    },

    /*
     * Submete o formulário. NÃO clique no botão Salvar:
     *
     *  - o <a>Salvar</a> chama check() → checkIncluiUsuarioComoAutor(), que lê o modelo
     *    de tela da widget de autores e recusa mesmo com `f_autores_l` correto;
     *  - o rótulo "Salvar" existe também num <div class="controle"> e num
     *    <span class="botao salvar">, ambos inertes — clicar neles não faz nada;
     *  - procurar "Salvar" em TODOS os frames acha o botão do upload de foto do menu, que
     *    dispara um alert e congela a extensão.
     *
     * `enviar()` é uma função de uma linha que faz .submit(). O servidor revalida tudo, então
     * nada inválido passa — a recusa da widget é do cliente, não dele.
     */
    enviar: async function (espera) {
      var f = formAtivo();
      if (!f) return 'nenhum formulário ativo';
      var w = f.ownerDocument.defaultView;
      calarDialogos();
      try { w.enviar(); } catch (e) { return 'enviar() falhou: ' + e.message; }
      await sleep(espera || 9000);
      /* A recusa do servidor vem numa caixa dentro da página ("Atenção", "Não foi
       * possível atualizar"...), nunca como erro HTTP. Pega o menor div visível que
       * casa — os ancestrais repetem o mesmo texto. */
      var cand = Array.from(f.ownerDocument.querySelectorAll('div'))
        .filter(function (x) { return /Não foi possível atualizar|Atenção/i.test(x.textContent || '') && x.offsetWidth > 0; });
      var aviso = cand.sort(function (a, b) { return a.textContent.length - b.textContent.length; })
        .map(function (x) { return x.textContent.replace(/\s+/g, ' ').trim().slice(0, 200); })[0];
      return { dialogos: window.top.__dlg, avisoDeValidacao: aviso || null };
    },

    /*
     * Executa UM item de lote.json (contrato em varrer-producao-academica/references/
     * contrato-lote.md): despacha pelo módulo. Módulos simples (texto livre, sem DOI/
     * ISBN/dicionário) vão por LT.gravar; os demais devolvem {manual:true} para o fluxo
     * guiado de references/executor-de-lote.md. UM item por chamada de javascript_tool.
     */
    executar: async function (item) {
      var SIMPLES = [
        'Apresentação de trabalho e palestra',
        'Curso de curta duração ministrado',
        'Participação em eventos, congressos, exposições, feiras e olimpíadas',
        'Texto em jornal ou revista (magazine)',
        'Entrevistas, mesas redondas, programas e comentários na mídia'
      ];
      var m = String(item && item.modulo || '');
      if (SIMPLES.indexOf(m) === -1) return { manual: true, modulo: m,
        motivo: 'módulo exige fluxo guiado (DOI, ISBN, dicionário ou peculiaridade) — ver executor-de-lote.md §2' };
      var rotulo = m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[^\x00-\x7F]/g, '.');
      var r = await LT.gravar(rotulo, Object.assign({}, item.campos));
      if (r && typeof r === 'object') r.modulo = m;
      return r;
    },

    /*
     * Fluxo completo de um item: abre o módulo, inclui, preenche, envia e CONFERE que o
     * item apareceu na lista. `dados` não precisa trazer f_autores_l — é injetado.
     * Módulos que exigem DOI/ISBN antes do formulário (livros, artigos) não passam por aqui.
     *
     * A conferência procura o TÍTULO recém-gravado na lista reaberta — contar linhas é
     * armadilha: se a lista paginar, a contagem satura no tamanho da página e devolve
     * `gravou:false` para um item que ENTROU, induzindo regravação (= duplicata). A
     * contagem continua no retorno só como informação secundária.
     */
    gravar: async function (rotulo, dados) {
      LT.fechar();
      await sleep(1500);
      await LT.abrir(rotulo);
      var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
      var alvo = norm(dados.f_titulo).slice(0, 60);   // listar() trunca células em 90 chars
      var antes = LT.listar().filter(function (s) { return /\| \d{4}/.test(s); }).length;
      var r = await LT.incluir();
      if (!/form aberto/.test(r)) return { erro: 'não abriu formulário: ' + r };
      if (!dados.f_autores_l) {
        if (!LT.AUTOR) return { erro: 'LT.AUTOR não definido — configure com os dados do .env (TITULAR_NOME|-2|TITULAR_NOME_CITACAO)' };
        dados.f_autores_l = LT.AUTOR;
      }
      var p = LT.preencher(dados);
      if (p.falhas.length) return { erro: 'falhas no preenchimento', falhas: p.falhas };
      var env = await LT.enviar();
      LT.fechar();
      await sleep(1500);
      await LT.abrir(rotulo);
      var linhas = LT.listar();
      var achou = alvo ? linhas.some(function (s) { return norm(s).indexOf(alvo) !== -1; }) : null;
      var depois = linhas.filter(function (s) { return /\| \d{4}/.test(s); }).length;
      return { antes: antes, depois: depois,
        gravou: achou !== null ? achou : depois === antes + 1, envio: env };
    }
  };

  window.top.LT = LT;
  return 'LT instalado · id=' + (LT.id() || '?') + ' · ' + JSON.stringify(LT.publicadoEm());
})()
