(() => {
  const CFG = window.SITE_CONFIG || {};
  const gh = CFG.github || {};
  const $ = (s) => document.querySelector(s);

  const file = new URLSearchParams(location.search).get('file');
  const body = $('#lab-body'),
    title = $('#lab-title'),
    kicker = $('#lab-kicker'),
    ghLink = $('#lab-gh');
  const repoUrl = `https://github.com/${gh.user}/${gh.labsRepo}`;

  if (!file || !/\.md$/i.test(file) || file.includes('/') || file.includes('..'))
    return fail("I couldn't find that lab. The link may be old.");

  const blobUrl = `${repoUrl}/blob/${gh.branch || 'HEAD'}/${encodeURIComponent(file)}`;
  ghLink.href = blobUrl;
  const n = (file.match(/day\s*0*(\d+)/i) || [])[1];
  if (n) kicker.textContent = `Lab ${n.padStart(2, '0')}`;

  fetch(`https://raw.githubusercontent.com/${gh.user}/${gh.labsRepo}/${gh.branch || 'HEAD'}/${encodeURIComponent(file)}`)
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    })
    .then((md) => {
      const h1 = md.match(/^#\s+(.+)$/m);
      const name = h1 ? h1[1].trim() : file.replace(/\.md$/i, '');
      const clean = name.replace(/^day\s*\d+\s*-\s*/i, '');
      title.textContent = clean;
      document.title = `${clean} | Sudipto Halder`;
      body.innerHTML = render(h1 ? md.replace(h1[0], '') : md);
      $('#lab-next').hidden = false;
    })
    .catch(() => fail(`This lab didn't load. Refresh the page, or find it on GitHub.`));

  function fail(msg) {
    title.textContent = 'Lab unavailable';
    body.innerHTML = `<div class="lab-state"><p>${esc(msg)}</p><p><a href="${repoUrl}" target="_blank" rel="noopener">Open the labs on GitHub</a></p></div>`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  function safeUrl(u) {
    return /^(https?:|mailto:|#)/i.test(u) ? u : '#';
  }
  function inline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${esc(safeUrl(u))}" alt="${a}" loading="lazy">`);
    s = s.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_, t, u) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${t}</a>`,
    );
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
  }
  const OK_TAGS = new Set(['P', 'IMG', 'BR', 'DIV', 'STRONG', 'EM', 'B', 'I', 'CODE', 'A', 'SPAN']);
  function sanitize(html) {
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
    const walk = (node) => {
      [...node.childNodes].forEach((ch) => {
        if (ch.nodeType === 1) {
          if (!OK_TAGS.has(ch.tagName)) {
            ch.replaceWith(document.createTextNode(ch.textContent));
            return;
          }
          [...ch.attributes].forEach((a) => {
            const keep = ['src', 'alt', 'href', 'width', 'height'].includes(a.name);
            if (!keep || ((a.name === 'src' || a.name === 'href') && !/^https?:/i.test(a.value))) ch.removeAttribute(a.name);
          });
          if (ch.tagName === 'IMG') {
            ch.loading = 'lazy';
            if (!ch.alt || ch.alt === 'image') ch.alt = 'Lab screenshot';
            ch.removeAttribute('height');
          }
          if (ch.tagName === 'A') {
            ch.target = '_blank';
            ch.rel = 'noopener';
          }
          walk(ch);
        }
      });
    };
    const root = doc.body.firstChild;
    walk(root);
    root.querySelectorAll('p').forEach((p) => p.classList.add('md-figure'));
    return root.innerHTML;
  }

  function render(md) {
    const lines = md.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) {
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
        continue;
      }
      if (/^\s*$/.test(line)) {
        i++;
        continue;
      }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        const lvl = Math.min(4, h[1].length + (h[1].length === 1 ? 1 : 0));
        out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`);
        i++;
        continue;
      }
      if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (/^\s*</.test(line)) {
        const buf = [];
        while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^```/.test(lines[i])) buf.push(lines[i++]);
        out.push(sanitize(buf.join('\n')));
        continue;
      }
      if (/^\|/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] || '')) {
        const cells = (r) =>
          r
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => inline(c.trim()));
        const head = cells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push(
          `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
        );
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line),
          items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]))
          items.push(inline(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, '')));
        out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((t) => `<li>${t}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
        continue;
      }
      const buf = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,4}\s|```|\||\s*<|\s*([-*]|\d+\.)\s)/.test(lines[i]))
        buf.push(lines[i++]);
      if (buf.length) out.push(`<p>${inline(buf.join(' '))}</p>`);
      else i++;
    }
    return out.join('\n');
  }
})();
