(function () {
    var $ = function (id) { return document.getElementById(id) };
    var API_URL = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev";
    var canSearch = true;
    var sample = async function (prompt) {
        var r;
        try { r = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: prompt }) }) } catch (e) { throw { code: "network" } }
        if (r.status === 429) throw { code: "rate_limited" };
        if (!r.ok) throw { code: "error" };
        return r.json();
    };

    var RULES = "당신은 마블(코믹스, 영화, 드라마, 애니메이션, 게임) 백과사전 도우미입니다. 반드시 지킬 규칙: 1) 웹 검색으로 확인한 사실만 말하세요. 2) 추측, 지어내기, 기억에 의존한 불확실한 내용은 금지입니다. 3) 확인되지 않거나 검색에서 찾지 못한 내용은 “확인된 정보가 없습니다”라고 분명히 말하세요. 4) 코믹스 원작과 MCU 등 매체마다 설정이 다르면 구분해서 쓰세요. 5) 한국어로, 간결하고 읽기 쉽게 답하세요. 6) 마크다운 기호(#, *, **)는 쓰지 마세요.";

    function tab(n) {
        $("p1").hidden = n !== 1; $("p2").hidden = n !== 2;
        $("t1").setAttribute("aria-selected", n === 1); $("t2").setAttribute("aria-selected", n === 2);
    }
    $("t1").onclick = function () { tab(1) }; $("t2").onclick = function () { tab(2) };

    function chips(box, list, fn) {
        list.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = function () { fn(t) }; box.appendChild(b) });
    }

    function render(card, text, sources, isErr) {
        card.hidden = false; card.textContent = "";
        build(card, text, isErr);
        if (sources && sources.length) {
            var s = document.createElement("div"); s.className = "src"; s.appendChild(document.createTextNode("출처"));
            sources.slice(0, 8).forEach(function (x) {
                if (!/^https?:\/\//.test(x.url)) return;
                var a = document.createElement("a"); a.href = x.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = x.title || x.url; s.appendChild(a);
            });
            card.appendChild(s);
        }
    }
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
    function hex(x, y, c) { var p = [[0, -12], [11, -6], [11, 6], [0, 12], [-11, 6], [-11, -6]].map(function (o) { return (x + o[0]) + "," + (y + o[1]) }).join(" "); return '<polygon points="' + p + '" fill="' + c + '"/>' }
    function art(t) {
        var s = '<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#000" stroke-width="3" stroke-linejoin="round">', i, a;
        if (/스톤|인피니티|건틀릿|infinity/i.test(t)) {
            s += '<circle cx="50" cy="50" r="46" fill="#2a1450"/>' + hex(50, 24, "#ffd400") + hex(26, 38, "#9b59ff") + hex(74, 38, "#2e9bff") + hex(26, 64, "#ff3b3b") + hex(74, 64, "#34d27b") + hex(50, 78, "#ff9a1f");
        } else if (/토르|번개|묘니르|thor/i.test(t)) {
            s += '<circle cx="50" cy="50" r="46" fill="#2ec4ff"/><path d="M58 6L24 56h20L38 94L78 40H56Z" fill="#ffd400"/>';
        } else if (/스파이더|거미|베놈|spider|venom/i.test(t)) {
            s += '<circle cx="50" cy="50" r="46" fill="#ef3340"/><g stroke="#fff" stroke-width="2" fill="none">';
            for (i = 0; i < 8; i++) { a = i * Math.PI / 4; s += '<line x1="50" y1="50" x2="' + (50 + 45 * Math.cos(a)).toFixed(1) + '" y2="' + (50 + 45 * Math.sin(a)).toFixed(1) + '"/>' }
            [14, 26, 38].forEach(function (r) { var p = []; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; p.push((50 + r * Math.cos(a)).toFixed(1) + "," + (50 + r * Math.sin(a)).toFixed(1)) } s += '<polygon points="' + p.join(" ") + '"/>' });
            s += '</g>';
        } else if (/아이언|스타크|아크|iron|stark/i.test(t)) {
            s += '<circle cx="50" cy="50" r="46" fill="#0b1d2e"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ffd400" stroke-dasharray="6 5"/><circle cx="50" cy="50" r="28" fill="none" stroke="#7df9ff"/><circle cx="50" cy="50" r="13" fill="#bffcff"/>';
        } else if (/스트레인지|마법|위치|완다|strange|wanda/i.test(t)) {
            s += '<circle cx="50" cy="50" r="46" fill="#ff7a1a"/><circle cx="50" cy="50" r="35" fill="none" stroke="#ffd400"/><rect x="28" y="28" width="44" height="44" fill="none" stroke="#ffd400"/><rect x="28" y="28" width="44" height="44" fill="none" stroke="#ffd400" transform="rotate(45 50 50)"/>';
        } else if (/헐크|hulk/i.test(t)) {
            s += '<polygon points="50,2 62,22 86,12 78,36 98,46 78,60 90,86 64,76 54,98 44,78 20,92 26,66 2,54 24,40 12,14 36,24" fill="#34d27b"/><text x="50" y="56" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="19" fill="#000" stroke="none">SMASH!</text>';
        } else {
            s += '<circle cx="50" cy="50" r="46" fill="#ef3340"/><use href="#hero" x="12" y="10" width="78" height="86" fill="#fff"/>';
        }
        return s + '</g></svg>';
    }
    function svgNode(h) { var w = document.createElement("div"); w.innerHTML = h; return w.firstChild }
    function build(card, text, isErr) {
        if (isErr) { card.appendChild(el("div", "ans err", text)); return }
        var fight = card.id === "r2";
        var topic = fight ? $("a").value + " " + $("b").value : $("q").value;
        if (fight && /결론\s*[:：]/.test(text)) { buildFight(card, text); return }
        var ps = text.trim().split(/\n{2,}/);
        var nd = /확인된 정보가 없/.test(ps[0]);
        var pan = el("div", "pan" + (nd ? " nodata" : ""));
        pan.appendChild(svgNode(art(nd ? "" : topic)));
        var b = el("div", "bub");
        b.appendChild(el("span", "tag", nd ? "NO DATA" : "ANSWER!"));
        b.appendChild(el("div", null, ps[0]));
        pan.appendChild(b); card.appendChild(pan);
        ps.slice(1).forEach(function (x) { card.appendChild(el("div", "cap", x)) });
    }
    function buildFight(card, text) {
        var secs = [], cur = null;
        text.split(/\n/).forEach(function (l) {
            var m = l.match(/^\s*(결론|[^:：\n]{0,40}강점|변수|작중[^:：\n]{0,20}기록)\s*[:：]\s*(.*)$/);
            if (m) { cur = { t: m[1], b: m[2] }; secs.push(cur) } else if (cur && l.trim()) { cur.b += (cur.b ? "\n" : "") + l }
        });
        var v = secs.filter(function (s) { return s.t === "결론" })[0];
        var st = secs.filter(function (s) { return /강점$/.test(s.t) }).slice(0, 2), win = -1;
        if (v) {
            var body = v.b, best = 1e9, vd = el("div", "verdict");
            st.forEach(function (s, i) {
                var n = s.t.replace(/의?\s*(확인된\s*)?강점$/, "").trim();
                [n, (i ? $("b") : $("a")).value.trim()].forEach(function (x) { var p = x.length > 1 ? body.toLowerCase().indexOf(x.toLowerCase()) : -1; if (p >= 0 && p < best) { best = p; win = i } });
            });
            if (win >= 0) {
                var raw = st[win].t.replace(/의?\s*(확인된\s*)?강점$/, "").trim();
                var wname = raw.length > 1 ? raw : (win ? $("b") : $("a")).value.trim();
                var cf = (body.match(/높음|중간|낮음/) || [""])[0];
                vd.className = "verdict big"; vd.appendChild(el("span", "tag", "WINNER!"));
                var w = el("div", "wn"); w.appendChild(svgNode('<svg viewBox="0 0 64 36" aria-hidden="true"><path d="M5 32L8 8l14 12L32 4l10 16L56 8l3 24Z" fill="#ffd400" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>')); w.appendChild(el("span", null, wname)); vd.appendChild(w);
                if (cf) vd.appendChild(el("div", "cf", "확신도 " + cf));
                vd.appendChild(el("div", "t", body));
            } else { vd.appendChild(el("span", "tag", "VERDICT")); vd.appendChild(el("div", "t", body)) }
            card.appendChild(vd);
        }
        if (st.length) {
            var g = el("div", "cols");
            st.slice(0, 2).forEach(function (s, i) {
                var c = el("div", "col " + (i ? "cb" : "ca") + (win >= 0 ? (i === win ? " win" : " lose") : "")), h = el("h4");
                h.appendChild(svgNode('<svg viewBox="0 0 100 110" aria-hidden="true"><use href="#hero"/></svg>'));
                h.appendChild(el("span", null, s.t)); c.appendChild(h); c.appendChild(el("p", null, s.b)); g.appendChild(c);
            });
            card.appendChild(g);
        }
        secs.forEach(function (s) {
            if (s.t === "결론" || /강점$/.test(s.t)) return;
            var c = el("div", "cap"); c.appendChild(el("b", null, s.t)); c.appendChild(document.createTextNode(s.b)); card.appendChild(c);
        });
    }
    function loading(card) { card.hidden = false; card.textContent = ""; var d = document.createElement("div"); d.className = "dots"; d.textContent = "웹에서 확인하는 중"; card.appendChild(d) }

    function ask(prompt, card, btn) {
        if (!sample) { render(card, "AI 기능을 쓸 수 없는 환경이에요. claude.ai에서 로그인한 상태로 열어 주세요.", null, true); return }
        btn.disabled = true; loading(card);
        var opts = { cache: false, modelTier: "default", onText: function (o) { if (o && o.text) render(card, o.text, null) } };
        if (canSearch) opts.webSearch = true;
        var p = sample(prompt, opts).then(function (r) {
            var t = (r && r.text) || "";
            if (!canSearch) t += "\n\n※ 이 환경에서는 웹 검색을 쓸 수 없어, 위 내용은 AI의 기억에 의존합니다. 정확성을 보장하지 못해요.";
            render(card, t, r && r.sources);
        }).catch(function (e) {
            var m = e && e.code === "not_granted" ? "AI 사용 권한이 허용되지 않았어요." : e && e.code === "rate_limited" ? "요청이 너무 많아요. 잠시 후 다시 시도해 주세요." : "답변을 가져오지 못했어요. 다시 시도해 주세요.";
            render(card, m, null, true);
        });
        p.then(function () { btn.disabled = false }, function () { btn.disabled = false });
        p["finally"] && 0;
        btn.disabled = true;
        Promise.resolve(p).then(function () { btn.disabled = false });
    }

    function search(q) {
        q = (q || "").trim(); if (!q) return; $("q").value = q;
        ask(RULES + "\n\n질문: " + q + "\n\n답변 형식: 핵심 답을 먼저 쓰고, 필요하면 보충 설명을 덧붙이세요. 근거를 찾지 못한 부분은 “확인된 정보가 없습니다”라고 쓰세요.", $("r1"), $("b1"));
    }
    $("f1").onsubmit = function (e) { e.preventDefault(); search($("q").value) };
    chips($("chips"), ["아이언맨의 아크 리액터는 어떻게 작동해?", "인피니티 스톤 6개 정리", "MCU 페이즈 순서", "스파이더맨 능력 목록", "멀티버스 사가란?"], search);

    function fight(a, b) {
        a = (a || "").trim(); b = (b || "").trim();
        if (!a || !b) { render($("r2"), "두 캐릭터를 모두 입력해 주세요.", null, true); return }
        $("a").value = a; $("b").value = b;
        ask(RULES + "\n\n과제: 마블 캐릭터 “" + a + "”와 “" + b + "”가 싸우면 누가 이기는지 분석하세요. 기준: " + $("u").value + ".\n추가 규칙: 대결 결과는 본질적으로 정해진 답이 없으므로, 작중에서 실제로 확인된 능력과 전적(공식 설정, 실제 장면)만 근거로 쓰세요. 확인되지 않은 능력이나 가정은 만들지 마세요. 승자는 반드시 한쪽을 고르세요. 공식 설정과 작중 전적(힘, 속도, 내구력, 비행이나 마법 같은 능력, 실제 승패 장면)을 비교한 뒤, 그 사실에서 논리적으로 이끌어 낸 추론으로 우세한 쪽을 정하세요. 이 과제에서만 예외로 추론을 허용하지만, 사실과 추론을 구분해서 쓰고 지어낸 능력은 쓰지 마세요. 판단 어려움은 두 캐릭터 중 하나라도 마블 작품에서 확인되지 않을 때만 쓰세요. 결론에는 확신도(높음/중간/낮음)를 함께 쓰세요. 두 캐릭터 중 하나라도 마블 작품에서 확인되지 않으면 그 사실을 먼저 알리세요.\n\n답변 형식:\n결론: (이길 캐릭터 이름, 확신도, 한 줄 이유)\nA의 확인된 강점:\nB의 확인된 강점:\n변수: (장소, 준비 시간, 버전 차이 등)\n작중 직접 대결 기록: (있으면 쓰고, 없으면 “확인된 기록 없음”)", $("r2"), $("b2"));
    }
    $("f2").onsubmit = function (e) { e.preventDefault(); fight($("a").value, $("b").value) };
    var pairs = [["토르", "헐크"], ["아이언맨", "캡틴 아메리카"], ["스파이더맨", "베놈"], ["스칼렛 위치", "닥터 스트레인지"], ["타노스", "썬더볼츠 갓"]];
    pairs.slice(0, 4).forEach(function (p) { var b = document.createElement("button"); b.type = "button"; b.textContent = p[0] + " vs " + p[1]; b.onclick = function () { fight(p[0], p[1]) }; $("vchips").appendChild(b) });
})();
