// Bhaktirangam – Global Sanatan Digital Library Core Application
window.BhaktiApp = (function () {
    const STORAGE_KEY_CUSTOM = "bhaktirangam_custom_records_v1";
    const STORAGE_KEY_BOOKMARKS = "bhaktirangam_bookmarks_v1";
    const PAGE_SIZE = 5;

    let allRecords = [];
    let bookmarks = [];
    let state = {
        view: "home", // 'home' | 'section' | 'search'
        domain: "all",
        subcategory: "all",
        keyword: "",
        verifiedOnly: true,
        hasAudio: false,
        hasCommentary: false,
        page: 1
    };

    function escapeHtml(str) {
        if (!str) return "Not Applicable";
        return str
            .toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function loadDatabase() {
        const base = [
            ...(window.BHAKTI_DB_PART1 || []),
            ...(window.BHAKTI_DB_PART2 || []),
            ...(window.BHAKTI_DB_PART3 || []),
            ...(window.BHAKTI_DB_PART4 || []),
            ...(window.BHAKTI_DB_V2_PART1 || []),
            ...(window.BHAKTI_DB_V2_PART2 || []),
            ...(window.BHAKTI_DB_V2_PART3 || [])
        ];
        let custom = [];
        try {
            custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM) || "[]");
        } catch (e) {
            custom = [];
        }
        allRecords = [...base, ...custom];

        try {
            bookmarks = JSON.parse(localStorage.getItem(STORAGE_KEY_BOOKMARKS) || "[]");
        } catch (e) {
            bookmarks = [];
        }
    }

    function saveCustomRecord(entry) {
        let custom = [];
        try {
            custom = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM) || "[]");
        } catch (e) {
            custom = [];
        }
        custom.unshift(entry);
        localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(custom));
        loadDatabase();
        renderNavigation();
        renderView();
    }

    function toggleBookmark(id) {
        const idx = bookmarks.indexOf(id);
        if (idx === -1) bookmarks.push(id);
        else bookmarks.splice(idx, 1);
        localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(bookmarks));
        updateBookmarkCount();
        renderView();
        renderBookmarksDrawer();
    }

    function updateBookmarkCount() {
        const el = document.getElementById("bookmarkCount");
        if (el) el.textContent = bookmarks.length;
    }

    function renderNavigation() {
        const navList = document.getElementById("primaryNavList");
        const treeEl = document.getElementById("catalogTree");
        if (!navList || !treeEl) return;

        const lang = window.BhaktiI18n.currentLang;
        const getTitle = (d) => lang === "en" ? d.titleEn : (lang === "sa" ? d.titleSa : d.titleHi);

        navList.innerHTML = `
            <li><button class="nav-item-btn ${state.view === 'home' ? 'active' : ''}" onclick="BhaktiApp.goHome()">🏠 मुख्य पृष्ठ</button></li>
            ${window.BHAKTI_TAXONOMY.map(d => `
                <li>
                    <button class="nav-item-btn ${state.domain === d.id && state.view === 'section' ? 'active' : ''}"
                            onclick="BhaktiApp.navigateToSection('${d.id}')">
                        ${d.number}. ${escapeHtml(getTitle(d))}
                    </button>
                </li>
            `).join("")}
        `;

        treeEl.innerHTML = window.BHAKTI_TAXONOMY.map(d => {
            const count = allRecords.filter(r => r.domain === d.id).length;
            return `
                <button class="catalog-tree-item ${state.domain === d.id && state.view === 'section' ? 'active' : ''}"
                        onclick="BhaktiApp.navigateToSection('${d.id}')">
                    <span>${d.number}. ${escapeHtml(getTitle(d))}</span>
                    <span class="count-pill">${count}</span>
                </button>
            `;
        }).join("");
    }

    function renderHeroStats() {
        const grid = document.getElementById("heroStatsGrid");
        if (!grid) return;
        const verifiedCount = allRecords.filter(r => r.verificationStatus === "verified").length;
        grid.innerHTML = `
            <div class="stat-box"><span class="stat-num">13</span><span class="stat-lbl">मुख्य शास्त्र क्षेत्र (Core Domains)</span></div>
            <div class="stat-box"><span class="stat-num">${allRecords.length}</span><span class="stat-lbl">प्रमाणित प्रविष्टियाँ (Verified Entries)</span></div>
            <div class="stat-box"><span class="stat-num">14-बिन्दु</span><span class="stat-lbl">मानक शास्त्रीय संरचना (Standard Schema)</span></div>
            <div class="stat-box"><span class="stat-num">3 भाषाएँ</span><span class="stat-lbl">हिन्दी • संस्कृतम् • English</span></div>
        `;
    }

    function renderScriptureCard(rec) {
        const isBookmarked = bookmarks.includes(rec.id);
        const statusLabel = rec.verificationStatus === "verified"
            ? `<span class="status-chip status-verified">✓ प्रमाणित मूल पाठ (Verified)</span>`
            : `<span class="status-chip status-partial">⏳ सत्यापन प्रक्रियाधीन (Pending Verification)</span>`;

        return `
            <article class="scripture-card" id="rec-${escapeHtml(rec.id)}">
                <div class="card-top-meta">
                    <div>
                        <span class="scripture-badge">1. ${escapeHtml(rec.scriptureName)}</span>
                        ${statusLabel}
                        <div style="font-size:0.82rem; color:var(--text-muted); margin-top:6px;">
                            <strong>2. संस्करण एवं स्रोत:</strong> ${escapeHtml(rec.editionSource)} &nbsp;|&nbsp;
                            <strong>3. सन्दर्भ:</strong> ${escapeHtml(rec.referenceNumber)}
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="btn-outline btn-sm" onclick="BhaktiApp.playRecord('${escapeHtml(rec.id)}')">🔊 सुनें (Audio)</button>
                        <button class="btn-outline btn-sm" onclick="BhaktiApp.toggleBookmark('${escapeHtml(rec.id)}')">
                            ${isBookmarked ? "🔖 सहेजा गया" : "📑 सहेजें"}
                        </button>
                    </div>
                </div>

                ${rec.rishiDevataChhanda ? `<div class="rishi-bar">📜 ${escapeHtml(rec.rishiDevataChhanda)}</div>` : ""}

                <div class="sanskrit-box">
                    <span class="field-label">4. मूल संस्कृत पाठ (Original Sanskrit Text)</span>
                    <p class="sanskrit-original">${escapeHtml(rec.sanskritText)}</p>
                    <span class="field-label">5. लिप्यन्तरण (IAST Transliteration)</span>
                    <p class="sanskrit-iast">${escapeHtml(rec.transliteration)}</p>
                </div>

                <div class="standard-grid">
                    <div class="field-block">
                        <span class="field-label">6. पदच्छेद (Padaccheda)</span>
                        <p class="field-value">${escapeHtml(rec.padaccheda)}</p>
                    </div>
                    <div class="field-block">
                        <span class="field-label">7. अन्वय (Anvaya)</span>
                        <p class="field-value">${escapeHtml(rec.anvaya)}</p>
                    </div>
                </div>

                <div class="field-block field-full">
                    <span class="field-label">8. शब्दार्थ (Word-by-Word Meaning)</span>
                    <p class="field-value">${escapeHtml(rec.wordMeanings)}</p>
                </div>

                <div class="field-block field-full" style="background: var(--bg-accent-soft);">
                    <span class="field-label">9. सरल हिन्दी अर्थ (Simple Hindi Meaning)</span>
                    <p class="field-value" style="font-weight: 500;">${escapeHtml(rec.hindiMeaning)}</p>
                </div>

                <div class="field-block field-full">
                    <span class="field-label">10. विस्तृत भावार्थ (Detailed Bhavartha)</span>
                    <p class="field-value">${escapeHtml(rec.detailedBhavartha)}</p>
                </div>

                <div class="standard-grid">
                    <div class="field-block">
                        <span class="field-label">11. दार्शनिक व्याख्या एवं आचार्य मत (Philosophical Commentary)</span>
                        <p class="field-value">${escapeHtml(rec.philosophicalCommentary)}</p>
                    </div>
                    <div class="field-block">
                        <span class="field-label">12. अंग्रेजी अनुवाद (English Translation)</span>
                        <p class="field-value">${escapeHtml(rec.englishTranslation)}</p>
                    </div>
                </div>

                <div class="standard-grid" style="margin-bottom:0;">
                    <div class="field-block">
                        <span class="field-label">13. उच्चारण / स्वर निर्देश (Audio & Pronunciation)</span>
                        <p class="field-value">${escapeHtml(rec.audioNotes)}</p>
                    </div>
                    <div class="field-block">
                        <span class="field-label">14. सन्दर्भ एवं पाठभेद टिप्पणी (References & Textual Notes)</span>
                        <p class="field-value">${escapeHtml(rec.referencesNotes)}</p>
                    </div>
                </div>
            </article>
        `;
    }

    function renderHomeDirectory() {
        const lang = window.BhaktiI18n.currentLang;
        const getTitle = (d) => lang === "en" ? d.titleEn : (lang === "sa" ? d.titleSa : d.titleHi);

        const cardsHtml = window.BHAKTI_TAXONOMY.map(d => {
            const count = allRecords.filter(r => r.domain === d.id).length;
            return `
                <div class="domain-card" onclick="BhaktiApp.navigateToSection('${d.id}')">
                    <div class="domain-card-head">
                        <span class="domain-num">${d.number}</span>
                        <span class="count-pill">${count} प्रमाणित पाठ</span>
                    </div>
                    <h3>${escapeHtml(getTitle(d))}</h3>
                    <p>${escapeHtml(d.description)}</p>
                    <div class="domain-topics"><strong>उपवर्ग:</strong> ${d.subcategories.map(s => s.label.split("(")[0].trim()).slice(0, 4).join(" • ")}...</div>
                </div>
            `;
        }).join("");

        const featured = allRecords.slice(0, 3).map(renderScriptureCard).join("");

        return `
            <h3 style="font-family:var(--font-serif); color:var(--brand-primary); margin-top:0;">सम्पूर्ण सनातन ज्ञान-क्षेत्र (13-Domain Library Directory)</h3>
            <div class="domain-grid">${cardsHtml}</div>
            <h3 style="font-family:var(--font-serif); color:var(--brand-primary);">चयनित प्रमाणित शास्त्र पाठ (Featured Authentic Entries)</h3>
            ${featured}
        `;
    }

    function renderView() {
        const hero = document.getElementById("homeHero");
        const secHeader = document.getElementById("sectionHeader");
        const container = document.getElementById("recordsContainer");
        const pagBar = document.getElementById("paginationBar");

        renderHeroStats();

        if (state.view === "home") {
            hero.classList.remove("hidden");
            secHeader.classList.add("hidden");
            pagBar.innerHTML = "";
            container.innerHTML = renderHomeDirectory();
            return;
        }

        hero.classList.add("hidden");
        secHeader.classList.remove("hidden");

        const filtered = window.BhaktiSearch.queryRecords(allRecords, {
            keyword: state.keyword,
            domain: state.domain,
            subcategory: state.subcategory,
            verifiedOnly: state.verifiedOnly,
            hasAudio: state.hasAudio,
            hasCommentary: state.hasCommentary
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        const startIdx = (state.page - 1) * PAGE_SIZE;
        const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

        const domainObj = window.BHAKTI_TAXONOMY.find(d => d.id === state.domain);
        const breadcrumb = document.getElementById("breadcrumbNav");
        const titleEl = document.getElementById("activeSectionTitle");
        const descEl = document.getElementById("activeSectionDesc");
        const pillsEl = document.getElementById("subCategoryPills");

        if (state.view === "search") {
            breadcrumb.textContent = `मुख्य पृष्ठ › खोज परिणाम (${filtered.length} अभिलेख)`;
            titleEl.textContent = `खोज परिणाम: "${state.keyword || 'सभी प्रमाणित पाठ'}"`;
            descEl.textContent = `चयनित संग्रह एवं शास्त्रीय मानकों के आधार पर ${filtered.length} प्रमाणित प्रविष्टियाँ प्राप्त हुईं।`;
            pillsEl.innerHTML = "";
        } else if (domainObj) {
            breadcrumb.textContent = `मुख्य पृष्ठ › ${domainObj.number}. ${domainObj.titleHi}`;
            titleEl.textContent = `${domainObj.number}. ${domainObj.titleHi}`;
            descEl.textContent = `${domainObj.description} [स्थिति: ${domainObj.completenessStatus}]`;
            pillsEl.innerHTML = `
                <button class="sub-pill ${state.subcategory === 'all' ? 'active' : ''}" onclick="BhaktiApp.filterSubcategory('all')">सभी उपवर्ग (${allRecords.filter(r => r.domain === domainObj.id).length})</button>
                ${domainObj.subcategories.map(sub => `
                    <button class="sub-pill ${state.subcategory === sub.id ? 'active' : ''}" onclick="BhaktiApp.filterSubcategory('${sub.id}')">${escapeHtml(sub.label)}</button>
                `).join("")}
            `;
        }

        if (pageItems.length === 0) {
            container.innerHTML = `
                <div class="scripture-card" style="text-align:center; padding:36px;">
                    <h3>इस उपवर्ग या खोज में अभी कोई प्रविष्टि उपलब्ध नहीं है।</h3>
                    <p style="color:var(--text-secondary);">हम किसी भी अपुष्ट या कल्पित पाठ को नहीं जोड़ते। आप <strong>⚙️ CMS</strong> बटन द्वारा प्रमाणित सन्दर्भ सहित नया मूल पाठ जोड़ सकते हैं, अथवा 'सभी उपवर्ग' चुनें।</p>
                    <button class="btn-primary" onclick="BhaktiApp.filterSubcategory('all')">सभी उपवर्ग दिखाएँ</button>
                </div>
            `;
            pagBar.innerHTML = "";
            return;
        }

        container.innerHTML = pageItems.map(renderScriptureCard).join("");

        if (totalPages > 1) {
            let pagHtml = "";
            for (let p = 1; p <= totalPages; p++) {
                pagHtml += `<button class="btn-sm ${p === state.page ? 'btn-primary' : 'btn-outline'}" onclick="BhaktiApp.goToPage(${p})">${p}</button>`;
            }
            pagBar.innerHTML = pagHtml;
        } else {
            pagBar.innerHTML = "";
        }
    }

    function renderBookmarksDrawer() {
        const listEl = document.getElementById("bookmarksList");
        if (!listEl) return;
        const saved = allRecords.filter(r => bookmarks.includes(r.id));
        if (saved.length === 0) {
            listEl.innerHTML = `<p style="color:var(--text-muted);">अभी तक कोई श्लोक या मन्त्र सहेजा नहीं गया है। किसी भी पाठ कार्ड पर <strong>📑 सहेजें</strong> पर क्लिक करें।</p>`;
            return;
        }
        listEl.innerHTML = saved.map(rec => `
            <div class="field-block" style="margin-bottom:10px;">
                <strong>${escapeHtml(rec.scriptureName)}</strong>
                <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(rec.referenceNumber)}</div>
                <p style="font-family:var(--font-serif); margin:6px 0;">${escapeHtml(rec.sanskritText.split("\n")[0])}</p>
                <div style="display:flex; gap:8px;">
                    <button class="btn-primary btn-sm" onclick="BhaktiApp.openRecord('${escapeHtml(rec.id)}')">पढ़ें</button>
                    <button class="btn-outline btn-sm" onclick="BhaktiApp.toggleBookmark('${escapeHtml(rec.id)}')">हटाएँ</button>
                </div>
            </div>
        `).join("");
    }

    function renderManifestModal() {
        const body = document.getElementById("manifestBody");
        if (!body) return;
        const rows = window.BHAKTI_TAXONOMY.map(d => {
            const count = allRecords.filter(r => r.domain === d.id).length;
            return `
                <tr>
                    <td style="padding:8px; border-bottom:1px solid var(--border-color);"><strong>${d.number}. ${escapeHtml(d.titleHi)}</strong></td>
                    <td style="padding:8px; border-bottom:1px solid var(--border-color);">${count}</td>
                    <td style="padding:8px; border-bottom:1px solid var(--border-color); font-size:0.84rem;">${escapeHtml(d.completenessStatus)}</td>
                </tr>
            `;
        }).join("");

        body.innerHTML = `
            <p><strong>संस्थापक एवं सम्पादक:</strong> हितेश शास्त्री (Hitesh Shastri) | <strong>संगठन:</strong> भक्तिरंगम (Bhaktirangam)</p>
            <p style="font-size:0.88rem; color:var(--text-secondary);">नियम 16 एवं 18 के अनुसार: अपूर्ण संग्रहों को स्पष्ट रूप से चिह्नित किया गया है। किसी भी ग्रन्थ को तब तक 'पूर्ण' घोषित नहीं किया जाता जब तक उसके समस्त अध्याय एवं श्लोक सत्यापित होकर डेटाबेस में सम्मिलित न हो जाएँ।</p>
            <table style="width:100%; border-collapse:collapse; text-align:left;">
                <thead>
                    <tr style="background:var(--bg-subtle);">
                        <th style="padding:8px;">शास्त्र संग्रह (Domain)</th>
                        <th style="padding:8px;">सत्यापित प्रविष्टियाँ</th>
                        <th style="padding:8px;">वर्तमान स्थिति (Completeness Status)</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function bindEvents() {
        document.getElementById("brandHomeLink").addEventListener("click", (e) => {
            e.preventDefault();
            goHome();
        });

        document.getElementById("globalSearchForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const q = document.getElementById("globalSearchInput").value;
            const cat = document.getElementById("searchCategoryFilter").value;
            state.view = "search";
            state.keyword = q;
            state.domain = cat;
            state.subcategory = "all";
            state.page = 1;
            renderNavigation();
            renderView();
        });

        document.querySelectorAll(".tag-chip").forEach(btn => {
            btn.addEventListener("click", () => {
                const q = btn.getAttribute("data-query");
                document.getElementById("globalSearchInput").value = q;
                state.view = "search";
                state.keyword = q;
                state.domain = "all";
                state.subcategory = "all";
                state.page = 1;
                renderView();
            });
        });

        document.querySelectorAll(".lang-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                window.BhaktiI18n.setLanguage(btn.getAttribute("data-lang"));
                renderNavigation();
                renderView();
            });
        });

        document.getElementById("themeToggle").addEventListener("click", () => {
            const root = document.documentElement;
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
        });

        ["filterVerifiedOnly", "filterHasAudio", "filterHasCommentary"].forEach(id => {
            document.getElementById(id).addEventListener("change", () => {
                state.verifiedOnly = document.getElementById("filterVerifiedOnly").checked;
                state.hasAudio = document.getElementById("filterHasAudio").checked;
                state.hasCommentary = document.getElementById("filterHasCommentary").checked;
                state.page = 1;
                renderView();
            });
        });

        // Bookmarks Drawer
        document.getElementById("bookmarksDrawerBtn").addEventListener("click", () => {
            renderBookmarksDrawer();
            document.getElementById("bookmarksDrawer").classList.remove("hidden");
        });
        document.getElementById("closeBookmarksBtn").addEventListener("click", () => {
            document.getElementById("bookmarksDrawer").classList.add("hidden");
        });

        // Admin CMS Modal
        document.getElementById("adminToggleBtn").addEventListener("click", () => {
            document.getElementById("adminModal").classList.remove("hidden");
        });
        document.getElementById("closeAdminModalBtn").addEventListener("click", () => {
            document.getElementById("adminModal").classList.add("hidden");
        });

        document.getElementById("cmsEntryForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const domain = fd.get("domain");
            const domainObj = window.BHAKTI_TAXONOMY.find(d => d.id === domain);
            const entry = {
                id: "custom-" + Date.now(),
                domain: domain,
                subcategory: domainObj && domainObj.subcategories[0] ? domainObj.subcategories[0].id : "general",
                verificationStatus: "verified",
                scriptureName: fd.get("scriptureName"),
                editionSource: fd.get("editionSource"),
                referenceNumber: fd.get("referenceNumber"),
                rishiDevataChhanda: fd.get("rishiDevataChhanda") || "Not Applicable",
                sanskritText: fd.get("sanskritText"),
                transliteration: fd.get("transliteration") || "Not Applicable",
                padaccheda: fd.get("padaccheda") || "Not Applicable",
                anvaya: fd.get("anvaya") || "Not Applicable",
                wordMeanings: fd.get("wordMeanings"),
                hindiMeaning: fd.get("hindiMeaning"),
                detailedBhavartha: fd.get("detailedBhavartha"),
                philosophicalCommentary: fd.get("philosophicalCommentary") || "Not Applicable",
                englishTranslation: fd.get("englishTranslation") || "Not Applicable",
                audioNotes: fd.get("audioNotes") || "Devanagari Speech Engine",
                referencesNotes: fd.get("referencesNotes")
            };
            saveCustomRecord(entry);
            e.target.reset();
            document.getElementById("adminModal").classList.add("hidden");
            navigateToSection(domain);
        });

        document.getElementById("exportFullDbBtn").addEventListener("click", exportDatabaseJson);
        document.getElementById("exportJsonBtn").addEventListener("click", exportDatabaseJson);
        document.getElementById("printPageBtn").addEventListener("click", () => window.print());

        // Manifest Modal
        document.getElementById("openManifestBtn").addEventListener("click", () => {
            renderManifestModal();
            document.getElementById("manifestModal").classList.remove("hidden");
        });
        document.getElementById("closeManifestModalBtn").addEventListener("click", () => {
            document.getElementById("manifestModal").classList.add("hidden");
        });

        // Audio Controls
        document.getElementById("audioPlayPauseBtn").addEventListener("click", () => {
            window.BhaktiAudio.togglePauseResume((playing) => {
                document.getElementById("audioPlayPauseBtn").textContent = playing ? "⏸ विराम (Pause)" : "▶ चलाएँ (Resume)";
            });
        });
        document.getElementById("audioStopBtn").addEventListener("click", () => {
            window.BhaktiAudio.stop(() => {
                document.getElementById("audioPlayPauseBtn").textContent = "▶ चलाएँ (Play)";
            });
        });
    }

    function exportDatabaseJson() {
        const payload = {
            organization: "Bhaktirangam – Global Sanatan Digital Library",
            founderEditor: "Hitesh Shastri",
            exportedAt: new Date().toISOString(),
            totalRecords: allRecords.length,
            records: allRecords
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "bhaktirangam_verified_corpus.json";
        a.click();
        URL.revokeObjectURL(url);
    }

    function goHome() {
        state.view = "home";
        state.domain = "all";
        state.subcategory = "all";
        state.keyword = "";
        state.page = 1;
        renderNavigation();
        renderView();
    }

    function navigateToSection(domainId) {
        state.view = "section";
        state.domain = domainId;
        state.subcategory = "all";
        state.keyword = "";
        state.page = 1;
        renderNavigation();
        renderView();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function filterSubcategory(subId) {
        state.subcategory = subId;
        state.page = 1;
        renderView();
    }

    function goToPage(pageNum) {
        state.page = pageNum;
        renderView();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function playRecord(id) {
        const rec = allRecords.find(r => r.id === id);
        if (!rec) return;
        const speed = document.getElementById("audioSpeedSelect").value;
        window.BhaktiAudio.speakRecord(rec, speed, (playing) => {
            document.getElementById("audioPlayPauseBtn").textContent = playing ? "⏸ विराम (Pause)" : "▶ चलाएँ (Play)";
        });
    }

    function openRecord(id) {
        const rec = allRecords.find(r => r.id === id);
        if (!rec) return;
        document.getElementById("bookmarksDrawer").classList.add("hidden");
        state.view = "section";
        state.domain = rec.domain;
        state.subcategory = "all";
        state.keyword = "";
        state.page = 1;
        renderNavigation();
        renderView();
        setTimeout(() => {
            const el = document.getElementById("rec-" + id);
            if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 80);
    }

    function init() {
        loadDatabase();
        updateBookmarkCount();
        renderNavigation();
        renderView();
        bindEvents();
    }

    document.addEventListener("DOMContentLoaded", init);

    return {
        goHome,
        navigateToSection,
        filterSubcategory,
        goToPage,
        playRecord,
        toggleBookmark,
        openRecord
    };
})();
