/* ============================================================
   方法库 · Skill 目录 — 共享脚本
   用法：每个页面底部引入 assets/data.js 与 assets/app.js
   页面 body 上标记 data-page="home|library|detail|contact|about|404"
   ============================================================ */
(() => {
  'use strict';

  /* ============================================================
     1) 可改配置
     ============================================================ */
  const CONTACT_EMAIL = 'hello@example.com'; // TODO 上线前换成真实邮箱
  const INQUIRY_KEY = 'skill-site-inquiries';
  const THEME_KEY = 'skill-site-theme';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const SKILLS = Array.isArray(window.SKILLS) ? window.SKILLS : [];
  const SKILL_CATS = Array.isArray(window.SKILL_CATS) ? window.SKILL_CATS : [];
  const CASES = Array.isArray(window.CASES) ? window.CASES : [];
  const CASE_CATS = Array.isArray(window.CASE_CATS) ? window.CASE_CATS : [];
  const findSkill = (id) => SKILLS.find((s) => s.id === id);
  const findCase = (id) => CASES.find((s) => s.id === id);
  const stateText = (s) => (s.status === 'live' ? '已上线' : '筹备中');

  function copyText(text) {
    return new Promise((resolve) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => resolve(true)).catch(() => resolve(fallbackCopy(text)));
      } else resolve(fallbackCopy(text));
    });
    function fallbackCopy(t) {
      try {
        const ta = document.createElement('textarea');
        ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
  }

  /* ============================================================
     2) 顶栏 / 页脚 / 主题
     ============================================================ */
  function mountChrome() {
    const page = document.body.dataset.page || '';
    const hdr = $('[data-header]');
    if (hdr) {
      hdr.innerHTML = `
        <header class="top">
          <div class="wrap">
            <a class="brand" href="index.html">方法库<span>Skill 目录</span></a>
            <nav class="nav" aria-label="主导航">
              <a href="library.html"${page === 'library' ? ' aria-current="page"' : ''}>Skill 库</a>
              <a href="cases.html"${page === 'cases' || page === 'casedetail' ? ' aria-current="page"' : ''}>案例</a>
              <a href="index.html#flow">怎么合作</a>
              <a href="help.html"${page === 'help' ? ' aria-current="page"' : ''}>使用帮助</a>
              <a href="about.html"${page === 'about' ? ' aria-current="page"' : ''}>关于</a>
            </nav>
            <div class="top-act">
              <button class="btn-ghost" id="theme" type="button" aria-label="切换深色模式">深色</button>
              <a class="cta" href="contact.html"${page === 'contact' ? ' aria-current="page"' : ''}>预约咨询</a>
            </div>
          </div>
        </header>`;
    }
    const ftr = $('[data-footer]');
    if (ftr) {
      ftr.innerHTML = `
        <footer class="foot">
          <div class="wrap">
            <span>© 2026 方法库 · Skill 目录</span>
            <span><a href="library.html">Skill 库</a> · <a href="cases.html">案例</a> · <a href="help.html">使用帮助</a> · <a href="about.html">关于</a> · <a href="contact.html">预约咨询</a></span>
            <span>Static · v0.2</span>
          </div>
        </footer>`;
    }

    const root = document.documentElement;
    const btn = $('#theme');
    if (btn) {
      const sync = () => { btn.textContent = root.classList.contains('dark') ? '浅色' : '深色'; };
      btn.addEventListener('click', () => {
        root.classList.toggle('dark');
        try { localStorage.setItem(THEME_KEY, root.classList.contains('dark') ? 'dark' : 'light'); } catch (e) {}
        sync();
      });
      sync();
    }
  }

  /* ============================================================
     3) 列表行模板
     ============================================================ */
  const rowHTML = (s) => `
    <a class="srow${s.status === 'soon' ? ' soon' : ''}" href="skill.html?id=${encodeURIComponent(s.id)}">
      <span class="sno">${esc(s.no)}</span>
      <div class="smain">
        <h3>${esc(s.title)}<em>${esc(s.sub)}</em></h3>
        <p>${esc(s.summary)}</p>
        ${s.tags && s.tags.length ? `<div class="tags">${s.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      </div>
      <span class="sstate">${stateText(s)}</span>
      <span class="sarrow" aria-hidden="true">→</span>
    </a>`;

  /* ============================================================
     4) 首页：已上线预览 + 计数
     ============================================================ */
  function initHome() {
    const live = SKILLS.filter((s) => s.status === 'live');
    const soon = SKILLS.filter((s) => s.status === 'soon');
    const box = $('[data-home-live]');
    if (box) box.innerHTML = live.length ? live.map(rowHTML).join('') : '';
    $$('[data-count-all]').forEach((el) => { el.textContent = String(SKILLS.length); });
    $$('[data-count-live]').forEach((el) => { el.textContent = String(live.length); });
    $$('[data-count-soon]').forEach((el) => { el.textContent = String(soon.length); });
  }

  /* 案例列表行模板 */
  const caseRowHTML = (c) => `
    <a class="crow${c.status === 'soon' ? ' soon' : ''}" href="case.html?id=${encodeURIComponent(c.id)}">
      <span class="sno">${esc(c.no)}</span>
      <div class="smain">
        <h3>${esc(c.title)}<em>${esc(c.cat)}</em></h3>
        <p>${esc(c.sub)}</p>
        <div class="cmeta">
          ${c.client ? `<span>${esc(c.client)}</span>` : ''}
          ${c.year ? `<span>${esc(c.year)}</span>` : ''}
          ${c.skill && findSkill(c.skill) ? `<span>关联 Skill：${esc(findSkill(c.skill).title)}</span>` : ''}
        </div>
      </div>
      <span class="sstate">${stateText(c)}</span>
      <span class="sarrow" aria-hidden="true">→</span>
    </a>`;

  /* ============================================================
     5) 案例库：按分类筛选
     ============================================================ */
  function initCases() {
    const list = $('#caseList');
    const countEl = $('#caseCount');
    const emptyEl = $('#caseEmpty');
    const catBox = $('#caseCats');
    if (!list || !catBox) return;

    const params = new URLSearchParams(location.search);
    const state = { cat: params.get('cat') || 'all' };

    const cats = CASE_CATS.filter((c) => CASES.some((s) => s.cat === c));
    CASES.forEach((s) => { if (s.cat && !cats.includes(s.cat)) cats.push(s.cat); });
    if (state.cat !== 'all' && !cats.includes(state.cat)) state.cat = 'all';

    catBox.innerHTML = [`<button class="fbtn" type="button" data-cat="all" aria-pressed="${state.cat === 'all'}">全部</button>`]
      .concat(cats.map((c) => `<button class="fbtn" type="button" data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}</button>`))
      .join('');

    function render() {
      const rows = CASES.filter((c) => state.cat === 'all' || c.cat === state.cat);
      list.innerHTML = rows.map(caseRowHTML).join('');
      countEl.textContent = `共 ${rows.length} 条 / 全部 ${CASES.length} 条`;
      emptyEl.hidden = rows.length > 0;
      list.hidden = rows.length === 0;
      $$('[data-cat]', catBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
      const usp = new URLSearchParams();
      if (state.cat !== 'all') usp.set('cat', state.cat);
      try { history.replaceState(null, '', location.pathname + (usp.toString() ? '?' + usp.toString() : '')); } catch (e) {}
    }
    catBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      state.cat = b.dataset.cat;
      render();
    });
    render();
  }

  /* ============================================================
     6) 案例详情页：case.html?id=<id>
     ============================================================ */
  function initCaseDetail() {
    const rootEl = $('#caseRoot');
    if (!rootEl) return;
    const id = new URLSearchParams(location.search).get('id') || '';
    const c = id ? findCase(id) : null;

    if (!c) {
      document.title = '没有这个案例 · 方法库';
      rootEl.innerHTML = `
        <div class="unfound">
          <p class="code">404</p>
          <h1>没有这个案例</h1>
          <p>链接可能写错了，或者这条还没上架。回到案例库看看现在有什么。</p>
          <div class="acts">
            <a class="cta lg" href="cases.html">去案例库</a>
            <a class="link" href="index.html">回首页</a>
          </div>
        </div>`;
      return;
    }

    document.title = `${c.title} · 案例 · 方法库`;
    const idx = CASES.findIndex((x) => x.id === c.id);
    const prev = CASES[idx - 1];
    const next = CASES[idx + 1];
    const linkSkill = c.skill ? findSkill(c.skill) : null;
    const others = CASES.filter((x) => x.id !== c.id).slice(0, 3);

    rootEl.innerHTML = `
      <div class="detail">
        <article>
          <p class="crumb"><a href="index.html">首页</a><i>/</i><a href="cases.html">案例库</a><i>/</i>${esc(c.cat)}<i>/</i>${esc(c.title)}</p>
          <p class="d-kicker">CASE ${esc(c.no)} · ${esc(c.cat)}</p>
          <h1>${esc(c.title)}</h1>
          <p class="d-sub">${esc(c.sub)}</p>
          <div class="cmeta" style="margin-top:14px">
            ${c.client ? `<span>${esc(c.client)}</span>` : ''}
            ${c.year ? `<span>${esc(c.year)}</span>` : ''}
          </div>

          <section class="d-sec">
            <h2><b>01</b> 背景问题</h2>
            <p>${esc(c.problem)}</p>
          </section>
          <section class="d-sec">
            <h2><b>02</b> 做法</h2>
            <ul>${(c.work || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </section>
          <section class="d-sec">
            <h2><b>03</b> 结果</h2>
            <p>${esc(c.result)}</p>
            <div class="cmetrics">
              ${(c.metrics || []).map((m) => `<div><span>${esc(m.k)}</span><b>${esc(m.v)}</b></div>`).join('')}
            </div>
          </section>
          ${linkSkill ? `
          <section class="d-sec">
            <h2><b>04</b> 对应 Skill</h2>
            <div class="d-chips"><a class="d-skill-link" href="skill.html?id=${encodeURIComponent(linkSkill.id)}">${esc(linkSkill.title)}（${esc(linkSkill.id)}）→</a></div>
          </section>` : ''}

          <nav class="pagenav" aria-label="上下一条案例">
            ${prev ? `<a href="case.html?id=${encodeURIComponent(prev.id)}">← 上一条<b>${esc(prev.title)}</b></a>` : '<span></span>'}
            ${next ? `<a href="case.html?id=${encodeURIComponent(next.id)}" style="text-align:right">下一条 →<b>${esc(next.title)}</b></a>` : '<span></span>'}
          </nav>
        </article>
        <aside class="aside" aria-label="联系与相关案例">
          <div class="aside-card">
            <h3>有类似场景？</h3>
            <p>把产品、卡住的争议和期望交付物说清楚，工作日内 24 小时回复。</p>
            <a class="cta" href="contact.html">带着场景预约 →</a>
          </div>
          <div class="aside-meta">
            <div><span>状态</span><b>已上线</b></div>
            <div><span>分类</span><b>${esc(c.cat)}</b></div>
            <div><span>编号</span><b>CASE ${esc(c.no)}</b></div>
          </div>
          ${others.length ? `
          <div class="related">
            <h4>其他案例</h4>
            ${others.map((o) => `<a href="case.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}<small>${esc(o.cat)} · ${esc(o.year)}</small></a>`).join('')}
          </div>` : ''}
        </aside>
      </div>`;
  }

  /* ============================================================
     7) 首页：案例预览
     ============================================================ */
  function initCasePreview() {
    const box = $('[data-home-cases]');
    if (!box) return;
    const live = CASES.filter((c) => c.status === 'live');
    box.innerHTML = live.length ? live.map(caseRowHTML).join('') : '';
    $$('[data-case-count]').forEach((el) => { el.textContent = String(CASES.length); });
  }

  /* ============================================================
     8) Skill 库：搜索 + 分类 + 状态
     ============================================================ */
  function initLibrary() {
    const list = $('#libList');
    const countEl = $('#libCount');
    const emptyEl = $('#libEmpty');
    const searchEl = $('#libSearch');
    const catBox = $('#libCats');
    const statusBox = $('#libStatus');
    if (!list || !searchEl) return;

    const params = new URLSearchParams(location.search);
    const state = {
      q: params.get('q') || '',
      cat: params.get('cat') || 'all',
      status: params.get('status') === 'live' || params.get('status') === 'soon' ? params.get('status') : 'all'
    };
    if (state.q) searchEl.value = state.q;

    // 分类筛选：只列出数据里真实存在的分类，按 SKILL_CATS 排序
    const cats = SKILL_CATS.filter((c) => SKILLS.some((s) => s.cat === c));
    SKILLS.forEach((s) => { if (s.cat && !cats.includes(s.cat)) cats.push(s.cat); });
    if (state.cat !== 'all' && !cats.includes(state.cat)) state.cat = 'all';

    catBox.innerHTML = [`<button class="fbtn" type="button" data-cat="all" aria-pressed="${state.cat === 'all'}">全部</button>`]
      .concat(cats.map((c) => `<button class="fbtn" type="button" data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}</button>`))
      .join('');

    function match(s) {
      if (state.cat !== 'all' && s.cat !== state.cat) return false;
      if (state.status !== 'all' && s.status !== state.status) return false;
      const q = state.q.trim().toLowerCase();
      if (!q) return true;
      const hay = [
        s.title, s.sub, s.summary, s.cat, stateText(s),
        (s.tags || []).join(' '),
        s.value, (s.buyers || []).join(' '), (s.deliverables || []).join(' '),
        s.ai, (s.boundary || []).join(' '), s.price
      ].join(' ').toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    }

    function applyUrl() {
      const usp = new URLSearchParams();
      if (state.q.trim()) usp.set('q', state.q.trim());
      if (state.cat !== 'all') usp.set('cat', state.cat);
      if (state.status !== 'all') usp.set('status', state.status);
      const qs = usp.toString();
      try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) {}
    }

    function render() {
      const rows = SKILLS.filter(match);
      list.innerHTML = rows.map(rowHTML).join('');
      countEl.textContent = `共 ${rows.length} 条 / 全部 ${SKILLS.length} 条`;
      emptyEl.hidden = rows.length > 0;
      list.hidden = rows.length === 0;
      $$('[data-cat]', catBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
      $$('[data-status]', statusBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === state.status)));
      applyUrl();
    }

    searchEl.addEventListener('input', () => { state.q = searchEl.value; render(); });
    catBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      state.cat = b.dataset.cat;
      render();
    });
    statusBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-status]');
      if (!b) return;
      state.status = b.dataset.status;
      render();
    });
    emptyEl.addEventListener('click', (e) => {
      if (!e.target.closest('[data-reset]')) return;
      state.q = ''; state.cat = 'all'; state.status = 'all'; searchEl.value = '';
      render();
      searchEl.focus();
    });

    render();
  }

  /* ============================================================
     6) 详情页：skill.html?id=<id>
     ============================================================ */
  function initDetail() {
    const rootEl = $('#detailRoot');
    if (!rootEl) return;
    const id = new URLSearchParams(location.search).get('id') || '';
    const s = id ? findSkill(id) : null;

    if (!s) {
      document.title = '没有这个 Skill · 方法库';
      rootEl.innerHTML = `
        <div class="unfound">
          <p class="code">404</p>
          <h1>没有这个 Skill</h1>
          <p>链接可能写错了，或者这条还没上架。回到 Skill 库看看现在有什么。</p>
          <div class="acts">
            <a class="cta lg" href="library.html">去 Skill 库</a>
            <a class="link" href="index.html">回首页</a>
          </div>
        </div>`;
      return;
    }

    document.title = `${s.title} · 方法库`;
    const idx = SKILLS.findIndex((x) => x.id === s.id);
    const prev = SKILLS[idx - 1];
    const next = SKILLS[idx + 1];
    const others = SKILLS.filter((x) => x.status === 'live' && x.id !== s.id);
    const crumb = `
      <p class="crumb"><a href="index.html">首页</a><i>/</i><a href="library.html">Skill 库</a><i>/</i>${esc(s.cat)}<i>/</i>${esc(s.title)}</p>`;
    const tags = (s.tags || []).length ? `<div class="d-tags">${s.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : '';
    const pagenav = `
      <nav class="pagenav" aria-label="上下一条">
        ${prev ? `<a href="skill.html?id=${encodeURIComponent(prev.id)}">← 上一条<b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="skill.html?id=${encodeURIComponent(next.id)}" style="text-align:right">下一条 →<b>${esc(next.title)}</b></a>` : '<span></span>'}
      </nav>`;
    const asideRelated = others.length ? `
        <div class="related">
          <h4>其他已上线 Skill</h4>
          ${others.map((o) => `<a href="skill.html?id=${encodeURIComponent(o.id)}">${esc(o.title)}<small>${esc(o.cat)} · ${esc(o.sub)}</small></a>`).join('')}
        </div>` : '';

    if (s.status === 'soon') {
      rootEl.innerHTML = `
        <div class="detail">
          <article>
            ${crumb}
            <p class="d-kicker">SKILL ${esc(s.no)} · ${esc(s.cat)} · 筹备中</p>
            <h1>${esc(s.title)}</h1>
            <p class="d-sub">${esc(s.sub)}</p>
            ${tags}
            <div class="d-soon">${esc(s.summary)}</div>
            <div class="d-soon">这一条的完整规范还在写。可以先看已上线的几条，或者直接告诉我你的场景——如果问的人多，这条就提前写。</div>
            <p style="margin-top:26px"><a class="cta lg" href="contact.html?skill=${encodeURIComponent(s.id)}">先聊我的场景 →</a></p>
            ${pagenav}
          </article>
          <aside class="aside" aria-label="相关信息">
            <div class="aside-card">
              <h3>这条还在写</h3>
              <p>如果你正好卡在这个问题上，把场景发过来，我会把这条排进优先队列。</p>
              <a class="cta" href="contact.html?skill=${encodeURIComponent(s.id)}">预约咨询 →</a>
            </div>
            <div class="aside-meta">
              <div><span>状态</span><b>筹备中</b></div>
              <div><span>分类</span><b>${esc(s.cat)}</b></div>
              <div><span>编号</span><b>SKILL ${esc(s.no)}</b></div>
            </div>
            ${asideRelated}
          </aside>
        </div>`;
      return;
    }

    rootEl.innerHTML = `
      <div class="detail">
        <article>
          ${crumb}
          <p class="d-kicker">SKILL ${esc(s.no)} · ${esc(s.cat)}</p>
          <h1>${esc(s.title)}</h1>
          <p class="d-sub">${esc(s.sub)}</p>
          ${tags}
          <section class="d-sec">
            <h2><b>01</b> 为什么值钱</h2>
            <p>${esc(s.value)}</p>
          </section>
          <section class="d-sec">
            <h2><b>02</b> 谁付费</h2>
            <div class="d-chips">${(s.buyers || []).map((x) => `<span>${esc(x)}</span>`).join('')}</div>
          </section>
          <section class="d-sec">
            <h2><b>03</b> 交付什么</h2>
            <ul>${(s.deliverables || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </section>
          <section class="d-sec">
            <h2><b>04</b> AI 怎么用</h2>
            <p>${esc(s.ai)}</p>
          </section>
          <section class="d-sec">
            <h2><b>05</b> 边界</h2>
            <ul>${(s.boundary || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </section>
          <section class="d-sec">
            <h2><b>06</b> 参考报价</h2>
            <p class="d-price">${esc(s.price)}</p>
          </section>
          ${s.skillMd ? `
          <section class="d-sec d-skillmd">
            <h2><b>07</b> 直接取用这份 Skill</h2>
            <p class="skillmd-note">这是一份 AI 能执行、团队能验收的 SKILL.md：含触发条件、方法、验收清单、边界与参考报价。下载或复制后按需改成你的场景。</p>
            <div class="skillmd-acts">
              <a class="cta" href="${esc(s.skillMd)}" download="${esc(s.id)}.md">下载 SKILL.md</a>
              <button class="btn-ghost" type="button" data-copy-skillmd>复制内容</button>
            </div>
          </section>` : ''}
          ${pagenav}
        </article>
        <aside class="aside" aria-label="联系与相关信息">
          <div class="aside-card">
            <h3>想用这条 Skill？</h3>
            <p>把产品、卡住的争议和期望交付物说清楚，工作日内 24 小时回复。</p>
            <a class="cta" href="contact.html?skill=${encodeURIComponent(s.id)}">带着场景预约 →</a>
          </div>
          <div class="aside-meta">
            <div><span>状态</span><b>已上线</b></div>
            <div><span>分类</span><b>${esc(s.cat)}</b></div>
            <div><span>编号</span><b>SKILL ${esc(s.no)}</b></div>
          </div>
          ${asideRelated}
        </aside>
      </div>`;

    // SKILL.md 复制：抓取文件文本写入剪贴板
    rootEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-copy-skillmd]');
      if (!btn || !s.skillMd) return;
      const orig = btn.textContent;
      try {
        const res = await fetch(s.skillMd, { cache: 'no-cache' });
        const md = await res.text();
        const ok = await copyText(md);
        btn.textContent = ok ? '已复制' : '复制失败';
      } catch (err) {
        btn.textContent = '复制失败';
      }
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });
  }

  /* ============================================================
     9) 预约咨询页：本地保存 + 生成邮件
     ============================================================ */
  function initContact() {
    const form = $('#contactForm');
    if (!form) return;
    const status = $('#formStatus');
    const savedBox = $('#savedBox');
    const mailLink = $('#mailLink');
    const select = $('#fSkill');

    mailLink.href = 'mailto:' + CONTACT_EMAIL;
    mailLink.textContent = CONTACT_EMAIL;
    $$('[data-email-text]').forEach((el) => { el.textContent = CONTACT_EMAIL; });

    if (select) {
      select.innerHTML = '<option value="">不确定 / 其他</option>' + SKILLS.map((s) =>
        `<option value="${esc(s.id)}">${esc(s.title)}（${stateText(s)}）</option>`).join('');
      const pre = new URLSearchParams(location.search).get('skill');
      if (pre && findSkill(pre)) select.value = pre;
    }

    const copyBtn = $('#copyMail');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyText(CONTACT_EMAIL).then((ok) => {
          copyBtn.textContent = ok ? '已复制' : '复制失败';
          setTimeout(() => { copyBtn.textContent = '复制'; }, 1600);
        });
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const contact = String(fd.get('contact') || '').trim();
      const product = String(fd.get('product') || '').trim();
      const problem = String(fd.get('problem') || '').trim();
      const skillId = String(fd.get('skill') || '');
      const skill = skillId ? findSkill(skillId) : null;

      const subject = `Skill 咨询：${name}`;
      const body = [
        `称呼：${name}`,
        `联系方式：${contact}`,
        `产品 / 场景：${product || '（未填）'}`,
        `想聊的 Skill：${skill ? `${skill.title}（${skill.id}）` : '不确定 / 其他'}`,
        '',
        '想解决的问题：',
        problem,
        '',
        '（来自 Skill 目录页面）'
      ].join('\n');
      const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      let stored = false;
      try {
        const arr = JSON.parse(localStorage.getItem(INQUIRY_KEY) || '[]');
        if (!Array.isArray(arr)) throw new Error('bad store');
        arr.push({ id: 'inq_' + Date.now(), name, contact, product, skill: skill ? skill.id : '', problem, createdAt: new Date().toISOString() });
        localStorage.setItem(INQUIRY_KEY, JSON.stringify(arr.slice(-50)));
        stored = true;
      } catch (err) { stored = false; }

      if (savedBox) {
        savedBox.hidden = false;
        savedBox.innerHTML = `
          <h4>需求已整理好</h4>
          <p>${stored
            ? '留资记录已保存在这台设备的浏览器里；点「用邮件发送」把同一份内容发到站长邮箱，才算真正提交。'
            : '浏览器不允许本地存储，记录未保存；请点「用邮件发送」或复制下面的文本发出。'}</p>
          <div class="acts">
            <a href="${mailto}">用邮件发送</a>
            <button type="button" data-copy-msg>复制需求文本</button>
          </div>`;
        const cBtn = $('[data-copy-msg]', savedBox);
        if (cBtn) {
          cBtn.addEventListener('click', () => {
            copyText(body).then((ok) => {
              cBtn.textContent = ok ? '已复制' : '复制失败，请手动选中';
              setTimeout(() => { cBtn.textContent = '复制需求文本'; }, 1600);
            });
          });
        }
        savedBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      status.innerHTML = stored
        ? '已记录到本机并生成邮件内容；请点下方「用邮件发送」完成提交。'
        : '已生成邮件内容，但本机未能保存记录；请点「用邮件发送」或复制文本。';
    });
  }

  /* ============================================================
     10) 404 页
     ============================================================ */
  function initNotFound() { /* 纯静态，无需逻辑 */ }

  /* ============================================================
     启动
     ============================================================ */
  mountChrome();
  const page = document.body.dataset.page || '';
  if (page === 'home') { initHome(); initCasePreview(); }
  else if (page === 'library') initLibrary();
  else if (page === 'detail') initDetail();
  else if (page === 'cases') initCases();
  else if (page === 'casedetail') initCaseDetail();
  else if (page === 'contact') initContact();
  else if (page === '404') initNotFound();
})();
