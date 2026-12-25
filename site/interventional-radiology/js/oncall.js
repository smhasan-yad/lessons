/* On-call cases: renders a module's `oncall` data as a playable case.
   window.IROnCall.render(hostElement, module). Progress is kept per module in localStorage "ir-oncall". */
(function(){
  const KEY = "ir-oncall";
  /* Simulator case that matches a module, if there is one. */
  const SIM = { bleeding: "#/dsa?m=sim&case=bleed" };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (k, v) => { try { const a = load(); if (v) a[k] = v; else delete a[k]; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };

  function render(host, m){
    if (!host) return;
    host.innerHTML = "";
    const o = m && m.oncall;
    if (!o || !o.steps || !o.steps.length) return;
    const uid = "oc-" + m.key, total = o.steps.length;
    const topicTitle = id => { const t = (m.topics || []).find(x => x.id === id); return t ? t.title : null; };
    const root = document.createElement("section");
    root.className = "oncall"; root.setAttribute("aria-labelledby", uid + "-h");
    host.appendChild(root);

    function summary(prev){
      root.innerHTML = `<div class="oc-done"><div><span class="oc-live"><i aria-hidden="true"></i>On-call case</span>
        <h2 id="${uid}-h">${esc(o.title)}</h2>
        <p class="oc-score">Case done: ${prev.right} of ${prev.total} right first time.</p></div>
        <button type="button" class="btn ghost" data-replay>Replay</button></div>`;
      root.querySelector("[data-replay]").onclick = () => { save(m.key, null); play(); const f = root.querySelector(".opt"); if (f) f.focus(); };
    }

    function play(waiting){
      const answers = [];            // index of chosen option per answered step
      root.innerHTML = `<div class="oc-case">
        <span class="oc-live"><i aria-hidden="true"></i>On-call case</span>
        <h2 id="${uid}-h">${esc(o.title)}</h2>
        <div class="oc-patient">${o.patient || ""}</div>
        ${o.vitals && o.vitals.length ? `<dl class="oc-vitals">${o.vitals.map(v => `<div><dt>${esc(v[0])}</dt><dd>${esc(v[1])}</dd></div>`).join("")}</dl>` : ""}
        ${waiting ? `<button type="button" class="rbtn oc-take">Take the call</button>` : ""}
      </div><ol class="oc-steps"></ol><div class="oc-debrief-host"></div><div class="oc-live-msg" role="status" aria-live="polite"></div>`;
      const list = root.querySelector(".oc-steps"), msg = root.querySelector(".oc-live-msg");

      function addStep(i){
        const s = o.steps[i], li = document.createElement("li");
        li.className = "oc-step open";
        li.innerHTML = `<span class="oc-n" aria-hidden="true">${i + 1}</span><div class="oc-body">
          <p class="oc-ask" id="${uid}-q${i}">Step ${i + 1} of ${total}. ${esc(s.q)}</p>
          <div class="oc-opts" role="group" aria-labelledby="${uid}-q${i}">${s.options.map((op, j) => `<button type="button" class="opt" data-j="${j}">${esc(op.t)}</button>`).join("")}</div>
          <div class="oc-fb-host"></div></div>`;
        list.appendChild(li);
        li.querySelectorAll(".opt").forEach(b => b.onclick = () => answer(i, +b.dataset.j, li));
      }

      function answer(i, j, li){
        if (answers[i] != null) return;
        answers[i] = j;
        const s = o.steps[i], good = s.options[j].ok, right = s.options.findIndex(x => x.ok);
        li.classList.remove("open"); li.classList.add("done");
        li.querySelector(".oc-n").textContent = good ? "✓" : String(i + 1);
        li.querySelectorAll(".opt").forEach((b, k) => {
          b.disabled = true;
          if (k === right) { b.classList.add("ok"); b.insertAdjacentHTML("beforeend", `<span class="oc-tag"> (right answer)</span>`); }
          else if (k === j) { b.classList.add("no"); b.insertAdjacentHTML("beforeend", `<span class="oc-tag"> (your pick)</span>`); }
        });
        const reads = (s.read || []).map(id => { const t = topicTitle(id); return t ? `<a class="chip" href="#/learn/${esc(m.key)}/${esc(id)}">${esc(t)}</a>` : ""; }).join("");
        const cites = window.IRCite && s.refs && s.refs.length ? window.IRCite(s.refs) : "";
        li.querySelector(".oc-fb-host").innerHTML = `<div class="oc-fb ${good ? "ok" : "no"}"><strong>${good ? "Right call." : "Not this one."}</strong>
          <p>${esc(s.options[j].fb)}</p>${good ? "" : `<p class="oc-better"><b>The better call:</b> ${esc(s.options[right].t)}. ${esc(s.options[right].fb)}</p>`}
          ${reads || cites ? `<p class="oc-why"><span class="muted">Read why:</span> ${reads} ${cites}</p>` : ""}</div>`;
        msg.textContent = (good ? "Right call. " : "Not this one. ") + s.options[j].fb + (good ? "" : " The better call: " + s.options[right].t + ".");
        if (i + 1 < total) addStep(i + 1); else finish();
      }

      function finish(){
        const right = answers.filter((j, i) => o.steps[i].options[j].ok).length;
        save(m.key, { right, total, at: Date.now() });
        const sim = SIM[m.key];
        root.querySelector(".oc-debrief-host").innerHTML = `<div class="oc-debrief"><h3>Make the call</h3>
          <ul>${(o.debrief || []).map(d => `<li>${esc(d)}</li>`).join("")}</ul>
          <p class="oc-score">${right} of ${total} right first time.</p>
          <div class="oc-actions"><button type="button" class="btn ghost" data-again>Try again</button>${sim ? `<a class="btn" href="${sim}">Practise on the simulator</a>` : ""}</div></div>`;
        root.querySelector("[data-again]").onclick = () => { save(m.key, null); play(); const f = root.querySelector(".opt"); if (f) f.focus(); };
      }
      if (waiting) root.querySelector(".oc-take").onclick = e => { e.currentTarget.remove(); addStep(0); const f = root.querySelector(".opt"); if (f) f.focus(); };
      else addStep(0);
    }

    const prev = load()[m.key];
    if (prev && prev.total === total) summary(prev); else play(true);
  }
  window.IROnCall = { render };
})();
