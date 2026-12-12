/* 포트폴리오 — portfolio.json 을 읽어 그린다. 매주 카드 한 칸을 JSON 에 더하면 사이트가 자란다. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const WEEKS = 8;

  fetch("portfolio.json").then(r => r.json()).then(P => {
    $("#owner").textContent = P.owner;
    // 제목의 마지막 두 낱말에 색을 입힌다
    const words = String(P.headline || "").split(" ");
    const tail = words.splice(-2).join(" ");
    $("#headline").innerHTML = `${esc(words.join(" "))} <span class="grad">${esc(tail)}</span>`;
    $("#intro").textContent = P.intro;

    const slots = Array.from({ length: WEEKS }, (_, i) => P.cards.find(c => c.week === i + 1));
    const done = slots.filter(Boolean);
    const aiTools = new Set(done.flatMap(c => (c.ai || []).map(a => a.replace(/\s*\(.*\)$/, ""))));
    $("#stats").innerHTML = [
      [`${done.length}<small style="font-size:14px;color:var(--dim)"> / ${WEEKS}주</small>`, "채운 주"],
      [done.filter(c => c.url).length, "써 볼 수 있는 도구"],
      [done.filter(c => c.judgment).length, "내가 내린 판단"],
      [aiTools.size, "함께 쓴 AI · 도구"],
    ].map(([v, k]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join("");
    $("#track").innerHTML = slots.map((c, i) =>
      `<a href="#w${i + 1}" class="${c ? "on" : ""}" title="${i + 1}주${c ? " — " + esc(c.title) : " — 아직"}" aria-label="${i + 1}주"></a>`).join("");
    $("#cards-count").textContent = `${done.length}개 완성 · 매주 금요일에 한 칸씩`;

    $("#cards").innerHTML = slots.map((c, i) => c ? `
      <article class="card" id="w${i + 1}" style="--i:${i}">
        <div class="shot">
          <span class="wk">${c.week}주</span>
          ${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.title)} 화면" loading="lazy">` : `<div class="noimg">${c.week}주</div>`}
        </div>
        <div class="body">
          <h3>${esc(c.title)}</h3>
          ${c.line ? `<p class="line">${esc(c.line)}</p>` : ""}
          ${c.judgment ? `<div class="judge"><b>내가 내린 판단</b><div class="txt">${esc(c.judgment)}</div></div>` : ""}
          ${(c.ai || []).length ? `<div class="ai">${c.ai.map(a => `<span>${esc(a)}</span>`).join("")}</div>` : `<div class="ai"></div>`}
          ${c.url ? `<a class="go" href="${esc(c.url)}" target="_blank" rel="noopener">써 보기 <span aria-hidden="true">→</span></a>`
                  : `<span class="go off">링크를 넣으십시오</span>`}
        </div>
      </article>` : `
      <article class="card empty" id="w${i + 1}" style="--i:${i}"><div class="shot"><div class="noimg">${i + 1}주</div></div>
        <div class="body"><h3>아직</h3><p class="line muted">이 주가 끝나면 한 칸을 채웁니다</p></div></article>`).join("");

    // 긴 판단은 여섯 줄까지만 보이고 «더 보기»로 펼친다
    document.querySelectorAll(".judge").forEach(j => {
      const t = j.querySelector(".txt");
      if (t.scrollHeight - t.clientHeight < 4) return;
      const b = document.createElement("button");
      b.className = "more"; b.type = "button"; b.textContent = "더 보기";
      b.addEventListener("click", () => { const o = j.classList.toggle("open"); b.textContent = o ? "접기" : "더 보기"; });
      j.appendChild(b);
    });

    const p = P.proposal;
    if (p) {
      $("#proposal").hidden = false;
      $("#jump-proposal").hidden = false;
      $("#jump").hidden = false;
      $("#p-title").textContent = p.title;
      $("#p-ask").textContent = p.ask;
      $("#p-evidence").innerHTML = p.evidence.map(x => `<li>${esc(x)}</li>`).join("");
      $("#p-wrong").innerHTML = p.if_wrong.map(x => `<li>${esc(x)}</li>`).join("");
      $("#p-dont").textContent = p.dont;
    }
    document.body.dataset.ready = "1";
  });
})();
