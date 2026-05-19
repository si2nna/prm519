// ==UserScript==
// @name         호씨나표 CRACK 프롬프트 관리기 v6.1 (스마트키 복구 & 이력서형 통합 도감)
// @namespace    http://tampermonkey.net/
// @version      6.1
// @description  스마트키 포커스 픽스, 세계관/캐릭터 탭 통합, 사진 등록 및 이력서 연동 주입 기능 탑재
// @match        *://*.wrtn.ai/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    let isVaultVisible = localStorage.getItem('wrtn_magic_vault_visible') !== 'false';
    if (!isVaultVisible) document.body.classList.add('hide-vaults');

    let lastFocusedInput = null;
    document.addEventListener('focusin', (e) => {
        if (!e.target.closest('#magic-sidebar') && !e.target.closest('.h-vault-wrap')) {
            if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
                lastFocusedInput = e.target;
            }
        }
    });

    const style = document.createElement('style');
    style.textContent = `
        .magic-btn-forced { position: fixed !important; bottom: 30px !important; right: 30px !important; width: 60px !important; height: 60px !important; border-radius: 50% !important; background: #18181b !important; border: 2px solid #fbbf24 !important; color: #fbbf24 !important; display: flex !important; justify-content: center !important; align-items: center !important; font-size: 28px !important; cursor: pointer !important; z-index: 999999998 !important; box-shadow: 0 4px 15px rgba(0,0,0,0.8) !important; transition: transform 0.2s; }
        .magic-btn-forced:hover { transform: scale(1.1); }
        .magic-sidebar { position: fixed; top: 0; right: -500px; width: 450px; height: 100vh; background: #18181b; border-left: 2px solid #fbbf24; padding: 20px; color: #f4f4f5; z-index: 999999999; box-shadow: -5px 0 20px rgba(0,0,0,0.8); box-sizing: border-box; overflow-y: auto; overflow-x: hidden; transition: right 0.3s ease-in-out; }
        .magic-sidebar.open { right: 0; }
        .magic-sidebar-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #3f3f46; padding-bottom: 10px; margin-bottom: 15px; }
        .magic-sidebar-header h2 { color: #fbbf24; margin: 0; font-size: 18px; }
        .magic-btn-close-icon { background: transparent; border: none; color: #a1a1aa; font-size: 20px; cursor: pointer; transition: color 0.2s; }
        .magic-btn-close-icon:hover { color: #ef4444; }
        .magic-accordion-header { background: #27272a; border: 1px solid #3f3f46; border-radius: 8px; padding: 15px; margin-bottom: 10px; cursor: pointer; font-weight: bold; color: #fbbf24; font-size: 14px; }
        .magic-accordion-content { display: none; padding: 0 5px 15px 5px; margin-bottom: 15px; }
        .magic-sub-section { padding-bottom: 15px; }

        .magic-controls { display: flex; gap: 6px; margin-bottom: 10px; align-items: center; width: 100%; box-sizing: border-box;}
        .sort-select { flex: 0 0 auto; width: 75px; padding: 8px 4px; background: #27272a; color: #a1a1aa; border: 1px solid #52525b; border-radius: 4px; outline: none; font-size: 12px; cursor: pointer; }
        .list-select, .magic-input { flex: 1.5; min-width: 0; padding: 8px; background: #18181b; color: white; border: 1px solid #52525b; border-radius: 4px; outline: none; box-sizing: border-box; width: 100%; }
        .list-select:focus, .magic-input:focus { border-color: #fbbf24; }
        .btn-action { flex: 0 0 auto; padding: 8px 10px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px; transition: opacity 0.2s; white-space: nowrap; text-align: center; }
        .btn-action:hover { opacity: 0.8; }
        .btn-save { background: #059669; color: white; }
        .btn-delete { background: #e11d48; color: white; }
        .btn-inject { background: #3b82f6; color: white; width: 100%; margin-bottom: 5px; padding: 10px !important; font-size: 13px; }

        .magic-textarea { width: 100%; padding: 10px; margin-bottom: 8px; background: #18181b; color: white; border: 1px solid #52525b; border-radius: 4px; box-sizing: border-box; font-family: inherit; resize: vertical; min-height: 80px; height: 120px; outline: none; }
        .magic-textarea:focus { border-color: #fbbf24; }

        .tag-container { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px; background: #18181b; border: 1px dashed #52525b; border-radius: 4px; min-height: 44px; align-items: flex-start; box-sizing: border-box; }
        .tag-container:empty::before { content: '추가된 항목이 없습니다.'; color: #52525b; font-size: 12px; line-height: 22px; }
        .tag-chip { background: #fbbf24; color: #18181b; border-radius: 12px; font-size: 12px; font-weight: bold; display: inline-flex; align-items: center; overflow: hidden; }
        .tag-text { padding: 5px 8px; cursor: pointer; transition: background 0.1s; }
        .tag-text:hover { background: #f59e0b; }
        .tag-del { padding: 5px 8px; cursor: pointer; background: #eab308; color: #b45309; border-left: 1px solid #d97706; font-size: 14px; font-weight: bold; }
        .tag-del:hover { background: #f87171; color: white; }

        .bad-chip { background: #ef4444 !important; color: white !important; }
        .bad-chip .tag-del { background: #dc2626 !important; color: #fee2e2 !important; border-left: 1px solid #b91c1c !important; }
        .bad-chip .tag-del:hover { background: #f87171 !important; }

        .custom-file-upload { border: 1px solid #52525b; display: inline-block; padding: 8px 12px; cursor: pointer; background: #27272a; color: white; border-radius: 4px; flex:1; text-align:center; font-size: 13px; margin-bottom: 5px; }
        input[type="file"] { display: none; }
        .btn-close-bottom { width: 100%; padding: 12px; margin-top: 10px; background: transparent; color: #a1a1aa; border: 1px solid #52525b; border-radius: 6px; cursor: pointer; }

        body.hide-vaults .h-vault-wrap { display: none !important; }
        .h-vault-wrap { margin-bottom: 20px; width: 100%; }
        .h-vault-header { background: #27272a; border: 1px solid #fbbf24; border-radius: 8px; padding: 12px 15px; cursor: pointer; font-weight: bold; color: #fbbf24; font-size: 14px; display: flex; justify-content: space-between; align-items: center; transition: background 0.2s; }
        .h-vault-header:hover { background: #3f3f46; }
        .h-vault-header::after { content: '▼ 열기'; font-size: 12px; color: #a1a1aa; }
        .h-vault-header.open::after { content: '▲ 닫기'; color: #fbbf24; }
        .h-vault-body { display: none; background: #18181b; border: 1px solid #52525b; border-top: none; border-radius: 0 0 8px 8px; padding: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.5); }

        .kw-checkbox-list { background: #27272a; border: 1px solid #52525b; border-radius: 4px; padding: 10px; height: 140px; resize: vertical; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
        .kw-checkbox-item { display: flex; align-items: center; gap: 8px; color: white; font-size: 13px; cursor: pointer; }
        .kw-checkbox-item input { accent-color: #fbbf24; cursor: pointer; width: 16px; height: 16px; margin: 0; }

        .toast-msg { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: #059669; color: white; padding: 10px 20px; border-radius: 20px; font-size: 14px; font-weight: bold; z-index: 9999999999; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
        textarea { resize: vertical !important; max-height: none !important; overflow-y: auto !important; }

        .switch { position: relative; display: inline-block; width: 44px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #52525b; transition: .4s; border-radius: 24px; }
        .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: white; transition: .4s; border-radius: 50%; }
        input:checked + .slider { background-color: #059669; }
        input:checked + .slider:before { transform: translateX(20px); }
        .toggle-container { display: flex; align-items: center; justify-content: space-between; background: #27272a; padding: 12px 15px; border-radius: 8px; border: 1px solid #3f3f46; margin-bottom: 15px; }

        .smartkey-tabs { display: flex; gap: 4px; overflow-x: auto; margin-bottom: 10px; padding-bottom: 5px; border-bottom: 1px solid #3f3f46; }
        .smartkey-tab { padding: 6px 12px; background: #27272a; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; white-space: nowrap; border: 1px solid transparent; color: #a1a1aa; }
        .smartkey-tab.active { background: #fbbf24; color: #18181b; border-color: #fbbf24; }
        .smartkey-grid { display: flex; flex-wrap: wrap; gap: 8px; max-height: 200px; overflow-y: auto; padding: 5px; background: #27272a; border-radius: 8px; border: 1px solid #3f3f46; margin-bottom: 15px; }
        .smartkey-item-btn { padding: 8px 12px; background: #18181b; border: 1px solid #52525b; color: white; border-radius: 6px; font-size: 14px; cursor: pointer; transition: all 0.15s; font-family: inherit; }
        .smartkey-item-btn:hover { border-color: #fbbf24; background: #27272a; transform: scale(1.05); }

        .wiki-tabs { display: flex; margin-bottom: 15px; border-bottom: 1px solid #3f3f46; }
        .wiki-tab { flex: 1; text-align: center; padding: 10px; font-size: 13px; font-weight: bold; color: #a1a1aa; cursor: pointer; border-bottom: 2px solid transparent; transition: all 0.2s; }
        .wiki-tab.active { color: #fbbf24; border-bottom: 2px solid #fbbf24; }
        .wiki-tab:hover:not(.active) { color: #f4f4f5; background: #27272a; }
        .char-img-box { width: 80px; height: 105px; border: 1px dashed #52525b; border-radius: 4px; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; cursor: pointer; background: #27272a; flex-shrink: 0; transition: border 0.2s; }
        .char-img-box:hover { border-color: #fbbf24; }
        .char-img-preview { width: 100%; height: 100%; object-fit: cover; display: none; position: absolute; top:0; left:0; }
    `;
    document.head.appendChild(style);

    function showToast(msg, isError = false) {
        let toast = document.getElementById('magic-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'magic-toast';
            toast.className = 'toast-msg';
            document.body.appendChild(toast);
        }
        toast.style.background = isError ? '#e11d48' : '#059669';
        toast.textContent = msg;
        toast.style.opacity = '1';
        setTimeout(() => toast.style.opacity = '0', 2800);
    }

    function insertTextAtCursor(el, text) {
        if (!el || !text) return;
        el.focus();
        document.execCommand('insertText', false, text);
        el.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function injectToReactInput(el, value) {
        if (!el || value === undefined) return;
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
        const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        const setter = el.tagName === 'TEXTAREA' ? nativeInputValueSetter : nativeInputSetter;
        if (setter) setter.call(el, value);
        else el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function getSmartKeyData() {
        const defaultData = {
            "기호": ["★", "◆", "➔", "▲", "▼", "♥", "🖤", "💬"],
            "이모지": ["💦", "💢", "🌸", "✨", "👁️", "🚨", "👑", "🃏"],
            "지시조각": ["…", "――", "이렇게", "저장", "하세요"]
        };
        try { const saved = localStorage.getItem('wrtn_magic_smartkeys'); return saved ? JSON.parse(saved) : defaultData; } catch(e) { return defaultData; }
    }
    function saveSmartKeyData(data) { localStorage.setItem('wrtn_magic_smartkeys', JSON.stringify(data)); }
    function getBannedWords() { try { const saved = localStorage.getItem('wrtn_magic_banned_words'); return saved ? JSON.parse(saved) : ["성욕"]; } catch(e) { return ["성욕"]; } }

    function getActiveNoteFields() {
        const infos = Array.from(document.querySelectorAll('textarea[maxlength="400"]')).filter(el => el.offsetParent !== null && !el.closest('.h-vault-wrap'));
        if (infos.length === 0) return { targetArea: null, targetInput: null };
        const targetArea = infos[infos.length - 1];
        const allInputs = Array.from(document.querySelectorAll('input')).filter(i => i.offsetParent !== null && (i.type === 'text' || !i.type) && !i.closest('.h-vault-wrap'));
        let targetInput = null;
        for (let input of allInputs) { if (targetArea.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING) { targetInput = input; break; } }
        return { targetArea, targetInput };
    }

    function refreshList(itemId, currentWrap) {
        if (!currentWrap) return;
        const select = currentWrap.querySelector(`#sel-${itemId}`);
        const sortMethod = currentWrap.querySelector(`#sort-${itemId}`)?.value || 'time_desc';
        const prefix = `wrtn_magic_v4_${itemId}_`;
        let items = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(prefix)) {
                let timestamp = 0;
                try { timestamp = JSON.parse(localStorage.getItem(key))._timestamp || 0; } catch(e) {}
                items.push({ title: key.replace(prefix, ''), timestamp: timestamp });
            }
        }
        if (sortMethod === 'time_desc') items.sort((a, b) => b.timestamp - a.timestamp);
        else if (sortMethod === 'time_asc') items.sort((a, b) => a.timestamp - b.timestamp);
        else if (sortMethod === 'name_asc') items.sort((a, b) => a.title.localeCompare(b.title));

        if (select) {
            const currentValue = select.value;
            select.innerHTML = '<option value="">-- 보관함 목록 --</option>';
            items.forEach(item => {
                const option = document.createElement('option'); option.value = item.title; option.textContent = item.title; select.appendChild(option);
            });
            if(currentValue && items.find(i => i.title === currentValue)) select.value = currentValue;
        }

        if (itemId === 'keyword') {
            const cbList = currentWrap.querySelector('#kw-checkbox-list');
            if (cbList) {
                cbList.innerHTML = '';
                if (items.length === 0) cbList.innerHTML = '<span style="color:#a1a1aa; font-size:12px;">저장된 세트가 없습니다. 위에서 먼저 저장해주세요.</span>';
                else items.forEach(item => cbList.innerHTML += `<label class="kw-checkbox-item"><input type="checkbox" class="kw-macro-cb" value="${item.title}"> ${item.title}</label>`);
            }
        }
    }

    function addTagChip(container, val, isBadWord = false) {
        if (!container) return;
        const chip = document.createElement('div'); chip.className = `tag-chip ${isBadWord ? 'bad-chip' : ''}`;
        let displayVal = val; let rawVal = val;

        if (isBadWord) {
            let parts = val.split('>'); if(parts.length > 1) displayVal = `${parts[0].trim()} ➔ ${parts[1].trim()}`;
        } else {
            rawVal = val.replace(/^#/, ''); displayVal = `#${rawVal}`;
        }
        chip.setAttribute('data-val', val);
        chip.innerHTML = `<span class="tag-text">${displayVal}</span><span class="tag-del" title="삭제">×</span>`;
        if(!isBadWord) chip.querySelector('.tag-text').onclick = () => navigator.clipboard.writeText(rawVal).then(() => showToast(`'${rawVal}' 복사 완료!`));
        chip.querySelector('.tag-del').onclick = () => {
            chip.remove();
            if(isBadWord) {
                const activeBadWords = Array.from(document.querySelectorAll('#bad_word_container .tag-chip')).map(c => c.getAttribute('data-val'));
                localStorage.setItem('wrtn_magic_banned_words', JSON.stringify(activeBadWords));
            }
        };
        container.appendChild(chip);
    }

    function injectVaultPanel(id, label, targetElement, insertMethod, textElement = null) {
        let existing = document.getElementById(`vault-${id}`);
        if (existing) {
            let isCorrectPos = false;
            if (insertMethod === 'beforebegin' && targetElement.previousElementSibling === existing) isCorrectPos = true;
            if (insertMethod === 'afterend' && targetElement.nextElementSibling === existing) isCorrectPos = true;
            if (isCorrectPos) return;
            existing.remove();
        }
        const wrap = document.createElement('div'); wrap.id = `vault-${id}`; wrap.className = 'h-vault-wrap';

        let html = `
            <div class="h-vault-header" id="vault-head-${id}">✨ ${label} 보관함</div>
            <div class="h-vault-body" id="vault-body-${id}">
                <div class="magic-controls">
                    <select id="sort-${id}" class="sort-select"><option value="time_desc">최신순</option><option value="time_asc">오래된순</option><option value="name_asc">이름순</option></select>
                    <select id="sel-${id}" class="list-select"><option value="">-- 보관함 목록 --</option></select>
                    <input type="text" id="title-${id}" class="magic-input" placeholder="저장할 이름" style="flex:1;">
                    <button class="btn-action btn-save" data-id="${id}">저장</button>
                    <button class="btn-action btn-delete" data-id="${id}">삭제</button>
                </div>
                <textarea id="${id}_txt" class="magic-textarea" placeholder="${label} 내용 (드래그로 높이 조절 가능)"></textarea>
        `;

        if (id === 'keyword') {
            html += `
                <div style="margin-top:10px;">
                    <input type="text" id="keyword_quick_input" class="magic-input" placeholder="키워드 단어 입력 후 Enter ⏎ (정보를 불러올 트리거 단어들)">
                    <div id="keyword_tag_container" class="tag-container" style="margin-top:8px;"></div>
                    <div style="display:flex; gap:6px; margin-top:10px;">
                        <button class="btn-action btn-inject" id="btn_inject_${id}" style="flex:1; margin-bottom:0;">🎯 아래 [열려있는] 찐 노트에 쏘기</button>
                        <button class="btn-action" id="btn_fetch_${id}" style="background:#6366f1; color:white; flex:1; padding: 10px !important; font-size: 13px;">📥 찐 노트 내용만 빨아오기 (역저장)</button>
                    </div>
                </div>
                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #3f3f46;">
                    <div id="kw-cb-toggle" style="color: #fbbf24; font-size: 13px; font-weight: bold; margin-bottom: 8px; cursor: pointer; display: inline-block;">▶ 한 번에 생성할 세트 선택 (클릭하여 열기)</div>
                    <div id="kw-cb-container" style="display: none;">
                        <div id="kw-checkbox-list" class="kw-checkbox-list" title="우측 하단을 잡아끌어 높이를 조절할 수 있습니다"></div>
                        <button id="btn_keyword_macro" class="btn-action" style="background:#ca8a04; color:white; width:100%; padding:12px; font-size:14px;">🚀 체크한 세트 모두 '새 노트'로 일괄 자동생성!</button>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div style="display:flex; gap:6px;">
                    <button class="btn-action btn-inject" id="btn_inject_${id}" style="flex:1; margin-bottom:0;">🎯 아래 빈칸에 이어서 쏘기</button>
                    <button class="btn-action" id="btn_fetch_${id}" style="background:#6366f1; color:white; flex:1; padding: 10px !important; font-size: 13px;">📥 아래 텍스트 내용 빨아오기 (역저장)</button>
                </div>
            `;
        }

        html += `</div>`; wrap.innerHTML = html; targetElement.insertAdjacentElement(insertMethod, wrap);

        const head = wrap.querySelector(`#vault-head-${id}`); const body = wrap.querySelector(`#vault-body-${id}`);
        head.addEventListener('click', () => {
            const isOpen = head.classList.contains('open');
            if (isOpen) { head.classList.remove('open'); body.style.display = 'none'; head.style.borderRadius = '8px'; }
            else { head.classList.add('open'); body.style.display = 'block'; head.style.borderRadius = '8px 8px 0 0'; }
        });

        if (id === 'keyword') {
            const kwToggle = wrap.querySelector('#kw-cb-toggle'); const kwContainer = wrap.querySelector('#kw-cb-container');
            kwToggle.addEventListener('click', () => {
                const isHidden = kwContainer.style.display === 'none'; kwContainer.style.display = isHidden ? 'block' : 'none';
                kwToggle.innerHTML = isHidden ? '▼ 한 번에 생성할 세트 선택 (닫기)' : '▶ 한 번에 생성할 세트 선택 (열기)';
            });
        }

        refreshList(id, wrap); wrap.querySelector(`#sort-${id}`).addEventListener('change', () => refreshList(id, wrap));

        wrap.querySelector(`#sel-${id}`).addEventListener('change', (e) => {
            const title = e.target.value; const prefix = `wrtn_magic_v4_${id}_`;
            const titleEl = wrap.querySelector(`#title-${id}`); const txtEl = wrap.querySelector(`#${id}_txt`);
            if (title) {
                try {
                    const parsedData = JSON.parse(localStorage.getItem(prefix + title));
                    titleEl.value = title; txtEl.value = parsedData.text || '';
                    if (id === 'keyword') {
                        const container = wrap.querySelector('#keyword_tag_container'); container.innerHTML = '';
                        if (parsedData.tags) parsedData.tags.forEach(tag => addTagChip(container, tag));
                    }
                } catch(err) {}
            } else { titleEl.value = ''; txtEl.value = ''; if (id === 'keyword') wrap.querySelector('#keyword_tag_container').innerHTML = ''; }
        });

        wrap.querySelector(`.btn-save[data-id="${id}"]`).addEventListener('click', () => {
            const title = wrap.querySelector(`#title-${id}`).value.trim(); const prefix = `wrtn_magic_v4_${id}_`;
            if (!title) return alert('저장할 이름을 입력해주세요!');
            const textContent = wrap.querySelector(`#${id}_txt`).value;
            const alertsFound = scanTextForBannedWords(textContent);
            if(alertsFound.length > 0) { if(!confirm(`⚠️ [경고] 저장하려는 내용에 크랙 금지어 [${alertsFound.join(', ')}]가 포함되어 있습니다.\n\n이대로 필터를 무시하고 저장할까요?`)) return; }
            if (localStorage.getItem(prefix + title) && !confirm(`'${title}' 항목을 덮어쓰시겠습니까?`)) return;

            const dataToSave = { _timestamp: Date.now(), text: textContent };
            if (id === 'keyword') {
                const tags = []; wrap.querySelectorAll('#keyword_tag_container .tag-chip').forEach(chip => tags.push(chip.getAttribute('data-val'))); dataToSave.tags = tags;
            }
            localStorage.setItem(prefix + title, JSON.stringify(dataToSave)); refreshList(id, wrap); showToast(`'${title}' 저장 완료!`);
        });

        wrap.querySelector(`.btn-delete[data-id="${id}"]`).addEventListener('click', () => {
            const title = wrap.querySelector(`#sel-${id}`).value; const prefix = `wrtn_magic_v4_${id}_`;
            if (!title) return alert('목록에서 삭제할 항목을 먼저 선택해주세요!');
            if (confirm(`정말 '${title}' 항목을 삭제하시겠습니까?`)) {
                localStorage.removeItem(prefix + title);
                wrap.querySelector(`#title-${id}`).value = ''; wrap.querySelector(`#sel-${id}`).value = ''; wrap.querySelector(`#${id}_txt`).value = '';
                if (id === 'keyword') wrap.querySelector('#keyword_tag_container').innerHTML = '';
                refreshList(id, wrap);
            }
        });

        if (id === 'keyword') {
            const keywordQuick = wrap.querySelector('#keyword_quick_input');
            keywordQuick.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault(); const val = this.value.trim();
                    if (val) {
                        const container = wrap.querySelector('#keyword_tag_container'); val.split(' ').forEach(v => { if(v.trim()) addTagChip(container, v.trim()); }); this.value = '';
                    }
                }
            });

            wrap.querySelector(`#btn_inject_${id}`).addEventListener('click', async () => {
                const title = wrap.querySelector(`#sel-${id}`).value; if (!title) return showToast("목록에서 쏠 세트를 선택해주세요!", true);
                const data = JSON.parse(localStorage.getItem(`wrtn_magic_v4_${id}_${title}`)); if (!data) return;
                const { targetArea, targetInput } = getActiveNoteFields();
                if(!targetArea || !targetInput) return showToast('❌ 에러: 열려있는 찐 노트를 찾지 못했습니다.', true);

                if (data.text) injectToReactInput(targetArea, data.text);
                if (data.tags && data.tags.length > 0) {
                    for (let tag of data.tags) {
                        let cleanTag = tag.replace(/^#/, '').trim(); if(!cleanTag) continue;
                        injectToReactInput(targetInput, cleanTag); await new Promise(r => setTimeout(r, 80));
                        targetInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
                        targetInput.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
                        await new Promise(r => setTimeout(r, 180));
                    }
                }
                showToast("✅ 열려있는 노트에 성공적으로 쏘았습니다!");
            });

            wrap.querySelector(`#btn_fetch_${id}`).addEventListener('click', function() {
                const { targetArea, targetInput } = getActiveNoteFields();
                if(!targetArea || !targetInput) return showToast('❌ 에러: 열려있는 찐 노트를 찾지 못했습니다.', true);

                wrap.querySelector(`#${id}_txt`).value = targetArea.value;
                const container = wrap.querySelector('#keyword_tag_container'); container.innerHTML = '';

                const tagWrapper = targetInput.closest('.flex-wrap') || targetInput.parentElement.parentElement;
                let tags = []; if(tagWrapper) tags = tagWrapper.innerText.split('\n').map(t => t.trim());

                tags = [...new Set(tags)].filter(t =>
                    t && t.length > 0 && t !== '×' && t.toLowerCase() !== 'x' &&
                    !/^\d+\s*\/\s*\d+$/.test(t) && !t.includes('단어 입력') && !t.includes('Enter') && !t.includes('키워드 노트') && !t.includes('기본 설정')
                );
                tags.forEach(tag => addTagChip(container, tag)); showToast('📥 찐 노트 내용만 깔끔하게 빨아왔습니다! 저장하세요!');
            });

            wrap.querySelector('#btn_keyword_macro').addEventListener('click', async () => {
                const checkedBoxes = wrap.querySelectorAll('.kw-macro-cb:checked');
                if (checkedBoxes.length === 0) return showToast("체크된 세트가 없습니다!", true);
                const selectedTitles = Array.from(checkedBoxes).map(cb => cb.value);
                const confirmMsg = `[생성 대기 목록]\n- ${selectedTitles.join('\\n- ')}\n\n총 ${selectedTitles.length}개의 키워드 노트를 일괄 생성합니다. 진행하시겠습니까?`;
                if (!confirm(confirmMsg)) return;

                for (let k = 0; k < checkedBoxes.length; k++) {
                    const title = checkedBoxes[k].value; const data = JSON.parse(localStorage.getItem(`wrtn_magic_v4_${id}_${title}`)); if (!data) continue;
                    const tagsToEnter = data.tags || []; const infoText = data.text || "";

                    const wrtnAddBtns = Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null && b.innerText && b.innerText.includes('키워드 노트 추가') && !b.closest('.h-vault-wrap'));
                    if (wrtnAddBtns.length === 0) { showToast(`에러: 추가 버튼이 안보입니다. ('${title}' 중단)`, true); break; }
                    const wrtnAddBtn = wrtnAddBtns[wrtnAddBtns.length - 1];

                    showToast(`[${k+1}/${checkedBoxes.length}] '${title}' 생성 진행 중...`);
                    wrtnAddBtn.scrollIntoView({behavior: "smooth", block: "center"}); await new Promise(r => setTimeout(r, 200));

                    const getChevronButtons = () => Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null && b.querySelector('svg') && !b.textContent.trim() && !b.closest('.h-vault-wrap'));
                    const chevronsBefore = getChevronButtons();
                    wrtnAddBtn.click();

                    let targetChevron = null;
                    for(let j=0; j<30; j++) {
                        await new Promise(r => setTimeout(r, 100)); const chevronsAfter = getChevronButtons();
                        const newChevrons = chevronsAfter.filter(b => !chevronsBefore.includes(b));
                        if(newChevrons.length > 0) { targetChevron = newChevrons[newChevrons.length - 1]; break; }
                    }

                    if(!targetChevron) { const fallback = getChevronButtons(); targetChevron = fallback[fallback.length - 1]; }
                    if(!targetChevron) { showToast(`에러: 화살표를 찾지 못했습니다. ('${title}' 건너뜀)`, true); continue; }

                    targetChevron.click(); await new Promise(r => setTimeout(r, 800));

                    const { targetArea, targetInput } = getActiveNoteFields();
                    if(!targetArea || !targetInput) { showToast(`에러: 입력창이 그려지지 않았습니다. ('${title}' 건너뜀)`, true); continue; }

                    if (infoText) injectToReactInput(targetArea, infoText);
                    if (tagsToEnter.length > 0) {
                        for (let tag of tagsToEnter) {
                            let cleanTag = tag.replace(/^#/, '').trim(); if(!cleanTag) continue;
                            injectToReactInput(targetInput, cleanTag); await new Promise(r => setTimeout(r, 80));
                            targetInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
                            targetInput.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
                            await new Promise(r => setTimeout(r, 180));
                        }
                    }
                    await new Promise(r => setTimeout(r, 500));
                }
                showToast("✅ 선택한 키워드북 일괄 생성 완료!");
            });

        } else {
            wrap.querySelector(`#btn_inject_${id}`).addEventListener('click', function() {
                const textVal = wrap.querySelector(`#${id}_txt`).value; if (!textVal) return alert('입력할 내용이 없습니다!');
                let targetEl = textElement;
                if (targetEl && targetEl.tagName === 'TEXTAREA') { insertTextAtCursor(targetEl, textVal); showToast('✅ 커서 위치에 내용을 쏙 이어서 썼습니다!'); }
                else { showToast('❌ 에러: 아래에서 입력칸을 찾지 못했습니다.', true); }
            });

            wrap.querySelector(`#btn_fetch_${id}`).addEventListener('click', function() {
                let targetEl = textElement;
                if (targetEl && targetEl.tagName === 'TEXTAREA') { wrap.querySelector(`#${id}_txt`).value = targetEl.value; showToast('📥 내용을 성공적으로 빨아왔습니다! 이름 적고 저장하세요!'); }
                else { showToast('❌ 에러: 아래에서 텍스트를 찾지 못했습니다.', true); }
            });
        }
    }

    let isScanning = false;
    const observer = new MutationObserver(() => {
        if(isScanning) return;
        isScanning = true;
        setTimeout(() => {
            const visibleTextareas = Array.from(document.querySelectorAll('textarea')).filter(ta => ta.offsetParent !== null);
            visibleTextareas.forEach(ta => {
                const context = (ta.placeholder || "") + (ta.parentElement?.parentElement?.innerText || "").replace(/\s+/g, '');
                const insertTarget = ta.closest('.flex.flex-col') || ta.parentElement;

                if (context.includes('AI에게지시할내용을자유형식')) { if (!document.getElementById('vault-main')) injectVaultPanel('main', '메인 프롬프트', insertTarget, 'beforebegin', ta); }
                else if (context.includes('스토리의프롤로그를작성')) { if (!document.getElementById('vault-start_setting')) injectVaultPanel('start_setting', '프롤로그 (시작설정)', insertTarget, 'beforebegin', ta); }
                else if (context.includes('시작상황정보를입력')) { if (!document.getElementById('vault-start_situation')) injectVaultPanel('start_situation', '시작 상황', insertTarget, 'beforebegin', ta); }
                else if (context.includes('가이드메시지')) { if (!document.getElementById('vault-start_guide')) injectVaultPanel('start_guide', '플레이 가이드', insertTarget, 'beforebegin', ta); }
                else if (context.includes('구체적인설명을입력해')) { if (!document.getElementById('vault-detail')) injectVaultPanel('detail', '상세 설명', insertTarget, 'beforebegin', ta); }
            });

            const wrtnAddBtns = Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null && b.innerText && b.innerText.includes('키워드 노트 추가') && !b.closest('.h-vault-wrap'));
            if (wrtnAddBtns.length > 0 && !document.getElementById('vault-keyword')) {
                const kwBtn = wrtnAddBtns[wrtnAddBtns.length - 1];
                const descTexts = Array.from(document.querySelectorAll('p, div, span')).filter(el => el.offsetParent !== null && el.textContent && el.textContent.includes('스토리나 사용자 메시지가 특정 키워드를 포함하면') && el.children.length === 0);
                if (descTexts.length > 0) {
                    const descP = descTexts[descTexts.length - 1]; injectVaultPanel('keyword', '키워드북', descP, 'afterend');
                } else {
                    injectVaultPanel('keyword', '키워드북', kwBtn.parentElement.parentElement, 'afterbegin');
                }
            }
            isScanning = false;
        }, 500);
    });

    observer.observe(document.body, { childList: true, subtree: true });

    function resizeImageToBase64(file, callback) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_SIZE = 150;
                let width = img.width; let height = img.height;
                if (width > height) { if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; } }
                else { if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; } }
                canvas.width = width; canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                callback(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function createSidebar() {
        if (document.getElementById('magic-sidebar')) return;
        const sidebar = document.createElement('div');
        sidebar.id = 'magic-sidebar'; sidebar.className = 'magic-sidebar';

        sidebar.innerHTML = `
            <div class="magic-sidebar-header">
                <h2>✨ 오류/문의:호씨나</h2>
                <button id="magic-btn-close-icon" class="magic-btn-close-icon">✖</button>
            </div>

            <div class="toggle-container">
                <span style="font-size: 14px; font-weight: bold; color: #fbbf24;">👁️ 화면 보관함 표시 (ON/OFF)</span>
                <label class="switch">
                    <input type="checkbox" id="vault_toggle_cb">
                    <span class="slider"></span>
                </label>
            </div>

            <div class="magic-accordion-header" data-target="content-fullwidth">🔠 영문/숫자 전각문자 변환기</div>
            <div class="magic-accordion-content" id="content-fullwidth">
                <div class="magic-sub-section">
                    <div style="font-size:11px; color:#a1a1aa; margin-bottom:10px;">※ 이름칸에 들어갈 영어/숫자를 뚱뚱하게 바꿔줍니다. <br><span style="color:#fbbf24;">(입력 후 Enter 키를 누르셔도 변환됩니다!)</span></div>
                    <div class="magic-controls">
                        <input type="text" id="fw_input" class="magic-input" placeholder="여기에 반각 영어/숫자 입력" style="flex: 2;">
                        <button class="btn-action btn-save" id="btn_fullwidth_go" style="background:#8b5cf6;">변환/복사</button>
                    </div>
                </div>
            </div>

            <div class="magic-accordion-header" data-target="content-smartkey">⌨️ 스마트키 (클릭 시 자동 입력)</div>
            <div class="magic-accordion-content" id="content-smartkey">
                <div class="magic-sub-section">
                    <div style="font-size:11px; color:#a1a1aa; margin-bottom:10px;">※ 텍스트를 넣을 <b>입력창을 먼저 클릭</b>한 뒤, 버튼을 누르세요.</div>

                    <div class="smartkey-tabs" id="sidebar-sk-tabs"></div>
                    <div class="smartkey-grid" id="sidebar-sk-grid"></div>

                    <div style="border-top: 1px dashed #52525b; padding-top: 10px; margin-top: 10px;">
                        <div style="font-size:11px; color:#fbbf24; margin-bottom:8px;">[단축어 관리]</div>
                        <div class="magic-controls">
                            <input type="text" id="sk_cat_input" class="magic-input" placeholder="새 주제 (예: 감정)" style="flex:1;">
                            <input type="text" id="sk_item_input" class="magic-input" placeholder="기호/단어" style="flex:1;">
                            <button class="btn-action btn-save" id="btn_sk_add" style="font-size:11px;">추가</button>
                        </div>
                        <div class="magic-controls">
                            <select id="sk_cat_select" class="list-select"><option value="">-- 카테고리 선택 --</option></select>
                            <button class="btn-action btn-delete" id="btn_sk_cat_del" style="font-size:11px; padding:6px;">이 분류 삭제</button>
                        </div>
                        <div id="sk_item_container" class="tag-container" style="margin-top:8px; max-height:150px; overflow-y:auto;"></div>
                    </div>
                </div>
            </div>

            <div class="magic-accordion-header" data-target="content-wiki">📚 세계관 & 캐릭터 통합 도감</div>
            <div class="magic-accordion-content" id="content-wiki" style="padding-top: 0;">
                <div class="wiki-tabs">
                    <div id="tab_char" class="wiki-tab active">👤 캐릭터 관리</div>
                    <div id="tab_world" class="wiki-tab">🌍 세계관 관리</div>
                </div>

                <div id="view_char" style="display:block;">
                    <div class="magic-controls">
                        <select id="char_select" class="list-select"><option value="">-- 저장된 캐릭터 --</option></select>
                        <button class="btn-action btn-delete" id="btn_char_del" style="font-size:11px; padding:6px;">삭제</button>
                    </div>
                    <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                        <div id="char_img_box" class="char-img-box">
                           <span style="font-size: 11px; color: #a1a1aa; text-align: center; pointer-events: none;">사진<br>등록</span>
                           <img id="char_img_preview" class="char-img-preview">
                           <input type="file" id="char_img_file" accept="image/*" style="display:none;">
                        </div>
                        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                            <input type="text" id="char_name" class="magic-input" placeholder="이름 (필수)" style="margin-bottom: 5px;">
                            <div style="display: flex; gap: 5px; margin-bottom: 5px;">
                                <input type="text" id="char_age" class="magic-input" placeholder="나이" style="flex:1;">
                                <input type="text" id="char_height" class="magic-input" placeholder="키" style="flex:1;">
                            </div>
                            <select id="char_world_link" class="list-select" style="padding: 6px;"><option value="">-- 연동 세계관 없음 --</option></select>
                        </div>
                    </div>
                    <div id="char_world_preview" style="display:none; font-size: 11px; color: #a1a1aa; background: #27272a; padding: 8px; border-radius: 4px; margin-bottom: 8px; max-height: 60px; overflow-y: auto; border-left: 2px solid #3b82f6;"></div>
                    <textarea id="char_content" class="magic-textarea" style="height: 120px;" placeholder="상세 설정, 외양 태그, 성격 등 기입..."></textarea>

                    <div style="display:flex; gap:6px;">
                        <button class="btn-action btn-save" id="btn_char_save" style="flex:1; background:#ca8a04;">캐릭터 도감 저장</button>
                        <button class="btn-action btn-inject"id="btn_char_inject"style="display:none;">🎯 이력서 쏘기</button>
                    </div>
                </div>

                <div id="view_world" style="display:none;">
                    <div class="magic-controls">
                        <select id="world_select" class="list-select"><option value="">-- 저장된 세계관 --</option></select>
                        <button class="btn-action btn-delete" id="btn_world_del" style="font-size:11px; padding:6px;">삭제</button>
                    </div>
                    <input type="text" id="world_title" class="magic-input" placeholder="세계관 제목 (필수)" style="margin-bottom:8px; width:100%; box-sizing:border-box;">
                    <textarea id="world_content" class="magic-textarea" style="height: 180px;" placeholder="디스토피아 규칙, 타임라인, 소속 단체 등을 기록하세요..."></textarea>
                    <button class="btn-action btn-save" id="btn_world_save" style="width:100%; background:#ca8a04;">세계관 저장</button>
                </div>
            </div>

            <div class="magic-accordion-header" data-target="content-notepad">📝 퀵 자유 메모장 (오토세이브+슬롯 보관)</div>
            <div class="magic-accordion-content" id="content-notepad">
                <div class="magic-sub-section">
                    <div style="font-size:11px; color:#a1a1aa; margin-bottom:8px;">※ 현재 작성 내용은 자동 세이브되며, 제목을 지어 슬롯으로 백업 저장할 수도 있습니다.</div>
                    <div class="magic-controls">
                        <select id="notepad_select" class="list-select"><option value="">-- 보관된 메모 목록 --</option></select>
                        <button class="btn-action btn-delete" id="btn_notepad_del" style="font-size:11px; padding:6px;">메모 파괴</button>
                    </div>
                    <div class="magic-controls">
                        <input type="text" id="notepad_title" class="magic-input" placeholder="메모 슬롯 제목 기입" style="flex:1;">
                        <button class="btn-action btn-save" id="btn_notepad_save" style="background:#059669;">슬롯 저장</button>
                    </div>
                    <textarea id="notepad_core" class="magic-textarea" style="height:220px;" placeholder="임시 텍스트나 발상을 자유롭게 낙서하세요..."></textarea>
                </div>
            </div>

            <div class="magic-accordion-header" data-target="content-banned">⚠️ 크랙 금지어 지뢰 탐지기</div>
            <div class="magic-accordion-content" id="content-banned">
                <div class="magic-sub-section">
                    <div style="font-size:11px; color:#a1a1aa; margin-bottom:10px;">※ 금지어를 미리 등록해두세요. <br>※ <b>단어>바꿀단어</b> 형식으로 입력하면 스캔 시 즉석에서 바꿀 수 있습니다. (예: 성욕>욕구)</div>
                    <input type="text" id="bad_word_input" class="magic-input" placeholder="금지어 입력 후 Enter (예: 성욕>욕망)">
                    <div id="bad_word_container" class="tag-container" style="margin-top:8px; border-color: #ef4444;"></div>

                    <button class="btn-action" id="btn_check_all_fields" style="background:#e11d48; color:white; width:100%; margin-top:10px; padding:10px !important; font-size:13px;">
                        🔍 현재 화면 전체 금지어 원클릭 스캔
                    </button>
                </div>
            </div>

            <div class="magic-accordion-header" data-target="content-img">📸 이미지 컨버터 (EXIF 삭제)</div>
            <div class="magic-accordion-content" id="content-img">
                <div class="magic-sub-section">
                    <div style="display:flex; gap:6px; margin-bottom:5px;">
                        <label class="custom-file-upload"><input type="file" id="h_img_input" accept="image/*" multiple>📁 사진 선택</label>
                        <label class="custom-file-upload"><input type="file" id="h_folder_input" accept="image/*" webkitdirectory directory multiple>📂 폴더 통째로</label>
                    </div>
                    <div id="h_img_status" style="font-size:12px; color:#10b981; margin-bottom:10px; font-weight:bold;">현재 선택안됨</div>
                    <div class="magic-controls">
                        <select id="h_img_fmt" class="list-select"><option value="webp">WebP 변환</option><option value="png">PNG 변환</option><option value="jpeg">JPG 변환</option></select>
                        <input type="number" id="h_img_q" class="magic-input" placeholder="품질" value="80" style="flex: 0.5;">
                    </div>
                    <div class="magic-controls">
                        <select id="h_img_scale" class="list-select"><option value="1">1x (원본)</option><option value="1.5">1.5x (확대)</option><option value="2">2x (뻥튀기)</option></select>
                        <button class="btn-action btn-save" id="btn_convert_go" style="flex:1;">변환/저장</button>
                    </div>
                </div>
            </div>
            <div class="magic-accordion-header" data-target="content-backup">💾 전체 데이터 백업 / 복원</div>
            <div class="magic-accordion-content" id="content-backup">
                <div class="magic-sub-section">
                    <div style="font-size:11px; color:#a1a1aa; margin-bottom:10px;">※ 화면에 띄워진 보관함에 저장한 모든 데이터가 파일 하나로 백업됩니다.</div>
                    <div class="magic-controls">
                        <button class="btn-action btn-save" id="btn_backup_export" style="flex:1;">백업 (다운로드)</button>
                        <button class="btn-action btn-delete" id="btn_backup_import" style="flex:1; background:#ca8a04;">복원 (불러오기)</button>
                    </div>
                    <input type="file" id="h_backup_file" accept=".json" style="display:none;">
                </div>
            </div>
            <button id="magic-btn-close-bottom" class="btn-close-bottom">닫기</button>
        `;
        document.body.appendChild(sidebar);

        document.querySelectorAll('.magic-sidebar .magic-accordion-header').forEach(header => {
            header.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const targetContent = document.getElementById(targetId);
                const isActive = this.classList.contains('active');
                document.querySelectorAll('.magic-sidebar .magic-accordion-content').forEach(c => c.style.display = 'none');
                document.querySelectorAll('.magic-sidebar .magic-accordion-header').forEach(h => h.classList.remove('active'));
                if (!isActive) { this.classList.add('active'); targetContent.style.display = 'block'; }
            });
        });

        const closeSidebar = () => { const sb = document.getElementById('magic-sidebar'); if(sb) sb.classList.remove('open'); };
        document.getElementById('magic-btn-close-icon').addEventListener('click', closeSidebar);
        document.getElementById('magic-btn-close-bottom').addEventListener('click', closeSidebar);

        const vaultToggle = document.getElementById('vault_toggle_cb');
        if (vaultToggle) {
            vaultToggle.checked = isVaultVisible;
            vaultToggle.addEventListener('change', (e) => {
                isVaultVisible = e.target.checked; localStorage.setItem('wrtn_magic_vault_visible', isVaultVisible);
                if (isVaultVisible) document.body.classList.remove('hide-vaults'); else document.body.classList.add('hide-vaults');
            });
        }

        document.getElementById('tab_char').onclick = () => {
            document.getElementById('tab_char').classList.add('active'); document.getElementById('tab_world').classList.remove('active');
            document.getElementById('view_char').style.display = 'block'; document.getElementById('view_world').style.display = 'none';
        };
        document.getElementById('tab_world').onclick = () => {
            document.getElementById('tab_world').classList.add('active'); document.getElementById('tab_char').classList.remove('active');
            document.getElementById('view_world').style.display = 'block'; document.getElementById('view_char').style.display = 'none';
        };

        const worldSelect = document.getElementById('world_select'); const worldTitle = document.getElementById('world_title'); const worldContent = document.getElementById('world_content');
        const charSelect = document.getElementById('char_select'); const charTitle = document.getElementById('char_name'); // char_name으로 통합
        const charAge = document.getElementById('char_age'); const charHeight = document.getElementById('char_height');
        const charWorldLink = document.getElementById('char_world_link'); const charWorldPreview = document.getElementById('char_world_preview');
        const charContent = document.getElementById('char_content');
        const charImgBox = document.getElementById('char_img_box'); const charImgFile = document.getElementById('char_img_file'); const charImgPreview = document.getElementById('char_img_preview');

        const refreshWikiLists = () => {
            const curW = worldSelect.value; const curC = charSelect.value; const curL = charWorldLink.value;
            worldSelect.innerHTML = '<option value="">-- 저장된 세계관 --</option>';
            charSelect.innerHTML = '<option value="">-- 저장된 캐릭터 --</option>';
            charWorldLink.innerHTML = '<option value="">-- 연동 세계관 없음 --</option>';

            let worlds = []; let chars = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('wrtn_magic_world_')) worlds.push(key.replace('wrtn_magic_world_', ''));
                if (key.startsWith('wrtn_magic_char_')) chars.push(key.replace('wrtn_magic_char_', ''));
            }
            worlds.sort().forEach(w => {
                const opt1 = document.createElement('option'); opt1.value = w; opt1.textContent = w; worldSelect.appendChild(opt1);
                const opt2 = document.createElement('option'); opt2.value = w; opt2.textContent = w; charWorldLink.appendChild(opt2);
            });
            chars.sort().forEach(c => { const opt = document.createElement('option'); opt.value = c; opt.textContent = c; charSelect.appendChild(opt); });

            if (curW && worlds.includes(curW)) worldSelect.value = curW;
            if (curC && chars.includes(curC)) charSelect.value = curC;
            if (curL && worlds.includes(curL)) charWorldLink.value = curL;
        };

        worldSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if(val) { worldTitle.value = val; worldContent.value = localStorage.getItem('wrtn_magic_world_' + val) || ''; }
            else { worldTitle.value = ''; worldContent.value = ''; }
        });
        document.getElementById('btn_world_save').onclick = () => {
            const title = worldTitle.value.trim(); if(!title) return alert('세계관 제목을 입력하세요!');
            localStorage.setItem('wrtn_magic_world_' + title, worldContent.value);
            refreshWikiLists(); worldSelect.value = title; showToast('🌍 세계관 도감 저장 완료!');
        };
        document.getElementById('btn_world_del').onclick = () => {
            const sel = worldSelect.value; if(!sel) return alert('삭제할 세계관 항목을 선택하세요.');
            if(confirm(`세계관 [ ${sel} ] 설정을 완전히 제거할까요?`)) {
                localStorage.removeItem('wrtn_magic_world_' + sel);
                worldTitle.value = ''; worldContent.value = ''; worldSelect.value = '';
                refreshWikiLists(); showToast('세계관 제거 완료', true);
            }
        };

        let currentLoadedImg = "";
        charImgBox.onclick = () => charImgFile.click();
        charImgFile.onchange = (e) => {
            const file = e.target.files[0]; if(!file) return;
            resizeImageToBase64(file, (base64) => {
                currentLoadedImg = base64; charImgPreview.src = base64; charImgPreview.style.display = 'block';
            });
        };

        charWorldLink.addEventListener('change', (e) => {
            const val = e.target.value;
            if(val) {
                const text = localStorage.getItem('wrtn_magic_world_' + val) || '';
                charWorldPreview.textContent = text ? (text.length > 60 ? text.substring(0, 60) + '...' : text) : '세계관 내용이 비어있습니다.';
                charWorldPreview.style.display = 'block';
            } else { charWorldPreview.style.display = 'none'; }
        });

        charSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if(val) {
                try {
                    const data = JSON.parse(localStorage.getItem('wrtn_magic_char_' + val) || '{}');
                    charTitle.value = data.name || val; charAge.value = data.age || ''; charHeight.value = data.height || '';
                    charContent.value = data.content || ''; charWorldLink.value = data.worldLink || '';
                    if(data.image) { currentLoadedImg = data.image; charImgPreview.src = data.image; charImgPreview.style.display = 'block'; }
                    else { currentLoadedImg = ""; charImgPreview.style.display = 'none'; }
                    charWorldLink.dispatchEvent(new Event('change')); // 세계관 프리뷰 업데이트
                } catch(err) {}
            } else {
                charTitle.value = ''; charAge.value = ''; charHeight.value = ''; charContent.value = ''; charWorldLink.value = '';
                currentLoadedImg = ""; charImgPreview.style.display = 'none'; charWorldPreview.style.display = 'none';
            }
        });

        document.getElementById('btn_char_save').onclick = () => {
            const name = charTitle.value.trim(); if(!name) return alert('캐릭터 이름을 입력하세요!');
            const charData = { name: name, age: charAge.value, height: charHeight.value, content: charContent.value, worldLink: charWorldLink.value, image: currentLoadedImg };
            localStorage.setItem('wrtn_magic_char_' + name, JSON.stringify(charData));
            refreshWikiLists(); charSelect.value = name; showToast('👤 캐릭터 프로필 저장 완료!');
        };

        document.getElementById('btn_char_del').onclick = () => {
            const sel = charSelect.value; if(!sel) return alert('삭제할 캐릭터를 선택하세요.');
            if(confirm(`캐릭터 [ ${sel} ] 설정을 도감에서 제거할까요?`)) {
                localStorage.removeItem('wrtn_magic_char_' + sel);
                charSelect.value = ''; charSelect.dispatchEvent(new Event('change'));
                refreshWikiLists(); showToast('캐릭터 소멸 완료', true);
            }
        };

        document.getElementById('btn_char_inject').onclick = () => {
            const { targetArea } = getActiveNoteFields();
            if(!targetArea) return showToast("❌ 에러: 이력서를 쏠 텍스트칸을 한 번 클릭해두세요.", true);

            const name = charTitle.value.trim(); const age = charAge.value.trim(); const height = charHeight.value.trim();
            const world = charWorldLink.value; const content = charContent.value.trim();
            if(!name) return showToast("❌ 이름이 입력되지 않았습니다.", true);

            let resumeText = `[이름: ${name}]\n`;
            if(age) resumeText += `[나이: ${age}]\n`;
            if(height) resumeText += `[신장: ${height}]\n`;

            if(world) {
                const worldText = localStorage.getItem('wrtn_magic_world_' + world) || '';
                if(worldText) resumeText += `\n[소속 세계관: ${world}]\n${worldText}\n`;
            }
            if(content) resumeText += `\n[상세 설정]\n${content}\n`;

            insertTextAtCursor(targetArea, resumeText);
            showToast("🎯 이력서 및 세계관 연동 주입 성공!");
        };

        refreshWikiLists();


        const notepadCore = document.getElementById('notepad_core');
        const notepadSelect = document.getElementById('notepad_select');
        const notepadTitle = document.getElementById('notepad_title');

        const refreshNotepadList = () => {
            if(!notepadSelect) return; const currentSel = notepadSelect.value;
            notepadSelect.innerHTML = '<option value="">-- 보관된 메모 목록 --</option>';
            let notes = [];
            for(let i=0; i<localStorage.length; i++) {
                const key = localStorage.key(i);
                if(key.startsWith('wrtn_magic_notepad_item_')) notes.push(key.replace('wrtn_magic_notepad_item_', ''));
            }
            notes.sort().forEach(n => { const opt = document.createElement('option'); opt.value = n; opt.textContent = n; notepadSelect.appendChild(opt); });
            if(currentSel && notes.includes(currentSel)) notepadSelect.value = currentSel;
        };

        if(notepadCore) {
            notepadCore.value = localStorage.getItem('wrtn_magic_notepad_current') || '';
            notepadCore.addEventListener('input', (e) => { localStorage.setItem('wrtn_magic_notepad_current', e.target.value); });
        }

        notepadSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if(val) {
                notepadTitle.value = val; const txt = localStorage.getItem('wrtn_magic_notepad_item_' + val) || '';
                notepadCore.value = txt; localStorage.setItem('wrtn_magic_notepad_current', txt);
            } else { notepadTitle.value = ''; notepadCore.value = ''; }
        });

        document.getElementById('btn_notepad_save').onclick = () => {
            const title = notepadTitle.value.trim(); if(!title) return alert('메모 슬롯 제목을 작성해 주세요!');
            localStorage.setItem('wrtn_magic_notepad_item_' + title, notepadCore.value);
            refreshNotepadList(); notepadSelect.value = title; showToast('📝 메모 슬롯 세이브 완료!');
        };

        document.getElementById('btn_notepad_del').onclick = () => {
            const sel = notepadSelect.value; if(!sel) return alert('목록에서 삭제할 슬롯을 지정해 주세요.');
            if(confirm(`메모 슬롯 [ ${sel} ] 데이터를 제거할까요?`)) {
                localStorage.removeItem('wrtn_magic_notepad_item_' + sel);
                notepadTitle.value = ''; notepadCore.value = ''; notepadSelect.value = '';
                refreshNotepadList(); showToast('메모 슬롯 소멸 완료', true);
            }
        };
        refreshNotepadList();


        const skCatSelect = document.getElementById('sk_cat_select');
        const skItemContainer = document.getElementById('sk_item_container');
        const tabsContainer = document.getElementById('sidebar-sk-tabs');
        const gridContainer = document.getElementById('sidebar-sk-grid');

        const refreshSidebarSmartKeyUI = () => {
            const skData = getSmartKeyData(); const categories = Object.keys(skData);
            tabsContainer.innerHTML = '';
            let activeCat = localStorage.getItem('wrtn_magic_sk_active_cat');
            if (!categories.includes(activeCat)) activeCat = categories[0];

            const renderGrid = (cat) => {
                gridContainer.innerHTML = ''; const items = skData[cat] || [];
                if(items.length === 0) { gridContainer.innerHTML = `<span style="font-size:12px; color:#a1a1aa; padding:10px;">비어있습니다.</span>`; return; }
                items.forEach(item => {
                    const btn = document.createElement('button'); btn.className = 'smartkey-item-btn'; btn.textContent = item;
                    btn.onmousedown = (e) => e.preventDefault();
                    btn.onclick = () => {
                        if(!lastFocusedInput) return showToast("💡 주입할 텍스트칸을 먼저 클릭해주세요!", true);
                        insertTextAtCursor(lastFocusedInput, item);
                    };
                    gridContainer.appendChild(btn);
                });
            };

            categories.forEach((cat) => {
                const tab = document.createElement('div'); tab.className = `smartkey-tab ${cat === activeCat ? 'active' : ''}`; tab.textContent = cat;
                tab.onclick = () => { localStorage.setItem('wrtn_magic_sk_active_cat', cat); refreshSidebarSmartKeyUI(); }; tabsContainer.appendChild(tab);
            });
            if(activeCat) renderGrid(activeCat);

            const currentSelected = skCatSelect.value; skCatSelect.innerHTML = '<option value="">-- 카테고리 선택 --</option>';
            categories.forEach(cat => { const opt = document.createElement('option'); opt.value = cat; opt.textContent = cat; skCatSelect.appendChild(opt); });

            if (currentSelected && skData[currentSelected]) {
                skCatSelect.value = currentSelected; skItemContainer.innerHTML = '';
                skData[currentSelected].forEach(item => {
                    const chip = document.createElement('div'); chip.className = 'tag-chip';
                    chip.innerHTML = `<span class="tag-text">${item}</span><span class="tag-del">×</span>`;
                    chip.querySelector('.tag-del').onclick = () => {
                        skData[currentSelected] = skData[currentSelected].filter(i => i !== item);
                        saveSmartKeyData(skData); refreshSidebarSmartKeyUI();
                    };
                    skItemContainer.appendChild(chip);
                });
            } else { skItemContainer.innerHTML = ''; }
        };

        skCatSelect.addEventListener('change', refreshSidebarSmartKeyUI);

        document.getElementById('btn_sk_add').onclick = () => {
            const catInput = document.getElementById('sk_cat_input').value.trim(); const itemInput = document.getElementById('sk_item_input').value.trim();
            const finalCat = catInput || skCatSelect.value; if (!finalCat || !itemInput) return alert('분류명과 단축문자 조각을 적어주세요!');
            const skData = getSmartKeyData(); if (!skData[finalCat]) skData[finalCat] = [];
            if (!skData[finalCat].includes(itemInput)) skData[finalCat].push(itemInput);
            saveSmartKeyData(skData); document.getElementById('sk_cat_input').value = ''; document.getElementById('sk_item_input').value = '';
            skCatSelect.value = finalCat; refreshSidebarSmartKeyUI(); showToast('⌨️ 단축어 추가 완료!');
        };

        document.getElementById('btn_sk_cat_del').onclick = () => {
            const selectedCat = skCatSelect.value; if(!selectedCat) return alert('날려버릴 카테고리를 골라주세요.');
            if(confirm(`'${selectedCat}' 분류군과 내부 단축어들을 통째로 파괴할까요?`)) {
                const skData = getSmartKeyData(); delete skData[selectedCat]; saveSmartKeyData(skData);
                skCatSelect.value = ''; refreshSidebarSmartKeyUI(); showToast('분류 삭제 완료', true);
            }
        };
        refreshSidebarSmartKeyUI();


        const fwInput = document.getElementById('fw_input');
        const convertFullWidth = () => {
            if(!fwInput.value) return showToast('먼저 텍스트를 입력해주세요!', true);
            const fwText = fwInput.value.replace(/[!-~]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xFEE0)).replace(/ /g, '　');
            fwInput.value = fwText; navigator.clipboard.writeText(fwText).then(() => showToast('🔠 전각 변환 & 클립보드 복사 완료!'));
        };
        document.getElementById('btn_fullwidth_go').addEventListener('click', convertFullWidth);
        fwInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); convertFullWidth(); } });

        const badWordInput = document.getElementById('bad_word_input');
        const badWordContainer = document.getElementById('bad_word_container');
        getBannedWords().forEach(w => addTagChip(badWordContainer, w, true));

        badWordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault(); const val = this.value.trim();
                if (val) {
                    const list = getBannedWords();
                    if(!list.includes(val)) {
                        list.push(val); localStorage.setItem('wrtn_magic_banned_words', JSON.stringify(list)); addTagChip(badWordContainer, val, true);
                    }
                    this.value = '';
                }
            }
        });

        document.getElementById('btn_backup_export').onclick = () => {
            const dump = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('wrtn_magic_')) dump[key] = localStorage.getItem(key);
            }
            const blob = new Blob([JSON.stringify(dump, null, 2)], {type: 'application/json'});
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            a.download = `CRACK_Prompt_Backup.json`; a.click();
        };

        const fileImport = document.getElementById('h_backup_file');
        document.getElementById('btn_backup_import').onclick = () => fileImport.click();
        fileImport.onchange = (e) => {
            const file = e.target.files[0]; if(!file) return;
            const reader = new FileReader();
            reader.onload = (evt) => {
                try {
                    const data = JSON.parse(evt.target.result);
                    for(const key in data) localStorage.setItem(key, data[key]);
                    alert("복원 완료! 페이지를 새로고침(F5) 해주세요."); location.reload();
                } catch(err) { alert('파일 오류'); }
            }; reader.readAsText(file);
        };
    }

    function createButton() {
        if (document.getElementById('magic-btn-forced')) return;
        const btn = document.createElement('div');
        btn.id = 'magic-btn-forced'; btn.className = 'magic-btn-forced'; btn.innerHTML = '✨';
        btn.onclick = () => { createSidebar(); document.getElementById('magic-sidebar').classList.add('open'); };
        document.body.appendChild(btn);
    }

    window.addEventListener('load', createButton);
    setInterval(createButton, 3000);
})();