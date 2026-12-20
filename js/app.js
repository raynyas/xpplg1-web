(function() {
    "use strict";
    const D = window.CLASS_DATA;
    if (!D) {
        console.error("CLASS_DATA tidak ditemukan. Pastikan js/data.js dimuat sebelum js/app.js.");
        return;
    }
    const supabaseClient = window.supabase && window.SUPABASE_CONFIG ? window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey) : null;
    const AUTH_EMAIL_DOMAIN = "akun.xpplg1.internal";
    const nisnToEmail = nisn => `${nisn}@${AUTH_EMAIL_DOMAIN}`;
    const isLocalHost = () => window.location.protocol === "file:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    const LOCAL_DEMO_NISN = "123456";
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const ESCAPE_MAP = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };
    const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ESCAPE_MAP[ch]);
    const pad2 = n => String(n).padStart(2, "0");
    const toISODate = date => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
    const parseISODate = iso => {
        const parts = String(iso).split("-").map(Number);
        return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    };
    const addDays = (date, amount) => {
        const next = new Date(date);
        next.setDate(next.getDate() + amount);
        return next;
    };
    let clockOffset = 0;
    function clockNow() {
        return new Date(Date.now() + clockOffset);
    }
    function jakartaNow() {
        try {
            const parts = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Jakarta",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23"
            }).formatToParts(clockNow());
            const map = {};
            parts.forEach(part => {
                map[part.type] = part.value;
            });
            return new Date(Number(map.year), Number(map.month) - 1, Number(map.day), Number(map.hour), Number(map.minute), Number(map.second));
        } catch (error) {
            return clockNow();
        }
    }
    const startOfToday = () => {
        const now = jakartaNow();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    };
    const DAY_LONG = [ "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu" ];
    const DAY_SHORT = [ "Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab" ];
    const SCHOOL_DAYS = [ 1, 2, 3, 4, 5 ];
    const dateFmt = (date, options) => {
        try {
            return new Intl.DateTimeFormat("id-ID", options).format(date);
        } catch (error) {
            return toISODate(date);
        }
    };
    const formatLong = date => dateFmt(date, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    const formatShort = date => {
        const sameYear = date.getFullYear() === jakartaNow().getFullYear();
        return dateFmt(date, sameYear ? {
            day: "numeric",
            month: "short"
        } : {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };
    const formatMonth = ym => {
        const parts = String(ym).split("-").map(Number);
        return dateFmt(new Date(parts[0], (parts[1] || 1) - 1, 1), {
            month: "long",
            year: "numeric"
        });
    };
    const formatRupiah = amount => "Rp" + new Intl.NumberFormat("id-ID").format(Number(amount) || 0);
    const minutesOf = hhmm => {
        const parts = String(hhmm).split(":").map(Number);
        return (parts[0] || 0) * 60 + (parts[1] || 0);
    };
    function timeAgo(timestamp) {
        const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1e3));
        if (seconds < 60) return "baru saja";
        const minutes = Math.round(seconds / 60);
        if (minutes < 60) return `${minutes} menit lalu`;
        const hours = Math.round(minutes / 60);
        if (hours < 24) return `${hours} jam lalu`;
        const days = Math.round(hours / 24);
        if (days < 7) return `${days} hari lalu`;
        return formatShort(new Date(timestamp));
    }
    function greeting() {
        const hour = jakartaNow().getHours();
        if (hour < 11) return "Selamat pagi";
        if (hour < 15) return "Selamat siang";
        if (hour < 18) return "Selamat sore";
        return "Selamat malam";
    }
    const storage = (() => {
        let available = true;
        const memory = {};
        try {
            const probe = "__xpplg1_probe__";
            window.localStorage.setItem(probe, "1");
            window.localStorage.removeItem(probe);
        } catch (error) {
            available = false;
        }
        return {
            get(key) {
                try {
                    return available ? window.localStorage.getItem(key) : Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
                } catch (error) {
                    return null;
                }
            },
            set(key, value) {
                try {
                    if (available) window.localStorage.setItem(key, value); else memory[key] = value;
                } catch (error) {
                    memory[key] = value;
                }
            },
            setStrict(key, value) {
                try {
                    if (available) window.localStorage.setItem(key, value); else memory[key] = value;
                    return true;
                } catch (error) {
                    return false;
                }
            },
            remove(key) {
                try {
                    if (available) window.localStorage.removeItem(key);
                    delete memory[key];
                } catch (error) {
                    delete memory[key];
                }
            },
            json(key, fallback) {
                try {
                    const raw = this.get(key);
                    return raw ? JSON.parse(raw) : fallback;
                } catch (error) {
                    return fallback;
                }
            },
            setJson(key, value) {
                this.set(key, JSON.stringify(value));
            }
        };
    })();
    const KEYS = {
        theme: "xpplg1:theme",
        tasksDone: "xpplg1:tasks-done",
        menfess: "xpplg1:menfess",
        adminPassword: "xpplg1:admin-password",
        resetRequests: "xpplg1:reset-requests",
        adminData: "xpplg1:admin-data-v1",
        accountProfile: "xpplg1:account-profile",
        ownerNisn: "xpplg1:owner-nisn"
    };
    const session = {
        get() {
            try {
                return window.sessionStorage.getItem("xpplg1:session") === "1";
            } catch (error) {
                return false;
            }
        },
        set() {
            try {
                window.sessionStorage.setItem("xpplg1:session", "1");
            } catch (error) {}
        },
        clear() {
            try {
                window.sessionStorage.removeItem("xpplg1:session");
            } catch (error) {}
        }
    };
    const emptyAdminDelta = () => ({
        tasks: {},
        kasMutations: {},
        kasPayments: {},
        attendance: {},
        galleryAlbums: [],
        galleryAlbumsDeleted: [],
        galleryItems: {},
        materials: {},
        subjects: [],
        subjectsDeleted: [],
        schedule: {},
        structure: null,
        settings: {
            instagram: "",
            dues: 0
        },
        announcements: {}
    });
    function normaliseAdminDelta(raw) {
        const delta = emptyAdminDelta();
        if (!raw || typeof raw !== "object") return delta;
        [ "tasks", "kasMutations", "attendance", "galleryItems", "materials", "schedule", "announcements" ].forEach(key => {
            const value = raw[key];
            if (!value || typeof value !== "object") return;
            delta[key] = {
                added: Array.isArray(value.added) ? value.added.filter(item => item && item.id) : [],
                updated: value.updated && typeof value.updated === "object" ? value.updated : {},
                deleted: Array.isArray(value.deleted) ? value.deleted.filter(id => typeof id === "string") : []
            };
        });
        if (raw.kasPayments && typeof raw.kasPayments === "object") delta.kasPayments = raw.kasPayments;
        [ "galleryAlbums", "galleryAlbumsDeleted", "subjects", "subjectsDeleted" ].forEach(key => {
            if (Array.isArray(raw[key])) delta[key] = raw[key].filter(name => typeof name === "string");
        });
        if (raw.structure && typeof raw.structure === "object") delta.structure = raw.structure;
        if (raw.settings && typeof raw.settings === "object") {
            const dues = Number(raw.settings.dues);
            delta.settings = {
                instagram: typeof raw.settings.instagram === "string" ? raw.settings.instagram : "",
                dues: Number.isFinite(dues) && dues >= 0 ? Math.round(dues) : 0
            };
        }
        return delta;
    }
    let adminDelta = normaliseAdminDelta(storage.json(KEYS.adminData, null));
    const cloneDelta = () => JSON.parse(JSON.stringify(adminDelta));
    function saveAdminDelta(next) {
        const ok = storage.setStrict(KEYS.adminData, JSON.stringify(next));
        if (ok) adminDelta = next;
        return ok;
    }
    function mergeRecords(base, delta) {
        if (!delta) return base.slice();
        const deleted = new Set(delta.deleted || []);
        const updated = delta.updated || {};
        const map = new Map;
        base.forEach(item => {
            if (!item || deleted.has(item.id)) return;
            map.set(item.id, updated[item.id] ? Object.assign({}, item, updated[item.id]) : item);
        });
        (delta.added || []).forEach(item => {
            if (!item || !item.id || deleted.has(item.id)) return;
            map.set(item.id, updated[item.id] ? Object.assign({}, item, updated[item.id]) : item);
        });
        return Array.from(map.values());
    }
    function addRecord(collection, record) {
        const next = cloneDelta();
        const col = next[collection] || {};
        col.added = (col.added || []).concat([ record ]);
        next[collection] = col;
        return saveAdminDelta(next);
    }
    function updateRecord(collection, id, patch) {
        const next = cloneDelta();
        const col = next[collection] || {};
        const added = col.added || [];
        const index = added.findIndex(item => item.id === id);
        if (index !== -1) added[index] = Object.assign({}, added[index], patch); else col.updated = Object.assign({}, col.updated || {}, {
            [id]: Object.assign({}, (col.updated || {})[id] || {}, patch)
        });
        col.added = added;
        next[collection] = col;
        return saveAdminDelta(next);
    }
    function applyDeleteToDelta(delta, collection, id) {
        const col = delta[collection] || {};
        col.added = (col.added || []).filter(item => item.id !== id);
        if (col.updated) delete col.updated[id];
        col.deleted = Array.from(new Set((col.deleted || []).concat([ id ])));
        delta[collection] = col;
    }
    function deleteRecord(collection, id) {
        const next = cloneDelta();
        applyDeleteToDelta(next, collection, id);
        return saveAdminDelta(next);
    }
    let remoteTasks = null;
    async function loadRemoteTasks() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("tasks").select("*").order("due_date", { ascending: true });
            if (!error) {
                remoteTasks = (data || []).map((row) => ({
                    id: row.id,
                    mapel: row.mapel,
                    title: row.title,
                    desc: row.description || "",
                    dueDate: row.due_date,
                    attachment: row.attachment_url ? { label: row.attachment_label || "Lampiran", url: row.attachment_url } : null
                }));
            }
        } catch (error) {}
        render();
    }
    const effectiveTasks = () => remoteTasks !== null ? remoteTasks : mergeRecords(D.tasks, adminDelta.tasks);
    const withBaseIds = (list, prefix) => list.map((item, index) => item && item.id ? item : Object.assign({
        id: `${prefix}-base-${index + 1}`
    }, item));
    let remoteKasMutations = null;
    let remoteKasPayments = null;
    async function loadRemoteKas() {
        if (!supabaseClient) return;
        try {
            const [ mutationsRes, paymentsRes ] = await Promise.all([
                supabaseClient.from("kas_mutations").select("*").order("date", { ascending: false }),
                supabaseClient.from("kas_payments").select("*")
            ]);
            if (!mutationsRes.error) {
                remoteKasMutations = (mutationsRes.data || []).map(row => ({
                    id: row.id,
                    date: row.date,
                    desc: row.description,
                    type: row.type,
                    amount: row.amount,
                    category: normaliseFinanceCategory(row.category)
                }));
            }
            if (!paymentsRes.error) {
                remoteKasPayments = (paymentsRes.data || []).map(row => ({
                    month: row.month,
                    studentId: row.student_id,
                    paid: Boolean(row.paid)
                }));
            }
        } catch (error) {}
        render();
    }
    const effectiveKasMutations = () => remoteKasMutations !== null ? remoteKasMutations : mergeRecords(withBaseIds(D.kas.mutations, "kas"), adminDelta.kasMutations).map(m => Object.assign({}, m, {
        category: normaliseFinanceCategory(m.category)
    }));
    let remoteAttendance = null;
    async function loadRemoteAttendance() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("attendance").select("*").order("date", { ascending: false });
            if (!error) {
                remoteAttendance = (data || []).map((row) => ({
                    id: row.id,
                    date: row.date,
                    studentId: row.student_id,
                    status: row.status,
                    note: row.note || ""
                }));
            }
        } catch (error) {}
        render();
    }
    const effectiveAttendance = () => remoteAttendance !== null ? remoteAttendance : mergeRecords(withBaseIds(D.attendance.records, "att"), adminDelta.attendance);
    let remoteGalleryAlbums = null;
    let remoteGalleryItems = null;
    async function loadRemoteGallery() {
        if (!supabaseClient) return;
        try {
            const [ albumsRes, itemsRes ] = await Promise.all([
                supabaseClient.from("gallery_albums").select("*").order("created_at", { ascending: true }),
                supabaseClient.from("gallery_items").select("*").order("date", { ascending: false })
            ]);
            if (!albumsRes.error && !itemsRes.error) {
                remoteGalleryAlbums = (albumsRes.data || []).map(row => ({
                    id: row.id,
                    name: row.name
                }));
                remoteGalleryItems = (itemsRes.data || []).map(row => {
                    const albumIndex = remoteGalleryAlbums.findIndex(album => album.id === row.album_id);
                    const album = albumIndex === -1 ? null : remoteGalleryAlbums[albumIndex];
                    return {
                        id: row.id,
                        title: row.title,
                        album: album ? album.name : "Lainnya",
                        date: row.date,
                        tone: (Math.max(0, albumIndex) % 4) + 1,
                        desc: row.description || "",
                        image: row.image_url || ""
                    };
                });
            }
        } catch (error) {}
        render();
    }
    const effectiveGalleryItems = () => remoteGalleryItems !== null ? remoteGalleryItems : mergeRecords(D.gallery.items, adminDelta.galleryItems);
    let remoteMaterials = null;
    let remoteSubjects = null;
    async function loadRemoteMaterials() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("materials").select("*").order("date", { ascending: false });
            if (!error) {
                remoteMaterials = (data || []).map(row => ({
                    id: row.id,
                    mapel: row.subject,
                    title: row.title,
                    type: row.type,
                    url: row.url,
                    note: row.note || "",
                    date: row.date
                }));
                const subjects = await supabaseClient.from("subjects").select("*").order("name");
                remoteSubjects = subjects.error ? null : (subjects.data || []).map(row => ({
                    id: row.id,
                    name: row.name
                }));
            }
        } catch (error) {}
        render();
    }
    const effectiveMaterials = () => remoteMaterials !== null ? remoteMaterials : mergeRecords(D.materials, adminDelta.materials);
    let remoteAnnouncements = null;
    let remoteAnnouncementsError = "";
    async function loadRemoteAnnouncements() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("announcements").select("*").order("date", { ascending: false });
            if (error) {
                remoteAnnouncementsError = "Gagal memuat pengumuman dari server.";
            } else {
                remoteAnnouncementsError = "";
                remoteAnnouncements = (data || []).map((row) => ({
                    id: row.id,
                    type: row.type,
                    title: row.title,
                    body: row.body,
                    date: row.date,
                    pinned: row.pinned,
                    active: row.active,
                    author: row.author
                }));
            }
        } catch (error) {
            remoteAnnouncementsError = "Gagal memuat pengumuman dari server.";
        }
        render();
    }
    const effectiveAnnouncements = () => remoteAnnouncements !== null ? remoteAnnouncements : mergeRecords(D.announcements, adminDelta.announcements);
    const FINANCE_CATEGORIES = [ {
        id: "kas",
        label: "Kas",
        desc: "Kas kelas dan iuran bulanan"
    }, {
        id: "poe-ibu",
        label: "Poe Ibu",
        desc: "Iuran harian"
    }, {
        id: "udunan",
        label: "Udunan",
        desc: "Dana acara"
    } ];
    function normaliseFinanceCategory(value) {
        return FINANCE_CATEGORIES.some(category => category.id === value) ? value : "kas";
    }
    function financeLabel(id) {
        const found = FINANCE_CATEGORIES.find(category => category.id === id);
        return found ? found.label : "Kas";
    }
    const mutationsFor = category => effectiveKasMutations().filter(m => m.category === normaliseFinanceCategory(category));
    function categoryTotals(category) {
        const id = normaliseFinanceCategory(category);
        const list = mutationsFor(id);
        const income = list.filter(m => m.type === "masuk").reduce((sum, m) => sum + m.amount, 0);
        const expense = list.filter(m => m.type === "keluar").reduce((sum, m) => sum + m.amount, 0);
        const opening = id === "kas" ? Number(D.kas.initialBalance) || 0 : 0;
        return {
            income: income,
            expense: expense,
            balance: opening + income - expense
        };
    }
    function financeBalance() {
        return FINANCE_CATEGORIES.reduce((sum, category) => sum + categoryTotals(category.id).balance, 0);
    }
    const DASHBOARD_ROLES = [ {
        id: "admin",
        label: "Admin",
        tabs: null
    }, {
        id: "sekretaris",
        label: "Sekretaris",
        tabs: [ "tugas", "absensi", "galeri", "materi", "kelola" ]
    }, {
        id: "bendahara",
        label: "Bendahara",
        tabs: [ "kas" ]
    } ];
    function canOpenDashboard(role) {
        return state.accountRole === "admin" || state.accountRole === role;
    }
    function roleLabel(role) {
        const found = DASHBOARD_ROLES.find(item => item.id === role);
        return found ? found.label : "Admin";
    }
    function allowedAdminTabs(role) {
        if (role === "admin") return null;
        const found = DASHBOARD_ROLES.find(item => item.id === role);
        return found ? found.tabs : [];
    }
    let remoteStructure = null;
    let remoteSettings = null;
    async function loadRemoteClassData() {
        if (!supabaseClient) return;
        try {
            const [ rolesRes, settingsRes ] = await Promise.all([
                supabaseClient.from("structure_roles").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
                supabaseClient.from("class_settings").select("*").eq("id", 1).maybeSingle()
            ]);
            if (!settingsRes.error && settingsRes.data) {
                const row = settingsRes.data;
                remoteSettings = {
                    instagram: row.instagram || "",
                    dues: Number(row.dues_per_month) || 0,
                    poeIbuDaily: Number(row.poe_ibu_daily) || 0,
                    waliName: row.wali_name || "",
                    waliDetail: row.wali_detail || ""
                };
            }
            if (!rolesRes.error) {
                const toItem = row => {
                    const student = D.students.find(s => Number(s.absen) === Number(row.absen)) || null;
                    return {
                        remoteId: row.id,
                        role: row.role,
                        studentId: student ? student.id : "",
                        sortOrder: Number(row.sort_order) || 0
                    };
                };
                const hasWali = remoteSettings && remoteSettings.waliName;
                remoteStructure = {
                    waliKelas: {
                        name: hasWali ? remoteSettings.waliName : D.structure.waliKelas.name,
                        detail: hasWali ? remoteSettings.waliDetail : D.structure.waliKelas.detail
                    },
                    inti: (rolesRes.data || []).filter(row => row.section === "inti").map(toItem),
                    seksi: (rolesRes.data || []).filter(row => row.section === "seksi").map(toItem)
                };
            }
        } catch (error) {}
        render();
    }
    const effectiveStructure = () => {
        if (remoteStructure !== null) return remoteStructure;
        const structure = adminDelta.structure;
        return structure && structure.waliKelas && Array.isArray(structure.inti) && Array.isArray(structure.seksi) ? structure : D.structure;
    };
    const classInstagram = () => remoteSettings !== null ? remoteSettings.instagram || D.meta.instagram || "" : adminDelta.settings && adminDelta.settings.instagram || D.meta.instagram || "";
    function effectiveDues() {
        if (remoteSettings !== null) return remoteSettings.dues > 0 ? remoteSettings.dues : Number(D.kas.duesPerMonth) || 0;
        const dues = adminDelta.settings ? Number(adminDelta.settings.dues) : 0;
        return Number.isFinite(dues) && dues > 0 ? Math.round(dues) : Number(D.kas.duesPerMonth) || 0;
    }
    function effectivePoeIbuDaily() {
        if (remoteSettings !== null) return remoteSettings.poeIbuDaily;
        return Number(D.kas.poeIbuDaily) || 0;
    }
    function baseSchedule() {
        const all = [];
        Object.keys(D.schedule).forEach(day => {
            (D.schedule[day] || []).forEach((item, index) => {
                all.push(Object.assign({
                    id: `sch-${day}-${index + 1}`,
                    day: Number(day)
                }, item));
            });
        });
        return all;
    }
    let remoteSchedule = null;
    async function loadRemoteSchedule() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("schedule_entries").select("*").order("day", { ascending: true }).order("start_time", { ascending: true });
            if (!error) {
                remoteSchedule = (data || []).map(row => ({
                    id: row.id,
                    day: row.day,
                    start: String(row.start_time).slice(0, 5),
                    end: String(row.end_time).slice(0, 5),
                    subject: row.subject,
                    teacher: row.teacher || "",
                    room: row.room || "",
                    kind: row.kind || ""
                }));
            }
        } catch (error) {}
        render();
    }
    const effectiveSchedule = () => remoteSchedule !== null ? remoteSchedule : mergeRecords(baseSchedule(), adminDelta.schedule);
    const scheduleForDay = day => effectiveSchedule().filter(item => Number(item.day) === day).sort((a, b) => String(a.start).localeCompare(String(b.start)));
    function effectiveGalleryAlbums() {
        if (remoteGalleryAlbums !== null) {
            const set = new Set(remoteGalleryAlbums.map(album => album.name));
            effectiveGalleryItems().forEach(item => {
                if (item.album) set.add(item.album);
            });
            return Array.from(set);
        }
        const set = new Set(D.gallery.albums.concat(adminDelta.galleryAlbums || []));
        effectiveGalleryItems().forEach(item => {
            if (item.album) set.add(item.album);
        });
        (adminDelta.galleryAlbumsDeleted || []).forEach(album => set.delete(album));
        return Array.from(set);
    }
    function effectiveSubjects() {
        const materials = effectiveMaterials();
        if (remoteMaterials !== null) {
            const set = new Set(materials.map(m => m.mapel));
            (remoteSubjects || []).forEach(subject => set.add(subject.name));
            return Array.from(set).sort((a, b) => a.localeCompare(b));
        }
        const set = new Set(materials.map(m => m.mapel));
        (adminDelta.subjects || []).forEach(subject => set.add(subject));
        (adminDelta.subjectsDeleted || []).forEach(subject => {
            if (!materials.some(m => m.mapel === subject)) set.delete(subject);
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }
    function ownerNisn() {
        return state.accountNisn || storage.get(KEYS.ownerNisn) || "";
    }
    function setOwnerNisn(value) {
        storage.set(KEYS.ownerNisn, value);
    }
    function accountDisplayName() {
        if (state.accountName) return state.accountName;
        return "Siswa X PPLG 1";
    }
    function accountProfile() {
        const all = storage.json(KEYS.accountProfile, {});
        const key = ownerNisn() || "lokal";
        const data = all && typeof all === "object" ? all[key] : null;
        const field = (name, fallback) => data && typeof data[name] === "string" ? data[name] : fallback;
        return {
            displayName: field("displayName", "Akun X PPLG 1"),
            bio: field("bio", ""),
            instagram: field("instagram", ""),
            github: field("github", ""),
            photo: field("photo", ""),
            photoShape: field("photoShape", "circle") === "square" ? "square" : "circle"
        };
    }
    function saveAccountProfile(patch) {
        const all = storage.json(KEYS.accountProfile, {});
        const next = Object.assign({}, all && typeof all === "object" ? all : {});
        next[ownerNisn() || "lokal"] = Object.assign({}, accountProfile(), patch);
        return storage.setStrict(KEYS.accountProfile, JSON.stringify(next));
    }
    function effectiveKasPaid(month) {
        if (remoteKasPayments !== null) {
            return Array.from(new Set(remoteKasPayments.filter(row => row.month === month && row.paid).map(row => row.studentId)));
        }
        if (adminDelta.kasPayments && Array.isArray(adminDelta.kasPayments[month])) return adminDelta.kasPayments[month].slice();
        const base = D.kas.payments[month];
        return base ? base.paid.slice() : [];
    }
    function effectiveKasMonths() {
        if (remoteKasPayments !== null) {
            const months = Array.from(new Set(remoteKasPayments.map(row => row.month).concat((remoteKasMutations || []).map(item => String(item.date).slice(0, 7))))).filter(month => /^\d{4}-\d{2}$/.test(month)).sort().reverse();
            return months.length ? months : [ toISODate(startOfToday()).slice(0, 7) ];
        }
        return Array.from(new Set(Object.keys(D.kas.payments).concat(Object.keys(adminDelta.kasPayments || {})))).sort().reverse();
    }
    function effectiveAttendanceMonths() {
        const months = D.attendance.months.concat(effectiveAttendance().map(record => String(record.date).slice(0, 7)));
        return Array.from(new Set(months)).filter(month => /^\d{4}-\d{2}$/.test(month)).sort();
    }
    function hasAdminChanges() {
        return JSON.stringify(adminDelta) !== JSON.stringify(emptyAdminDelta());
    }
    async function hashPassword(value) {
        const text = "xpplg1-admin:" + value;
        try {
            if (window.crypto && window.crypto.subtle && typeof window.TextEncoder === "function") {
                const digest = await window.crypto.subtle.digest("SHA-256", (new window.TextEncoder).encode(text));
                return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, "0")).join("");
            }
        } catch (error) {}
        return "demo-plain:" + value;
    }
    function hasCustomAdminPassword() {
        return Boolean(storage.get(KEYS.adminPassword));
    }
    function getResetRequests() {
        const raw = storage.json(KEYS.resetRequests, []);
        return Array.isArray(raw) ? raw.filter(item => item && typeof item.nisn === "string" && typeof item.id === "string") : [];
    }
    function saveResetRequests(list) {
        storage.setJson(KEYS.resetRequests, list);
    }
    function pendingResetCount() {
        return getResetRequests().filter(item => item.status === "pending").length;
    }
    async function verifyAdminPassword(value) {
        const stored = storage.get(KEYS.adminPassword);
        if (stored) return stored === await hashPassword(value);
        return value === D.meta.adminDefaultPass;
    }
    const svg = paths => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
    const ICONS = {
        home: svg('<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.7V21h13V9.7"/><path d="M10 21v-6h4v6"/>'),
        calendar: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
        users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>'),
        grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
        bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
        moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
        sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
        "arrow-left": svg('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'),
        "chevron-right": svg('<path d="m9 18 6-6-6-6"/>'),
        "chevron-down": svg('<path d="m6 9 6 6 6-6"/>'),
        x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
        check: svg('<path d="m20 6-11 11-5-5"/>'),
        minus: svg('<path d="M5 12h14"/>'),
        plus: svg('<path d="M12 5v14M5 12h14"/>'),
        clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
        "map-pin": svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
        wallet: svg('<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 13h3"/>'),
        image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L7 20"/>'),
        book: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
        message: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
        lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
        info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
        instagram: svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
        github: svg('<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 20 4.8 5.1 5.1 0 0 0 19.9 1S18.7.7 16 2.5a13.4 13.4 0 0 0-7 0C6.3.7 5.1 1 5.1 1A5.1 5.1 0 0 0 5 4.8a5.4 5.4 0 0 0-1.5 3.8c0 5.4 3.3 6.6 6.4 7A3.4 3.4 0 0 0 9 18.1V22"/>'),
        external: svg('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>'),
        search: svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
        file: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>'),
        folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
        code: svg('<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/>'),
        link: svg('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
        edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
        trash: svg('<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>'),
        logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
        trophy: svg('<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4h1"/><path d="M17 6h3a2 2 0 0 1-2 4h-1"/>'),
        camera: svg('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'),
        user: svg('<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>'),
        eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
        "eye-off": svg('<path d="m3 3 18 18"/><path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3 3.9"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10.8 10.8 0 0 0 5.4-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
        monitor: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
        smartphone: svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>'),
        sliders: svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>')
    };
    function icon(name, extraClass) {
        return `<span class="icon${extraClass ? " " + extraClass : ""}" aria-hidden="true">${ICONS[name] || ""}</span>`;
    }
    function hydrateIcons(root) {
        $$("[data-icon]", root).forEach(el => {
            const name = el.getAttribute("data-icon");
            if (ICONS[name]) el.innerHTML = ICONS[name];
        });
    }
    function preferredTheme() {
        const saved = storage.get(KEYS.theme);
        if (saved === "light" || saved === "dark") return saved;
        if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
        return "light";
    }
    function applyTheme(theme, persist) {
        const next = theme === "dark" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        if (persist) storage.set(KEYS.theme, next);
        syncThemeControls();
    }
    function syncThemeControls() {
        const isDark = document.documentElement.dataset.theme === "dark";
        $$(".theme-toggle").forEach(btn => {
            const iconEl = btn.querySelector(".icon");
            if (iconEl) iconEl.innerHTML = isDark ? ICONS.sun : ICONS.moon;
            if (btn.getAttribute("role") === "switch") btn.setAttribute("aria-checked", String(isDark)); else btn.setAttribute("aria-pressed", String(isDark));
            btn.setAttribute("aria-label", isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
        });
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", isDark ? "#061A24" : "#FDF6ED");
        const favicon = document.getElementById("favicon");
        if (favicon) favicon.setAttribute("href", isDark ? "assets/img/favicon-dark-64.png" : "assets/img/favicon-light-64.png");
    }
    function toggleTheme() {
        const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
        applyTheme(current === "dark" ? "light" : "dark", true);
    }
    if (window.matchMedia) {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = event => {
            if (!storage.get(KEYS.theme)) applyTheme(event.matches ? "dark" : "light", false);
        };
        if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange); else if (typeof mq.addListener === "function") mq.addListener(onChange);
    }
    const studentById = id => D.students.find(s => s.id === id) || null;
    function initials(name) {
        return String(name || "?").replace(/[^\p{L}\s]/gu, " ").trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join("").toUpperCase() || "?";
    }
    function avatar(student, extraClass) {
        const person = student || {
            name: "?",
            nick: "?",
            absen: 0
        };
        const tone = Number(person.absen) % 3 + 1;
        return `<svg class="avatar av-${tone}${extraClass ? " " + extraClass : ""}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">\n      <rect width="48" height="48" rx="14" fill="currentColor" opacity=".14"/>\n      <text x="24" y="29.5" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor" font-family="inherit">${esc(initials(person.name))}</text>\n    </svg>`;
    }
    function accountAvatar(profile, extraClass) {
        if (profile.photo) {
            return `<span class="avatar-photo${extraClass ? " " + extraClass : ""}${profile.photoShape === "square" ? " is-square" : ""}">\n        <img src="${esc(profile.photo)}" alt="" width="256" height="256">\n      </span>`;
        }
        const pseudo = {
            name: accountDisplayName(),
            nick: "",
            absen: 17
        };
        return avatar(pseudo, extraClass);
    }
    function badge(text, tone) {
        return `<span class="badge badge-${tone || "muted"}">${esc(text)}</span>`;
    }
    function emptyState(iconName, title, text, action) {
        return `<div class="empty-state">\n      <span class="empty-icon">${icon(iconName)}</span>\n      <h2>${esc(title)}</h2>\n      <p>${esc(text)}</p>\n      ${action || ""}\n    </div>`;
    }
    function pageHead(title, subtitle) {
        return `<div class="page-head">\n      <h1>${esc(title)}</h1>\n      ${subtitle ? `<p>${esc(subtitle)}</p>` : ""}\n    </div>`;
    }
    function getDoneTasks() {
        const raw = storage.json(KEYS.tasksDone, []);
        return new Set(Array.isArray(raw) ? raw.filter(id => typeof id === "string") : []);
    }
    function saveDoneTasks(set) {
        storage.setJson(KEYS.tasksDone, Array.from(set));
    }
    let remoteTaskDone = null;
    async function loadRemoteTaskCompletions() {
        if (!supabaseClient || !state.supabaseUser) return;
        try {
            const { data, error } = await supabaseClient.from("task_completions").select("task_id").eq("user_id", state.supabaseUser.id);
            if (!error) remoteTaskDone = new Set((data || []).map(row => row.task_id));
        } catch (error) {}
        render();
    }
    const effectiveDoneTasks = () => remoteTaskDone !== null ? remoteTaskDone : getDoneTasks();
    function isTaskDone(id) {
        return effectiveDoneTasks().has(id);
    }
    function taskDueDate(task) {
        if (task.dueDate) return parseISODate(task.dueDate);
        return addDays(startOfToday(), Number(task.dueInDays) || 0);
    }
    function dueMeta(date) {
        const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const diff = Math.round((day - startOfToday()) / 864e5);
        if (diff < 0) return {
            diff: diff,
            label: `Terlambat ${Math.abs(diff)} hari`,
            tone: "red"
        };
        if (diff === 0) return {
            diff: diff,
            label: "Hari ini",
            tone: "red"
        };
        if (diff === 1) return {
            diff: diff,
            label: "Besok",
            tone: "yellow"
        };
        if (diff === 2) return {
            diff: diff,
            label: "H-2",
            tone: "yellow"
        };
        return {
            diff: diff,
            label: formatShort(date),
            tone: "muted"
        };
    }
    function isLessonNow(item) {
        if (!item.start || item.kind === "break") return false;
        const now = jakartaNow();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();
        return nowMinutes >= minutesOf(item.start) && nowMinutes < minutesOf(item.end);
    }
    function activeAnnouncements() {
        return effectiveAnnouncements().filter(a => a.active).slice().sort((a, b) => Number(b.pinned) - Number(a.pinned) || announcementDate(b) - announcementDate(a));
    }
    function announcementDate(a) {
        if (a.date) return parseISODate(a.date);
        return addDays(startOfToday(), -Number(a.daysAgo || 0));
    }
    function attendanceForMonth(month) {
        return effectiveAttendance().filter(r => r.date.startsWith(month + "-"));
    }
    function attendanceCounts(records) {
        const counts = {
            sakit: 0,
            izin: 0,
            alpa: 0
        };
        records.forEach(r => {
            if (Object.prototype.hasOwnProperty.call(counts, r.status)) counts[r.status] += 1;
        });
        return counts;
    }
    function statusLabel(status) {
        return {
            sakit: "Sakit",
            izin: "Izin",
            alpa: "Alpa"
        }[status] || status;
    }
    function statusTone(status) {
        return {
            sakit: "accent",
            izin: "yellow",
            alpa: "red"
        }[status] || "muted";
    }
    const LEVEL2 = new Set([ "kas", "galeri", "materi", "menfess", "admin", "profil" ]);
    const SIDEBAR_ROUTES = new Set([ "home", "akademik", "tugas", "kelas", "galeri", "materi", "profil", "lainnya" ]);
    const BOTTOM_ROUTES = new Set([ "home", "akademik", "tugas", "kelas", "lainnya" ]);
    const ROUTES = {
        "/": "home",
        "/akademik": "akademik",
        "/tugas": "tugas",
        "/kelas": "kelas",
        "/lainnya": "lainnya",
        "/kas": "kas",
        "/galeri": "galeri",
        "/materi": "materi",
        "/profil": "profil",
        "/menfess": "menfess",
        "/admin": "admin"
    };
    const ROUTE_LABEL = {
        home: "Beranda",
        akademik: "Jadwal",
        tugas: "Tugas",
        kelas: "Struktur Kelas",
        lainnya: "Lainnya",
        kas: "Keuangan Kelas",
        galeri: "Galeri",
        materi: "Pembelajaran",
        profil: "Profil",
        menfess: "Menfess Anonim",
        admin: "Admin",
        notfound: "Halaman tidak ditemukan"
    };
    const defaultDay = () => {
        const day = jakartaNow().getDay();
        return SCHOOL_DAYS.includes(day) ? day : 1;
    };
    const latestMonth = keys => keys.slice().sort().pop();
    const state = {
        route: "home",
        params: new URLSearchParams,
        akademikTab: "jadwal",
        akademikDay: defaultDay(),
        taskFilter: "semua",
        kelasTab: "struktur",
        memberQuery: "",
        absensiMonth: latestMonth(D.attendance.months) || "2026-12",
        kasMonth: latestMonth(Object.keys(D.kas.payments)) || "2026-12",
        kasQuery: "",
        galleryAlbum: "Semua",
        materiMapel: "semua",
        adminTab: "tugas",
        adminKasMonth: "",
        adminSettingsView: "",
        adminScheduleDay: 1,
        kasCategory: "kas",
        adminKasCategory: "kas",
        dashboardRole: "admin",
        accountRole: "admin",
        accountNisn: "",
        accountName: "",
        supabaseUser: null,
        session: session.get(),
        forcePassword: false,
        adminError: "",
        menfessError: ""
    };
    let lastHash = null;
    function readLocation() {
        const raw = window.location.hash.replace(/^#/, "");
        const clean = raw || "/";
        const parts = clean.split("?");
        let path = parts[0] || "/";
        if (path !== "/") path = path.replace(/\/+$/, "");
        const route = ROUTES[path] || "notfound";
        const params = new URLSearchParams(parts[1] || "");
        if (route === "akademik" && params.get("tab") === "tugas") return {
            route: "tugas",
            params: new URLSearchParams
        };
        return {
            route: route,
            params: params
        };
    }
    function replaceHash(hash) {
        try {
            window.history.replaceState(null, "", hash);
        } catch (error) {
            window.location.hash = hash;
        }
    }
    function render(options) {
        const opts = options || {};
        const rawHash = window.location.hash || "#/";
        const {route: route, params: params} = readLocation();
        const routeChanged = route !== state.route;
        const hashChanged = rawHash !== lastHash;
        lastHash = rawHash;
        state.route = route;
        state.params = params;
        if (route === "akademik") {
            const tab = params.get("tab");
            if (tab && [ "jadwal", "piket" ].includes(tab)) state.akademikTab = tab; else if (hashChanged) state.akademikTab = "jadwal";
            if (routeChanged) state.akademikDay = defaultDay();
        }
        if (route === "kelas") {
            const tab = params.get("tab");
            if (tab && [ "struktur", "anggota", "absensi", "peraturan" ].includes(tab)) state.kelasTab = tab; else if (hashChanged) state.kelasTab = "struktur";
        }
        if (route === "admin") {
            const role = params.get("role");
            if (role && DASHBOARD_ROLES.some(item => item.id === role) && canOpenDashboard(role)) state.dashboardRole = role; else if (hashChanged) state.dashboardRole = [ "admin", "sekretaris", "bendahara" ].find(item => canOpenDashboard(item)) || "admin";
        }
        renderShell(route);
        const app = $("#app");
        if (!app) return;
        const renderer = PAGES[route];
        app.innerHTML = state.session ? renderer ? renderer() : renderNotFound() : renderGate();
        const activeSegment = app.querySelector(".segmented.is-scroll .seg-btn.is-active");
        if (activeSegment && activeSegment.parentElement) {
            activeSegment.parentElement.scrollLeft = Math.max(0, activeSegment.offsetLeft - 8);
        }
        syncThemeControls();
        if (opts.scrollTop) {
            try {
                window.scrollTo(0, 0);
            } catch (error) {}
        }
    }
    function renderShell(route) {
        const isLevel2 = LEVEL2.has(route);
        document.body.classList.toggle("is-level2", isLevel2);
        const isLoginScreen = !state.session;
        document.body.classList.toggle("is-login", isLoginScreen);
        document.documentElement.classList.toggle("auth-out", isLoginScreen);
        document.documentElement.classList.toggle("auth-in", !isLoginScreen);
        document.body.dataset.route = route;
        document.title = isLoginScreen ? "Masuk · X PPLG 1" : `${ROUTE_LABEL[route] || "Halaman"} · X PPLG 1`;
        const backBtn = $("#back-btn");
        if (backBtn) backBtn.hidden = !isLevel2;
        const tbPage = $("#tb-page");
        if (tbPage) tbPage.textContent = route === "admin" ? `Dashboard ${roleLabel(state.dashboardRole)}` : ROUTE_LABEL[route] || "X PPLG 1";
        const tbDate = $("#tb-date");
        if (tbDate) tbDate.textContent = `${DAY_SHORT[jakartaNow().getDay()]} · ${dateFmt(jakartaNow(), {
            day: "numeric",
            month: "short",
            year: "numeric"
        })}`;
        const notifBtn = $("#notif-btn");
        if (notifBtn) {
            const count = activeAnnouncements().length;
            notifBtn.setAttribute("aria-label", count ? `Buka pengumuman, ${count} aktif` : "Buka pengumuman");
        }
        const navKey = isLevel2 ? "lainnya" : route;
        $$("[data-nav]").forEach(el => {
            const isBottom = el.classList.contains("bottomnav-item");
            const active = route === "notfound" ? false : el.getAttribute("data-nav") === (isBottom ? BOTTOM_ROUTES.has(route) ? route : "lainnya" : SIDEBAR_ROUTES.has(route) ? route : "lainnya");
            el.classList.toggle("is-active", active);
            if (active) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
        });
        const dot = $("#notif-dot");
        if (dot) dot.hidden = activeAnnouncements().length === 0;
        const saldo = $("#sidebar-saldo");
        if (saldo) saldo.textContent = formatRupiah(financeBalance());
        const saldoSub = $("#sidebar-kas-sub");
        if (saldoSub) saldoSub.textContent = "Kas · Poe Ibu · Udunan";
    }
    function switchTab(group, value) {
        if (group === "akademik") {
            state.akademikTab = value;
            replaceHash(`#/akademik?tab=${value}`);
            render();
        } else if (group === "kelas") {
            state.kelasTab = value;
            replaceHash(`#/kelas?tab=${value}`);
            render();
        } else if (group === "admin") {
            state.adminTab = value;
            render();
        }
    }
    function segmented(group, items, current, variant) {
        return `<div class="segmented${variant ? " is-" + variant : ""}" role="group" aria-label="Pilih tampilan">\n      ${items.map(([value, label]) => `<button type="button" class="seg-btn${value === current ? " is-active" : ""}" data-action="tab" data-group="${group}" data-value="${value}" aria-pressed="${value === current}" title="${esc(label)}">${esc(label)}</button>`).join("")}\n    </div>`;
    }
    function passwordInput(id, name, label, autocomplete) {
        return `<div class="field">\n      <label for="${esc(id)}">${esc(label)}</label>\n      <div class="password-wrap">\n        <input id="${esc(id)}" name="${esc(name)}" type="password" autocomplete="${esc(autocomplete)}" required>\n        <button type="button" class="password-toggle" data-action="toggle-password" data-target="${esc(id)}" aria-label="Tampilkan password" aria-pressed="false">${icon("eye")}</button>\n      </div>\n    </div>`;
    }
    function mondayOfWeek(base) {
        const day = base.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        return addDays(new Date(base.getFullYear(), base.getMonth(), base.getDate()), diff);
    }
    function dayStrip(activeDay, actionName) {
        const action = actionName || "day";
        const now = jakartaNow();
        const today = now.getDay();
        const weekend = today === 0 || today === 6;
        const monday = addDays(mondayOfWeek(now), weekend ? 7 : 0);
        return `<div class="day-strip" role="group" aria-label="Pilih hari">\n      ${SCHOOL_DAYS.map(day => {
            const date = addDays(monday, day - 1);
            const isToday = day === today;
            return `<button type="button" class="day-btn${day === activeDay ? " is-active" : ""}${isToday ? " is-today" : ""}" data-action="${action}" data-day="${day}" aria-pressed="${day === activeDay}"${isToday ? ' aria-current="date"' : ""}>\n          <span class="day-name">${DAY_SHORT[day]}</span>\n          <span class="day-num mono">${date.getDate()}</span>\n        </button>`;
        }).join("")}\n    </div>`;
    }
    function scheduleRow(item, highlightAllowed) {
        if (item.kind === "break") {
            return `<li class="tl-break"><span class="mono">${esc(item.start)} - ${esc(item.end)}</span><span>${esc(item.subject)}</span></li>`;
        }
        const isNow = Boolean(highlightAllowed) && isLessonNow(item);
        return `<li class="tl-item${isNow ? " is-now" : ""}">\n      <span class="tl-time mono"><span>${esc(item.start)}</span><span class="tl-time-end">${esc(item.end)}</span></span>\n      <span class="tl-main">\n        <span class="tl-subject">${esc(item.subject)}</span>\n        <span class="tl-meta">${[ item.teacher, item.room ].filter(Boolean).map(part => esc(part)).join(" · ") || "Kegiatan sekolah"}</span>\n      </span>\n      ${isNow ? '<span class="badge badge-accent tl-now">Berlangsung</span>' : ""}\n    </li>`;
    }
    function taskCard(task) {
        const done = isTaskDone(task.id);
        const due = dueMeta(taskDueDate(task));
        return `<li class="task-card${done ? " is-done" : ""}">\n      <button type="button" class="task-check" role="checkbox" aria-checked="${done}" aria-label="Tandai ${esc(task.title)} ${done ? "belum selesai" : "selesai"}" data-action="toggle-task" data-id="${esc(task.id)}">\n        ${icon("check")}\n      </button>\n      <button type="button" class="task-open" data-action="open-task" data-id="${esc(task.id)}">\n        <span class="task-badges">\n          ${badge(task.mapel, "soft")}\n          <span class="badge badge-${due.tone}">${esc(due.label)}</span>\n        </span>\n        <span class="task-title">${esc(task.title)}</span>\n        <span class="task-meta mono">${icon("clock")} ${esc(formatShort(taskDueDate(task)))}</span>\n      </button>\n      <span class="task-chevron" aria-hidden="true">${icon("chevron-right")}</span>\n    </li>`;
    }
    function memberCard(student) {
        return `<button type="button" class="member-card" data-action="open-member" data-id="${esc(student.id)}">\n      ${avatar(student)}\n      <span class="member-name">${esc(student.nick)}</span>\n      <span class="member-absen mono">#${pad2(student.absen)}</span>\n    </button>`;
    }
    function memberResultsHtml() {
        const query = state.memberQuery.trim().toLowerCase();
        const list = D.students.filter(s => {
            if (!query) return true;
            const absen = String(s.absen);
            return s.name.toLowerCase().includes(query) || s.nick.toLowerCase().includes(query) || absen.includes(query) || pad2(absen).includes(query);
        }).sort((a, b) => a.absen - b.absen);
        return `<div class="result-meta">\n        <span>${list.length} dari ${D.students.length} anggota</span>\n        ${query ? '<button type="button" class="link-quiet" data-action="clear-member-search">Reset</button>' : ""}\n      </div>\n      ${list.length ? `<div class="member-grid">${list.map(memberCard).join("")}</div>` : emptyState("search", "Anggota tidak ditemukan", "Coba kata kunci lain atau reset pencarian.", '<button type="button" class="btn btn-secondary" data-action="clear-member-search">Reset pencarian</button>')}`;
    }
    function kasStatusHtml() {
        const month = state.kasMonth;
        const paid = new Set(effectiveKasPaid(month));
        const query = state.kasQuery.trim().toLowerCase();
        const list = D.students.filter(s => !query || s.name.toLowerCase().includes(query) || s.nick.toLowerCase().includes(query) || String(s.absen).includes(query)).sort((a, b) => a.absen - b.absen);
        if (!list.length) {
            return emptyState("search", "Nama tidak ditemukan", "Coba kata kunci lain.");
        }
        return `<ul class="status-list">\n      ${list.map(s => `<li class="status-item">\n            ${avatar(s, "avatar-xs")}\n            <span class="status-info"><strong>${esc(s.nick)}</strong><span class="muted mono">#${pad2(s.absen)}</span></span>\n            ${paid.has(s.id) ? badge("Lunas", "green") : badge("Belum", "muted")}\n          </li>`).join("")}\n    </ul>`;
    }
    let remoteMenfess = null;
    async function loadRemoteMenfess() {
        if (!supabaseClient) return;
        try {
            const { data, error } = await supabaseClient.from("menfess_messages").select("*").order("created_at", { ascending: false });
            if (!error) {
                remoteMenfess = (data || []).map(row => ({
                    id: row.id,
                    text: row.text,
                    ts: new Date(row.created_at).getTime(),
                    seed: false
                }));
            }
        } catch (error) {}
        render();
    }
    function menfessAll() {
        if (remoteMenfess !== null) return remoteMenfess;
        const seeds = D.menfess.map(m => ({
            id: m.id,
            text: m.text,
            ts: Date.now() - Number(m.hoursAgo || 0) * 36e5,
            seed: true
        }));
        const savedRaw = storage.json(KEYS.menfess, []);
        const saved = Array.isArray(savedRaw) ? savedRaw.filter(m => m && typeof m.text === "string" && typeof m.ts === "number") : [];
        return saved.concat(seeds).sort((a, b) => b.ts - a.ts);
    }
    function menfessListHtml() {
        const list = menfessAll();
        if (!list.length) return emptyState("message", "Belum ada pesan", "Jadilah yang pertama mengirim menfess.");
        return list.map(m => `<article class="menfess-item">\n          <p>${esc(m.text)}</p>\n          <footer class="menfess-meta">\n            <span class="badge badge-muted">Anonim</span>\n            <time class="mono" datetime="${new Date(m.ts).toISOString()}">${esc(timeAgo(m.ts))}</time>\n          </footer>\n        </article>`).join("");
    }
    function renderHome() {
        const now = jakartaNow();
        const weekday = now.getDay();
        const isWeekend = weekday === 0 || weekday === 6;
        const todaySchedule = scheduleForDay(weekday);
        const todayPiket = D.piket[String(weekday)] || null;
        const ann = activeAnnouncements().find(a => a.pinned) || activeAnnouncements()[0] || null;
        const lessonsToday = todaySchedule.filter(item => item.kind !== "break");
        const mondaySchedule = scheduleForDay(1).filter(item => item.kind !== "break").slice(0, 3);
        const mondayPiket = D.piket["1"] || null;
        const mondayNames = mondayPiket ? mondayPiket.students.map(id => studentById(id)).filter(Boolean) : [];
        const deadlines = effectiveTasks().filter(t => !isTaskDone(t.id)).sort((a, b) => taskDueDate(a) - taskDueDate(b)).slice(0, 3);
        const todayCard = isWeekend ? `<section class="card today-card">\n          <div class="section-head">\n            <h2>Hari ini</h2>\n            <a href="#/akademik" class="link-quiet">Jadwal</a>\n          </div>\n          <div class="weekend-state">\n            <span class="empty-icon">${icon("calendar")}</span>\n            <h3>Akhir pekan, kelas libur</h3>\n            <p>Tidak ada jadwal pelajaran. Berikut gambaran singkat hari Senin.</p>\n          </div>\n          <div class="weekend-preview">\n            <h3 class="mini-title">Senin</h3>\n            <ul class="mini-schedule">\n              ${mondaySchedule.map(item => `<li>\n                    <span class="mono">${esc(item.start)}</span>\n                    <span><strong>${esc(item.subject)}</strong><span class="muted">${esc(item.room || "")}</span></span>\n                  </li>`).join("")}\n            </ul>\n            ${mondayNames.length ? `<div class="piket-block">\n                    <h3 class="mini-title">Piket Senin</h3>\n                    <div class="piket-chips">${mondayNames.map(s => `<span class="piket-chip">${avatar(s, "avatar-xs")}${esc(s.nick)}</span>`).join("")}</div>\n                  </div>` : ""}\n          </div>\n        </section>` : `<section class="card today-card">\n          <div class="section-head">\n            <h2>Jadwal hari ini</h2>\n            <a href="#/akademik" class="link-quiet">Semua</a>\n          </div>\n          ${lessonsToday.length ? `<ul class="timeline timeline-compact">${lessonsToday.slice(0, 5).map(item => scheduleRow(item, true)).join("")}</ul>` : emptyState("calendar", "Belum ada jadwal", "Jadwal untuk hari ini belum diisi di js/data.js.")}\n          ${todayPiket ? `<div class="piket-block">\n                  <h3 class="mini-title">Piket · ${esc(todayPiket.area)}</h3>\n                  <div class="piket-chips">${todayPiket.students.map(id => studentById(id)).filter(Boolean).map(s => `<span class="piket-chip">${avatar(s, "avatar-xs")}${esc(s.nick)}</span>`).join("")}</div>\n                </div>` : ""}\n        </section>`;
        return `<div class="page home-page">\n      <div class="home-grid">\n        <section class="home-greet">\n          <p class="greeting-kicker mono">${esc(formatLong(now))}</p>\n          <h1 class="greeting-title">${greeting()}, <span class="accent-text">${esc(accountDisplayName())}</span>.</h1>\n          <p class="greeting-welcome">Selamat datang di web kelas X PPLG 1.</p>\n          <p class="greeting-sub">Seragam hari ini: <strong>${esc(D.uniforms[weekday] || "Seragam sekolah")}</strong></p>\n        </section>\n\n        ${ann ? `<div class="home-banner">${announcementBanner(ann)}</div>` : ""}\n\n        <div class="home-today">${todayCard}${instagramCard()}</div>\n\n        <section class="section home-deadline">\n          <div class="section-head">\n            <h2>Deadline terdekat</h2>\n            <a href="#/tugas" class="link-quiet">Lihat semua</a>\n          </div>\n          ${deadlines.length ? `<div class="deadline-list">${deadlines.map(task => {
            const due = dueMeta(taskDueDate(task));
            return `<button type="button" class="deadline-card" data-action="open-task" data-id="${esc(task.id)}">\n                      <span class="deadline-top">${badge(task.mapel, "soft")}<span class="badge badge-${due.tone}">${esc(due.label)}</span></span>\n                      <span class="deadline-title">${esc(task.title)}</span>\n                      <span class="deadline-meta mono">${icon("clock")} ${esc(formatShort(taskDueDate(task)))}</span>\n                    </button>`;
        }).join("")}</div>` : emptyState("check", "Tidak ada deadline", "Semua tugas sudah selesai. Waktunya istirahat.")}\n        </section>\n\n        <section class="section home-shortcut">\n          <div class="section-head"><h2>Pintasan cepat</h2></div>\n          <div class="quick-grid">\n            <a class="quick-btn" href="#/kas">${icon("wallet")}<span>Kas</span></a>\n            <a class="quick-btn" href="#/materi">${icon("book")}<span>Materi</span></a>\n            <a class="quick-btn" href="#/kelas?tab=absensi">${icon("users")}<span>Absensi</span></a>\n            <a class="quick-btn" href="#/galeri">${icon("image")}<span>Galeri</span></a>\n          </div>\n        </section>\n      </div>\n    </div>`;
    }
    function announcementBanner(a) {
        return `<button type="button" class="announce-banner" data-action="open-announcement" data-id="${esc(a.id)}">\n      <span class="announce-icon">${icon("bell")}</span>\n      <span class="announce-copy">\n        <span class="announce-label">Pengumuman${a.pinned ? " · Disematkan" : ""}</span>\n        <span class="announce-title">${esc(a.title)}</span>\n        <span class="announce-excerpt">${esc(a.body)}</span>\n      </span>\n      <span class="announce-chevron" aria-hidden="true">${icon("chevron-right")}</span>\n    </button>`;
    }
    function instagramCard() {
        const handle = classInstagram();
        if (!handle) {
            return `<div class="card instagram-card is-empty">\n        <span class="instagram-icon">${icon("instagram")}</span>\n        <span class="instagram-text"><strong>Instagram kelas</strong><span class="muted">Belum diatur. Admin bisa mengisi dari dashboard.</span></span>\n      </div>`;
        }
        return `<a class="card instagram-card" href="https://instagram.com/${encodeURIComponent(handle)}" target="_blank" rel="noopener noreferrer">\n      <span class="instagram-icon">${icon("instagram")}</span>\n      <span class="instagram-text"><strong>Instagram kelas</strong><span class="muted mono">@${esc(handle)}</span></span>\n      <span class="instagram-external" aria-hidden="true">${icon("external")}</span>\n    </a>`;
    }
    function renderAkademik() {
        const tabs = [ [ "jadwal", "Jadwal" ], [ "piket", "Piket" ] ];
        return `<div class="page">\n      ${pageHead("Jadwal", "Jadwal pelajaran dan piket harian.")}\n      ${segmented("akademik", tabs, state.akademikTab)}\n      ${state.akademikTab === "piket" ? renderPiket() : renderJadwal()}\n    </div>`;
    }
    function renderJadwal() {
        const day = state.akademikDay;
        const list = scheduleForDay(day);
        const isToday = day === jakartaNow().getDay();
        return `<section class="panel" aria-label="Jadwal pelajaran">\n      ${dayStrip(day)}\n      <div class="timeline">\n        ${list.length ? list.map(item => scheduleRow(item, isToday)).join("") : emptyState("calendar", "Belum ada jadwal", "Jadwal hari ini belum diisi.")}\n      </div>\n      <p class="hint">${icon("info")} Jadwal bisa berubah. Cek pengumuman kelas untuk info terbaru.</p>\n    </section>`;
    }
    function renderPiket() {
        const day = state.akademikDay;
        const piket = D.piket[String(day)];
        const members = piket ? piket.students.map(id => studentById(id)).filter(Boolean) : [];
        return `<section class="panel" aria-label="Jadwal piket">\n      ${dayStrip(day)}\n      <div class="card piket-card">\n        <div class="section-head">\n          <h2>Piket ${DAY_LONG[day]}</h2>\n          <span class="badge badge-muted mono">${members.length} orang</span>\n        </div>\n        ${members.length ? `<ul class="piket-list">\n                ${members.map(s => `<li>${avatar(s, "avatar-sm")}<span class="piket-person"><strong>${esc(s.nick)}</strong><span class="muted">#${pad2(s.absen)} · ${esc(s.name)}</span></span></li>`).join("")}\n              </ul>\n              <p class="piket-area">${icon("map-pin")} Area: <strong>${esc(piket.area)}</strong></p>` : emptyState("users", "Belum ada jadwal piket", "Isi jadwal piket di js/data.js.")}\n      </div>\n      <div class="card note-card">\n        <h3>Aturan piket</h3>\n        <ul class="check-list">\n          ${D.piketNotes.map(note => `<li>${icon("check")}<span>${esc(note)}</span></li>`).join("")}\n        </ul>\n      </div>\n    </section>`;
    }
    function renderTugas() {
        const done = effectiveDoneTasks();
        const tasks = effectiveTasks();
        const doneCount = tasks.filter(t => done.has(t.id)).length;
        const urgentCount = tasks.filter(t => !done.has(t.id) && dueMeta(taskDueDate(t)).diff <= 1).length;
        const filters = [ [ "semua", "Semua", tasks.length ], [ "urgent", "Urgent", urgentCount ], [ "selesai", "Selesai", doneCount ] ];
        const list = tasks.slice().sort((a, b) => {
            const aDone = done.has(a.id) ? 1 : 0;
            const bDone = done.has(b.id) ? 1 : 0;
            if (aDone !== bDone) return aDone - bDone;
            return taskDueDate(a) - taskDueDate(b);
        }).filter(t => {
            if (state.taskFilter === "urgent") return !done.has(t.id) && dueMeta(taskDueDate(t)).diff <= 1;
            if (state.taskFilter === "selesai") return done.has(t.id);
            return true;
        });
        return `<section class="panel" aria-label="Daftar tugas">\n      <div class="chip-row" role="group" aria-label="Filter tugas">\n        ${filters.map(([value, label, count]) => `<button type="button" class="chip${state.taskFilter === value ? " is-active" : ""}" data-action="task-filter" data-value="${value}" aria-pressed="${state.taskFilter === value}">${label} <span class="chip-count mono">${count}</span></button>`).join("")}\n      </div>\n      ${list.length ? `<ul class="task-list">${list.map(taskCard).join("")}</ul>` : emptyState("check", state.taskFilter === "selesai" ? "Belum ada tugas selesai" : "Tidak ada tugas di filter ini", state.taskFilter === "selesai" ? "Centang tugas yang sudah dikerjakan, nanti muncul di sini." : "Coba filter lain atau cek kembali nanti.")}\n    </section>`;
    }
    function renderTugasPage() {
        return `<div class="page">\n      ${pageHead("Tugas", "Deadline, status, dan detail tugas kelas.")}\n      ${renderTugas()}\n    </div>`;
    }
    function renderKelas() {
        const tabs = [ [ "struktur", "Struktur" ], [ "anggota", "Anggota" ], [ "absensi", "Absensi" ], [ "peraturan", "Aturan" ] ];
        return `<div class="page">\n      ${pageHead("Struktur Kelas", `Struktur pengurus, ${D.students.length} anggota, rekap absensi, dan peraturan.`)}\n      ${segmented("kelas", tabs, state.kelasTab)}\n      ${state.kelasTab === "struktur" ? renderStruktur() : state.kelasTab === "anggota" ? renderAnggota() : state.kelasTab === "peraturan" ? renderPeraturan() : renderAbsensi()}\n    </div>`;
    }
    function groupRoles(list) {
        const map = new Map;
        list.forEach(item => {
            if (!map.has(item.role)) map.set(item.role, []);
            map.get(item.role).push(item);
        });
        return Array.from(map.entries()).map(([role, items]) => ({
            role: role,
            items: items
        }));
    }
    function renderStruktur() {
        const structure = effectiveStructure();
        const wali = structure.waliKelas;
        const waliPseudo = {
            name: wali.name,
            nick: "Wali Kelas",
            absen: 17
        };
        const personRow = (item, index) => {
            const s = studentById(item.studentId);
            if (!s) return "";
            return `<li>\n        <button type="button" class="org-item${index === 0 ? " is-lead" : ""}" data-action="open-member" data-id="${esc(s.id)}">\n          ${avatar(s, index === 0 ? "avatar-sm" : "avatar-xs")}\n          <span class="org-item-text">\n            <span class="org-role mono">${esc(item.role)}</span>\n            <strong>${esc(s.nick)}</strong>\n          </span>\n          <span class="org-absen mono">#${pad2(s.absen)}</span>\n        </button>\n      </li>`;
        };
        return `<section class="structure-panel" aria-label="Struktur kelas">\n      <div class="structure-layout">\n        <div class="structure-left">\n          <div class="card structure-wali">\n            ${avatar(waliPseudo, "avatar-sm")}\n            <div class="structure-wali-info">\n              <span class="org-role mono">Wali Kelas</span>\n              <strong>${esc(wali.name)}</strong>\n              <span class="muted">${esc(wali.detail)}</span>\n            </div>\n          </div>\n\n          <div class="card structure-block">\n            <div class="structure-block-head">\n              <h2>Pengurus inti</h2>\n              <span class="badge badge-muted mono">${structure.inti.length}</span>\n            </div>\n            <ul class="org-list">${structure.inti.map(personRow).join("")}</ul>\n          </div>\n        </div>\n\n        <div class="card structure-block">\n          <div class="structure-block-head">\n            <h2>Seksi &amp; koordinator</h2>\n            <span class="badge badge-muted mono">${structure.seksi.length}</span>\n          </div>\n          <div class="seksi-groups">\n            ${groupRoles(structure.seksi).map(group => `<section class="seksi-group">\n                  <div class="seksi-group-head">\n                    <h3 class="org-role mono">${esc(group.role)}</h3>\n                    <span class="badge badge-muted mono">${group.items.length}</span>\n                  </div>\n                  <ul class="seksi-members">\n                    ${group.items.map(item => {
            const s = studentById(item.studentId);
            if (!s) return "";
            return `<li><button type="button" class="seksi-member" data-action="open-member" data-id="${esc(s.id)}">\n                          ${avatar(s, "avatar-xs")}\n                          <strong>${esc(s.nick)}</strong>\n                          <span class="mono">#${pad2(s.absen)}</span>\n                          ${icon("chevron-right")}\n                        </button></li>`;
        }).join("")}\n                  </ul>\n                </section>`).join("")}\n          </div>\n        </div>\n      </div>\n    </section>`;
    }
    function renderAnggota() {
        return `<section class="panel" aria-label="Daftar anggota">\n      <label class="search-field" for="member-search">\n        ${icon("search")}\n        <span class="sr-only">Cari anggota</span>\n        <input id="member-search" type="search" placeholder="Cari nama atau nomor absen" autocomplete="off" data-search="members" value="${esc(state.memberQuery)}">\n      </label>\n      <div id="member-results">${memberResultsHtml()}</div>\n    </section>`;
    }
    function renderAbsensi() {
        const month = state.absensiMonth;
        const records = attendanceForMonth(month).slice().sort((a, b) => b.date.localeCompare(a.date));
        const counts = attendanceCounts(records);
        const groups = [];
        records.forEach(record => {
            const group = groups.find(g => g.date === record.date);
            if (group) group.items.push(record); else groups.push({
                date: record.date,
                items: [ record ]
            });
        });
        return `<section class="panel" aria-label="Rekap absensi">\n      <label class="select-field" for="absensi-month">\n        <span>Bulan</span>\n        <select id="absensi-month" data-select="absensi-month">\n          ${effectiveAttendanceMonths().map(m => `<option value="${esc(m)}"${m === month ? " selected" : ""}>${esc(formatMonth(m))}</option>`).join("")}\n        </select>\n      </label>\n\n      <div class="stat-grid">\n        <div class="stat-card stat-accent"><span class="stat-label">Sakit</span><strong class="stat-value mono">${counts.sakit}</strong></div>\n        <div class="stat-card stat-yellow"><span class="stat-label">Izin</span><strong class="stat-value mono">${counts.izin}</strong></div>\n        <div class="stat-card stat-red"><span class="stat-label">Alpa</span><strong class="stat-value mono">${counts.alpa}</strong></div>\n      </div>\n\n      <div class="card log-card">\n        <div class="section-head">\n          <h2>Log per tanggal</h2>\n          <span class="muted mono">${records.length} catatan</span>\n        </div>\n        ${groups.length ? groups.map(group => {
            const date = parseISODate(group.date);
            return `<div class="log-group">\n                    <h3 class="log-date mono">${esc(DAY_LONG[date.getDay()])}, ${esc(formatShort(date))}</h3>\n                    <ul class="log-list">\n                      ${group.items.map(record => {
                const s = studentById(record.studentId);
                return `<li class="log-item">\n                            <span class="log-person">\n                              ${avatar(s || {
                    name: "Siswa",
                    nick: "Siswa",
                    absen: 0
                }, "avatar-xs")}\n                              <span class="log-person-text">\n                                <span><strong>${esc(s ? s.nick : "Siswa")}</strong> <span class="muted mono">#${s ? pad2(s.absen) : "??"}</span></span>\n                                <span class="log-note muted">${esc(record.note || "")}</span>\n                              </span>\n                            </span>\n                            ${badge(statusLabel(record.status), statusTone(record.status))}\n                          </li>`;
            }).join("")}\n                    </ul>\n                  </div>`;
        }).join("") : emptyState("check", "Tidak ada catatan", "Semua siswa hadir pada bulan ini.")}\n      </div>\n    </section>`;
    }
    function renderPeraturan() {
        return `<section class="panel" aria-label="Peraturan kelas">\n      <div class="card rules-card">\n        <div class="section-head">\n          <h2>Peraturan X PPLG 1</h2>\n          <span class="muted mono">${D.classRules.length} aturan</span>\n        </div>\n        <ol class="rules-list">\n          ${D.classRules.map((rule, index) => `<li><span class="rule-num mono">${pad2(index + 1)}</span><span>${esc(rule)}</span></li>`).join("")}\n        </ol>\n      </div>\n    </section>`;
    }
    function renderProfil() {
        const profile = accountProfile();
        const displayName = accountDisplayName();
        return `<div class="page page-narrow">\n      ${pageHead("Profil", "Informasi akunmu.")}\n\n      <section class="card account-card">\n        <div class="account-card-top">\n          <span class="org-role mono">Akun siswa</span>\n          <button type="button" class="icon-btn" data-action="open-account-settings" aria-label="Pengaturan akun">${icon("sliders")}</button>\n        </div>\n        <div class="profile-head">\n          ${accountAvatar(profile, "avatar-lg")}\n          <div class="profile-identity">\n            <h2>${esc(displayName)}</h2>\n            <p class="muted mono">${ownerNisn() ? `NISN ${esc(ownerNisn())}` : "NISN belum diatur di perangkat ini"}</p>\n          </div>\n        </div>\n        <p class="account-bio">${profile.bio ? esc(profile.bio) : '<span class="muted">Belum ada bio.</span>'}</p>\n        <div class="social-links">\n          ${profile.instagram ? `<a class="social-link" href="https://instagram.com/${encodeURIComponent(profile.instagram)}" target="_blank" rel="noopener noreferrer">${icon("instagram")} @${esc(profile.instagram)}</a>` : `<span class="social-empty">${icon("instagram")} Instagram belum diisi</span>`}\n          ${profile.github ? `<a class="social-link" href="https://github.com/${encodeURIComponent(profile.github)}" target="_blank" rel="noopener noreferrer">${icon("github")} ${esc(profile.github)}</a>` : `<span class="social-empty">${icon("github")} GitHub belum diisi</span>`}\n        </div>\n      </section>\n    </div>`;
    }
    function openAccountSettingsSheet() {
        const profile = accountProfile();
        const displayName = accountDisplayName();
        openSheet("Pengaturan akun", `<div class="account-settings">\n      <div class="profile-head">\n        ${accountAvatar(profile, "avatar-lg")}\n        <div class="profile-identity">\n          <h3>${esc(displayName)}</h3>\n          <p class="muted mono">${ownerNisn() ? `NISN ${esc(ownerNisn())}` : "NISN belum diatur"}</p>\n        </div>\n      </div>\n\n      <div class="photo-actions">\n        <button type="button" class="btn btn-secondary btn-sm" data-action="pick-photo">${icon("image")} Ganti foto</button>\n        ${profile.photo ? `<button type="button" class="btn btn-ghost btn-sm" data-action="remove-photo">Hapus foto</button>` : ""}\n        <input id="photo-file" type="file" accept="image/*" hidden data-photo-input>\n      </div>\n\n      <form id="account-profile-form" class="admin-form" novalidate>\n        \n        <label class="field" for="ap-bio"><span>Bio</span><textarea id="ap-bio" name="bio" rows="3" maxlength="160">${esc(profile.bio)}</textarea></label>\n        <div class="admin-form-grid">\n          <label class="field" for="ap-instagram"><span>Instagram (tanpa @)</span><input id="ap-instagram" name="instagram" value="${esc(profile.instagram)}" placeholder="username"></label>\n          <label class="field" for="ap-github"><span>GitHub</span><input id="ap-github" name="github" value="${esc(profile.github)}" placeholder="username"></label>\n        </div>\n        <p class="form-error" id="account-profile-error" role="alert"></p>\n        <button type="submit" class="btn btn-primary">${icon("check")} Simpan profil</button>\n      </form>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Ganti password</h3></div>\n        <form id="account-password-form" class="admin-form" novalidate>\n          ${passwordInput("ap-current", "currentPassword", "Password saat ini", "current-password")}\n          <div class="admin-form-grid">\n            ${passwordInput("ap-new", "newPassword", "Password baru", "new-password")}\n            ${passwordInput("ap-confirm", "confirmPassword", "Ulangi password baru", "new-password")}\n          </div>\n          <p class="form-error" id="account-password-error" role="alert"></p>\n          <button type="submit" class="btn btn-primary">${icon("lock")} Simpan password</button>\n        </form>\n        <p class="hint">${icon("info")} Demo lokal: password hanya tersimpan di browser ini, bukan di server.</p>\n      </div>\n    </div>`);
    }
    function renderLainnya() {
        const hub = [ {
            href: "#/kas",
            iconName: "wallet",
            title: "Keuangan Kelas",
            sub: `Saldo ${formatRupiah(financeBalance())}`
        }, {
            href: "#/galeri",
            iconName: "image",
            title: "Galeri",
            sub: `${effectiveGalleryItems().length} momen terdokumentasi`
        }, {
            href: "#/materi",
            iconName: "book",
            title: "Pembelajaran",
            sub: `${effectiveMaterials().length} modul & catatan`
        }, {
            href: "#/profil",
            iconName: "user",
            title: "Profil",
            sub: "Bio dan sosial media anggota"
        }, {
            href: "#/menfess",
            iconName: "message",
            title: "Menfess Anonim",
            sub: "Kirim pesan tanpa nama"
        } ];
        return `<div class="page">\n      ${pageHead("Lainnya", "Menu kelas, pengaturan, dan info website.")}\n\n      <div class="hub-grid">\n        ${hub.map(item => `<a class="hub-card" href="${item.href}">\n              <span class="hub-icon">${icon(item.iconName)}</span>\n              <span class="hub-text"><strong>${esc(item.title)}</strong><span class="muted">${esc(item.sub)}</span></span>\n              <span class="hub-chevron" aria-hidden="true">${icon("chevron-right")}</span>\n            </a>`).join("")}\n      </div>\n\n      <div class="settings-list">\n        <div class="settings-row">\n          <span class="settings-icon">${icon("moon")}</span>\n          <span class="settings-label">Mode gelap<small>Simpan pilihan di perangkat ini</small></span>\n          <button type="button" class="switch theme-toggle" role="switch" aria-checked="false" aria-label="Mode gelap" data-action="toggle-theme"><span class="switch-thumb"></span></button>\n        </div>\n        <button type="button" class="settings-row" data-action="open-info">\n          <span class="settings-icon">${icon("info")}</span>\n          <span class="settings-label">Info website<small>Versi ${esc(D.meta.version)} · changelog</small></span>\n          ${icon("chevron-right")}\n        </button>\n      </div>\n\n      <section class="section">\n        <div class="section-head"><h2>Dashboard</h2></div>\n        <div class="role-entry-grid">\n          ${[ {
            role: "admin",
            label: "Admin",
            sub: "Semua menu",
            iconName: "grid"
        }, {
            role: "sekretaris",
            label: "Sekretaris",
            sub: "Konten kelas",
            iconName: "file"
        }, {
            role: "bendahara",
            label: "Bendahara",
            sub: "Keuangan",
            iconName: "wallet"
        } ].filter(entry => canOpenDashboard(entry.role)).map(entry => `<a class="role-entry" href="#/admin?role=${entry.role}">\n                ${icon(entry.iconName)}\n                <span>${esc(entry.label)}</span>\n                <small>${esc(entry.sub)}</small>\n              </a>`).join("")}\n        </div>\n      </section>\n    </div>`;
    }
    function renderKas() {
        const category = normaliseFinanceCategory(state.kasCategory);
        const totals = categoryTotals(category);
        const mutations = mutationsFor(category).slice().sort((a, b) => b.date.localeCompare(a.date));
        const months = effectiveKasMonths();
        if (months.length && !months.includes(state.kasMonth)) state.kasMonth = months[0];
        const paidCount = effectiveKasPaid(state.kasMonth).length;
        const dues = effectiveDues();
        const poeDaily = effectivePoeIbuDaily();
        const categoryNote = category === "kas" ? `${dues > 0 ? `Iuran ${formatRupiah(dues)} per siswa per bulan.` : "Iuran siswa belum diatur admin."} Saldo dihitung dari mutasi yang tercatat.` : category === "poe-ibu" ? `Iuran harian ${formatRupiah(poeDaily)} per siswa. Dicatat oleh bendahara.` : "Dana acara dengan nominal bebas. Dicatat oleh bendahara.";
        return `<div class="page">\n      ${pageHead("Keuangan Kelas", "Kas, Poe Ibu, Udunan, dan status iuran dalam satu tempat.")}\n\n      <section class="card balance-card">\n        <span class="balance-label">Total keuangan</span>\n        <strong class="balance-value mono">${formatRupiah(financeBalance())}</strong>\n        <div class="balance-chips">\n          ${FINANCE_CATEGORIES.map(c => `<span class="badge badge-soft">${esc(c.label)} ${formatRupiah(categoryTotals(c.id).balance)}</span>`).join("")}\n        </div>\n      </section>\n\n      <div class="chip-row" role="group" aria-label="Pilih kategori keuangan">\n        ${FINANCE_CATEGORIES.map(c => `<button type="button" class="chip${c.id === category ? " is-active" : ""}" data-action="finance-filter" data-value="${c.id}" aria-pressed="${c.id === category}">${esc(c.label)}</button>`).join("")}\n      </div>\n\n      <div class="kas-grid">\n        <div class="kas-main">\n          <section class="card balance-card">\n            <span class="balance-label">Saldo ${esc(financeLabel(category))}</span>\n            <strong class="balance-value mono">${formatRupiah(totals.balance)}</strong>\n            <div class="balance-chips">\n              <span class="badge badge-green">Masuk ${formatRupiah(totals.income)}</span>\n              <span class="badge badge-red">Keluar ${formatRupiah(totals.expense)}</span>\n            </div>\n            <p class="hint">${categoryNote}</p>\n          </section>\n\n          <section class="section">\n            <div class="section-head"><h2>Mutasi ${esc(financeLabel(category))}</h2><span class="muted mono">${mutations.length} transaksi</span></div>\n            ${mutations.length ? `<ul class="card mutation-list">\n                    ${mutations.map(m => `<li class="mutation-item">\n                          <span class="mutation-icon ${m.type === "masuk" ? "is-in" : "is-out"}">${icon(m.type === "masuk" ? "plus" : "minus")}</span>\n                          <span class="mutation-body">\n                            <strong>${esc(m.desc)}</strong>\n                            <span class="mono muted">${esc(formatShort(parseISODate(m.date)))}</span>\n                          </span>\n                          <span class="mutation-amount mono ${m.type === "masuk" ? "is-in" : "is-out"}">${m.type === "masuk" ? "+" : "-"}${formatRupiah(m.amount)}</span>\n                        </li>`).join("")}\n                  </ul>` : emptyState("wallet", "Belum ada mutasi", `Belum ada catatan untuk ${financeLabel(category)}.`)}\n          </section>\n        </div>\n\n        ${category === "kas" ? `<section class="card status-card kas-side">\n                <div class="section-head"><h2>Status iuran</h2></div>\n                <label class="select-field" for="kas-month-select">\n                  <span>Bulan</span>\n                  <select id="kas-month-select" data-select="kas-month">\n                    ${months.map(m => `<option value="${esc(m)}"${m === state.kasMonth ? " selected" : ""}>${esc(formatMonth(m))}</option>`).join("")}\n                  </select>\n                </label>\n                <p class="status-summary"><strong class="mono">${paidCount}/${D.students.length}</strong> lunas · <span class="mono">${formatRupiah(paidCount * dues)}</span> terkumpul</p>\n                <label class="search-field" for="kas-search">\n                  ${icon("search")}\n                  <span class="sr-only">Cari siswa</span>\n                  <input id="kas-search" type="search" placeholder="Cari nama / absen" autocomplete="off" data-search="kas" value="${esc(state.kasQuery)}">\n                </label>\n                <div id="kas-status-list">${kasStatusHtml()}</div>\n              </section>` : `<section class="card status-card kas-side">\n                <div class="section-head"><h2>${esc(financeLabel(category))}</h2></div>\n                <p class="muted">${category === "poe-ibu" ? `Iuran harian sebesar ${formatRupiah(poeDaily)}.` : "Dana acara dengan nominal bebas."}</p>\n                <p class="hint">${icon("info")} Saldo kategori ini terpisah dari Kas utama, tetapi ikut dihitung di total keuangan kelas.</p>\n              </section>`}\n      </div>\n    </div>`;
    }
    const albumIcon = album => ({
        Kelas: "users",
        Praktik: "code",
        Kegiatan: "trophy"
    }[album] || "camera");
    function galleryVisual(item, large) {
        if (item.image) {
            return `<span class="gal-visual gal-photo${large ? " gal-visual-lg" : ""}">\n        <img src="${esc(item.image)}" alt="" width="640" height="480"${large ? "" : ' loading="lazy"'}>\n      </span>`;
        }
        return `<span class="gal-visual tone-${Number(item.tone) || 1}${large ? " gal-visual-lg" : ""}" aria-hidden="true">\n      <span class="gal-frame"></span>\n      ${icon(albumIcon(item.album), "gal-icon")}\n      <span class="gal-album mono">${esc(item.album)}</span>\n    </span>`;
    }
    function renderGaleri() {
        const galleryItems = effectiveGalleryItems();
        const albums = [ "Semua" ].concat(effectiveGalleryAlbums());
        const activeAlbum = state.galleryAlbum === "Semua" || albums.includes(state.galleryAlbum) ? state.galleryAlbum : "Semua";
        const items = activeAlbum === "Semua" ? galleryItems : galleryItems.filter(item => item.album === activeAlbum);
        return `<div class="page">\n      ${pageHead("Galeri", "Dokumentasi kegiatan dan momen kelas.")}\n      <div class="chip-row" role="group" aria-label="Filter album">\n        ${albums.map(album => `<button type="button" class="chip${activeAlbum === album ? " is-active" : ""}" data-action="gallery-filter" data-value="${esc(album)}" aria-pressed="${activeAlbum === album}">${esc(album)}</button>`).join("")}\n      </div>\n      ${items.length ? `<div class="gallery-grid">${items.map(item => `<button type="button" class="gallery-card" data-action="open-gallery" data-id="${esc(item.id)}">\n                  ${galleryVisual(item, false)}\n                  <span class="gal-title">${esc(item.title)}</span>\n                  <span class="gal-date mono">${esc(formatShort(parseISODate(item.date)))}</span>\n                </button>`).join("")}</div>` : emptyState("image", "Belum ada foto", "Album ini masih kosong.")}\n      <p class="hint">${icon("info")} Visual masih placeholder. Ganti dengan foto asli di folder assets/img lalu sesuaikan js/data.js.</p>\n    </div>`;
    }
    const materialIcon = type => ({
        Drive: "folder",
        GitHub: "github",
        PDF: "file",
        Catatan: "book"
    }[type] || "link");
    function renderMateri() {
        const materials = effectiveMaterials();
        const subjects = effectiveSubjects();
        const active = state.materiMapel === "semua" || subjects.includes(state.materiMapel) ? state.materiMapel : "semua";
        const items = active === "semua" ? materials : materials.filter(m => m.mapel === active);
        const hasDemo = items.some(m => /example\.com/.test(m.url));
        return `<div class="page">\n      ${pageHead("Pembelajaran", "Modul, catatan, dan tautan belajar kelas.")}\n      <div class="chip-row" role="group" aria-label="Filter mata pelajaran">\n        <button type="button" class="chip${active === "semua" ? " is-active" : ""}" data-action="materi-filter" data-value="semua" aria-pressed="${active === "semua"}">Semua</button>\n        ${subjects.map(subject => `<button type="button" class="chip${active === subject ? " is-active" : ""}" data-action="materi-filter" data-value="${esc(subject)}" aria-pressed="${active === subject}">${esc(subject)}</button>`).join("")}\n      </div>\n      ${hasDemo ? `<p class="hint">${icon("info")} Sebagian tautan masih placeholder demo. Ganti URL di js/data.js dengan modul asli.</p>` : ""}\n      ${items.length ? `<div class="materi-grid">${items.map(m => `<a class="materi-card" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">\n                  <span class="materi-type">${icon(materialIcon(m.type))}</span>\n                  <span class="materi-body">\n                    <span class="materi-top">\n                      ${badge(m.mapel, "soft")}\n                      <span class="badge badge-muted">${esc(m.type)}</span>\n                      <span class="mono muted materi-date">${esc(formatShort(parseISODate(m.date)))}</span>\n                    </span>\n                    <strong class="materi-title">${esc(m.title)}</strong>\n                    <span class="materi-note muted">${esc(m.note)}</span>\n                  </span>\n                  <span class="materi-link" aria-hidden="true">${icon("external")}</span>\n                </a>`).join("")}</div>` : emptyState("book", "Belum ada materi", "Tambahkan materi di js/data.js.")}\n    </div>`;
    }
    const KATA_KASAR = [ "anjing", "bangsat", "kontol", "memek", "goblok", "tolol", "bego", "idiot", "babi" ];
    function maskKasar(text) {
        let result = text;
        KATA_KASAR.forEach(word => {
            const pattern = new RegExp("\\b" + word + "\\w*", "gi");
            result = result.replace(pattern, match => match.charAt(0) + "*".repeat(Math.max(1, match.length - 1)));
        });
        return result;
    }
    function renderMenfess() {
        const count = menfessAll().length;
        return `<div class="page">\n      ${pageHead("Menfess Anonim", "Sampaikan pesan tanpa nama. Tetap sopan dan bermanfaat.")}\n      <div class="menfess-layout">\n        <form class="card menfess-form" id="menfess-form" novalidate>\n          <h2>Kirim pesan</h2>\n          <label class="field" for="menfess-text">\n            <span>Pesanmu</span>\n            <textarea id="menfess-text" name="text" rows="5" maxlength="280" minlength="10" placeholder="Tulis pesan, saran, atau apresiasi untuk kelas..." required></textarea>\n          </label>\n          <div class="form-foot">\n            <span class="hint"><span class="mono" id="menfess-count">0</span>/280 · tanpa nama</span>\n            <button class="btn btn-primary" type="submit">Kirim</button>\n          </div>\n          <p class="form-error" id="menfess-error" role="alert">${esc(state.menfessError)}</p>\n          <p class="hint">${supabaseClient ? "Pesan tersimpan di server kelas." : "Pesan disimpan di browser ini saja."} Kata kasar disamarkan otomatis.</p>\n        </form>\n\n        <section class="menfess-feed" aria-label="Feed menfess">\n          <div class="section-head">\n            <h2>Feed menfess</h2>\n            <span class="muted mono" id="menfess-count-label">${count} pesan</span>\n          </div>\n          <div id="menfess-feed-list">${menfessListHtml()}</div>\n        </section>\n      </div>\n    </div>`;
    }
    function renderGate() {
        return state.forcePassword ? renderSetupPassword() : renderLoginGate();
    }
    function renderAdmin() {
        if (!canOpenDashboard(state.dashboardRole)) return renderDashboardDenied();
        return renderAdminDashboard();
    }
    function renderDashboardDenied() {
        return `<div class="page page-narrow">\n      <div class="card empty-state">\n        <span class="empty-icon">${icon("lock")}</span>\n        <h1>Akses dashboard terbatas</h1>\n        <p>Akun ini belum punya role Admin, Sekretaris, atau Bendahara. Hubungi admin kelas.</p>\n        <a class="btn btn-secondary" href="#/">Kembali ke beranda</a>\n      </div>\n    </div>`;
    }
    function renderLoginGate() {
        return `<div class="login-page">\n      <div class="login-card card">\n        <span class="login-logo" aria-hidden="true"></span>\n        <h1 class="login-title">Welcome to Class <span class="accent-text">X PPLG 1</span> Website</h1>\n        <form id="admin-form" class="login-form" novalidate>\n          <label class="field" for="admin-nisn">\n            <span>NISN</span>\n            <input id="admin-nisn" name="nisn" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="username" placeholder="10 digit NISN" required>\n          </label>\n          ${passwordInput("admin-password", "password", "Password", "current-password")}\n          \n          <div class="login-row">\n            <button type="button" class="link-quiet login-forgot" data-action="open-forgot">Lupa password?</button>\n          </div>\n          <p class="form-error" id="admin-error" role="alert">${esc(state.adminError)}</p>\n          <button class="btn btn-primary btn-block" type="submit">Masuk</button>\n        </form>\n      </div>\n    </div>`;
    }
    function renderSetupPassword() {
        return `<div class="login-page">\n      <div class="login-card card">\n        <span class="login-logo" aria-hidden="true"></span>\n        <h1 class="login-title">Buat password baru</h1>\n        <p class="login-sub">Kamu masih memakai password awal. Buat password sendiri dulu sebelum masuk dashboard.</p>\n        <form id="setup-password-form" class="login-form" novalidate>\n          ${passwordInput("setup-password", "newPassword", "Password baru", "new-password")}\n          ${passwordInput("setup-confirm", "confirmPassword", "Ulangi password baru", "new-password")}\n          <p class="form-error" id="setup-password-error" role="alert"></p>\n          <button class="btn btn-primary btn-block" type="submit">${icon("check")} Simpan dan masuk</button>\n        </form>\n        <button type="button" class="link-quiet login-forgot" data-action="admin-logout">Keluar</button>\n        <p class="login-foot">Password disimpan di browser ini, bukan di server.</p>\n      </div>\n    </div>`;
    }
    function renderAdminDashboard() {
        const finance = financeBalance();
        const pending = pendingResetCount();
        const role = state.dashboardRole;
        const allowed = allowedAdminTabs(role);
        const allTabs = [ [ "tugas", "Tugas" ], [ "kas", "Keuangan" ], [ "absensi", "Absensi" ], [ "pengumuman", "Pengumuman" ], [ "galeri", "Galeri" ], [ "materi", "Pembelajaran" ], [ "kelola", "Kelola Kelas" ], [ "akun-kelas", "Akun Kelas" ], [ "akun-siswa", "Akun Siswa" ], [ "keamanan", "Keamanan" ], [ "permintaan", pending ? `Permintaan (${pending})` : "Permintaan" ] ];
        const tabs = allowed ? allTabs.filter(([value]) => allowed.includes(value)) : allTabs;
        if (!tabs.some(([value]) => value === state.adminTab)) state.adminTab = tabs[0][0];
        const views = {
            tugas: adminTasksPanel,
            kas: adminKasPanel,
            absensi: adminAttendancePanel,
            pengumuman: adminAnnouncementsPanel,
            galeri: adminGalleryPanel,
            materi: adminMaterialsPanel,
            kelola: adminKelolaPanel,
            "akun-kelas": adminClassAccountPanel,
            "akun-siswa": adminStudentAccountsPanel,
            keamanan: adminAccountPanel,
            permintaan: adminResetRequestsPanel
        };
        const activeView = views[state.adminTab] || views.tugas;
        const stats = [];
        if (!allowed || allowed.includes("tugas")) stats.push(`<div class="stat-card stat-accent"><span class="stat-label">Tugas</span><strong class="stat-value mono">${effectiveTasks().length}</strong></div>`);
        if (!allowed || allowed.includes("kas")) stats.push(`<div class="stat-card stat-green"><span class="stat-label">Saldo keuangan</span><strong class="stat-value mono stat-money">${formatRupiah(finance)}</strong></div>`);
        if (!allowed || allowed.includes("absensi")) stats.push(`<div class="stat-card stat-yellow"><span class="stat-label">Catatan absensi</span><strong class="stat-value mono">${effectiveAttendance().length}</strong></div>`);
        return `<div class="page">\n      <div class="page-head admin-head">\n        <div>\n          <h1>Dashboard ${esc(roleLabel(role))}</h1>\n          <p>${role === "bendahara" ? "Kelola Kas, Poe Ibu, dan Udunan." : role === "sekretaris" ? "Kelola konten dan struktur kelas." : "Kelola data kelas langsung dari browser."}</p>\n        </div>\n        <button type="button" class="btn btn-secondary" data-action="admin-logout">${icon("logout")} Keluar</button>\n      </div>\n\n      ${supabaseClient ? "" : `<div class="callout callout-warn">\n        ${icon("info")}\n        <p><strong>Mode demo lokal.</strong> Semua perubahan tersimpan di browser ini (localStorage), bukan di server. Data yang sama di semua perangkat butuh koneksi Supabase.</p>\n      </div>`}\n\n      <div class="admin-stats admin-stats-${stats.length}">\n        ${stats.join("")}\n      </div>\n\n      <div class="tab-scroller">\n        <button type="button" class="tab-arrow" data-action="scroll-tabs" data-dir="-1" aria-label="Geser tab ke kiri">${icon("chevron-left")}</button>\n        ${segmented("admin", tabs, state.adminTab, "scroll")}\n        <button type="button" class="tab-arrow" data-action="scroll-tabs" data-dir="1" aria-label="Geser tab ke kanan">${icon("chevron-right")}</button>\n      </div>\n\n      <div class="card admin-table-card">\n        ${activeView()}\n      </div>\n    </div>`;
    }
    function adminPanelHead(title, count, collection, addLabel) {
        return `<div class="section-head admin-panel-head">\n      <h2>${esc(title)} <span class="admin-count mono">${count}</span></h2>\n      <button type="button" class="btn btn-primary btn-sm" data-action="admin-add" data-collection="${esc(collection)}">${icon("plus")} ${esc(addLabel)}</button>\n    </div>`;
    }
    function recordActions(collection, id, label) {
        return `<div class="admin-record-actions">\n      <button type="button" class="icon-btn" data-action="admin-edit" data-collection="${esc(collection)}" data-id="${esc(id)}" aria-label="Edit ${esc(label)}">${icon("edit")}</button>\n      <button type="button" class="icon-btn" data-action="admin-delete" data-collection="${esc(collection)}" data-id="${esc(id)}" aria-label="Hapus ${esc(label)}">${icon("trash")}</button>\n    </div>`;
    }
    function adminTasksPanel() {
        const tasks = effectiveTasks().slice().sort((a, b) => taskDueDate(a) - taskDueDate(b));
        return `<div class="admin-panel">\n      ${adminPanelHead("Data tugas", tasks.length, "tasks", "Tugas")}\n      ${tasks.length ? `<ul class="admin-record-list">${tasks.map(task => {
            const due = dueMeta(taskDueDate(task));
            return `<li class="admin-record">\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(task.title)}</span>\n                    <span class="admin-record-meta">${badge(task.mapel, "soft")}${badge(due.label, due.tone)}<span class="mono muted">${esc(formatShort(taskDueDate(task)))}</span></span>\n                  </span>\n                  ${recordActions("tasks", task.id, task.title)}\n                </li>`;
        }).join("")}</ul>` : emptyState("check", "Belum ada tugas", "Tambahkan tugas pertama untuk kelas.")}\n    </div>`;
    }
    function adminKasPanel() {
        const category = normaliseFinanceCategory(state.adminKasCategory);
        const totals = categoryTotals(category);
        const mutations = mutationsFor(category).slice().sort((a, b) => b.date.localeCompare(a.date));
        const months = effectiveKasMonths();
        const month = months.includes(state.adminKasMonth) ? state.adminKasMonth : months[0] || "";
        const paid = new Set(effectiveKasPaid(month));
        const dues = effectiveDues();
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head">\n        <h2>Keuangan <span class="admin-count mono">${formatRupiah(financeBalance())}</span></h2>\n        <div class="admin-head-actions">\n          <button type="button" class="btn btn-primary btn-sm" data-action="admin-add" data-collection="kasMutations" data-kind="masuk" data-category="${category}">${icon("plus")} Tambah</button>\n          <button type="button" class="btn btn-secondary btn-sm" data-action="admin-add" data-collection="kasMutations" data-kind="keluar" data-category="${category}">${icon("minus")} Kurangi</button>\n        </div>\n      </div>\n\n      <div class="chip-row" role="group" aria-label="Kategori keuangan admin">\n        ${FINANCE_CATEGORIES.map(c => `<button type="button" class="chip${c.id === category ? " is-active" : ""}" data-action="admin-finance-filter" data-value="${c.id}" aria-pressed="${c.id === category}">${esc(c.label)}</button>`).join("")}\n      </div>\n\n      <div class="admin-balance">\n        <span class="admin-balance-label">Saldo ${esc(financeLabel(category))}</span>\n        <strong class="admin-balance-value mono">${formatRupiah(totals.balance)}</strong>\n        <div class="balance-chips">\n          <span class="badge badge-green">Masuk ${formatRupiah(totals.income)}</span>\n          <span class="badge badge-red">Keluar ${formatRupiah(totals.expense)}</span>\n        </div>\n      </div>\n      ${mutations.length ? `<ul class="admin-record-list">${mutations.map(m => `<li class="admin-record">\n                  <span class="mutation-icon ${m.type === "masuk" ? "is-in" : "is-out"}">${icon(m.type === "masuk" ? "plus" : "minus")}</span>\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(m.desc)}</span>\n                    <span class="admin-record-meta"><span class="mono muted">${esc(formatShort(parseISODate(m.date)))}</span><span class="mono ${m.type === "masuk" ? "amount-in" : "amount-out"}">${m.type === "masuk" ? "+" : "-"}${formatRupiah(m.amount)}</span></span>\n                  </span>\n                  ${recordActions("kasMutations", m.id, m.desc)}\n                </li>`).join("")}</ul>` : emptyState("wallet", "Belum ada mutasi", "Catat pemasukan atau pengeluaran pertama.")}\n\n      ${category === "kas" ? adminDuesPanels(month, paid, dues, months) : ""}\n    </div>`;
    }
    function adminDuesPanels(month, paid, dues, months) {
        return `<div class="admin-subcard">\n      <div class="section-head">\n        <h3>Iuran per siswa</h3>\n        <span class="muted mono">${dues > 0 ? formatRupiah(dues) : "belum diatur"}</span>\n      </div>\n      <form id="dues-form" class="admin-form" novalidate>\n        <div class="admin-form-grid">\n          <label class="field" for="af-dues"><span>Nominal iuran bulanan (Rp)</span><input id="af-dues" name="dues" type="number" min="0" step="500" inputmode="numeric" value="${dues}"></label>\n          <label class="field" for="af-poe-daily"><span>Iuran harian Poe Ibu (Rp)</span><input id="af-poe-daily" name="poeDaily" type="number" min="0" step="500" inputmode="numeric" value="${effectivePoeIbuDaily()}"></label>\n        </div>\n        <p class="hint">Dipakai untuk menghitung total iuran terkumpul dan nominal default Poe Ibu. Isi 0 kalau belum ditentukan.</p>\n        <p class="form-error" id="dues-error" role="alert"></p>\n        <button type="submit" class="btn btn-secondary btn-sm">Simpan iuran</button>\n      </form>\n    </div>\n\n    <div class="admin-subcard">\n      <div class="section-head">\n        <h3>Iuran bulanan</h3>\n        ${badge(`${paid.size}/${D.students.length} lunas`, "green")}\n      </div>\n      <label class="select-field" for="admin-kas-month">\n        <span>Bulan</span>\n        <select id="admin-kas-month" data-select="admin-kas-month">\n          ${months.map(m => `<option value="${esc(m)}"${m === month ? " selected" : ""}>${esc(formatMonth(m))}</option>`).join("")}\n        </select>\n      </label>\n      <ul class="paid-list">\n        ${D.students.map(s => {
            const isPaid = paid.has(s.id);
            return `<li class="paid-row">\n              ${avatar(s, "avatar-xs")}\n              <span class="paid-person"><strong>${esc(s.nick)}</strong><span class="muted mono">#${pad2(s.absen)}</span></span>\n              <button type="button" class="paid-check" role="checkbox" aria-checked="${isPaid}" aria-label="${isPaid ? "Tandai belum lunas" : "Tandai lunas"} ${esc(s.nick)} ${esc(formatMonth(month))}" data-action="toggle-paid" data-student="${esc(s.id)}" data-month="${esc(month)}">${icon("check")}</button>\n            </li>`;
        }).join("")}\n      </ul>\n    </div>`;
    }
    function adminAttendancePanel() {
        const records = effectiveAttendance().slice().sort((a, b) => b.date.localeCompare(a.date));
        return `<div class="admin-panel">\n      ${adminPanelHead("Catatan absensi", records.length, "attendance", "Absensi")}\n      ${records.length ? `<ul class="admin-record-list">${records.map(record => {
            const s = studentById(record.studentId);
            return `<li class="admin-record">\n                  ${avatar(s || {
                name: "Siswa",
                nick: "Siswa",
                absen: 0
            }, "avatar-xs")}\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(s ? s.nick : "Siswa")} · ${esc(formatShort(parseISODate(record.date)))}</span>\n                    <span class="admin-record-meta">${badge(statusLabel(record.status), statusTone(record.status))}<span class="muted">${esc(record.note || "")}</span></span>\n                  </span>\n                  ${recordActions("attendance", record.id, `${s ? s.nick : "Siswa"} ${record.date}`)}\n                </li>`;
        }).join("")}</ul>` : emptyState("users", "Belum ada catatan", "Catat siswa yang sakit, izin, atau alpa.")}\n    </div>`;
    }
    function adminAnnouncementsPanel() {
        const list = effectiveAnnouncements().slice().sort((a, b) => Number(b.active) - Number(a.active) || Number(b.pinned) - Number(a.pinned) || announcementDate(b) - announcementDate(a));
        return `<div class="admin-panel">\n      ${adminPanelHead("Pengumuman & notifikasi", list.length, "announcements", "Tambah")}\n      ${list.length ? `<ul class="admin-record-list">${list.map(a => `<li class="admin-record">\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(a.title)}</span>\n                    <span class="admin-record-meta">${a.type === "notifikasi" ? badge("Notifikasi", "muted") : badge("Pengumuman", "accent")}${a.pinned ? badge("Disematkan", "yellow") : ""}${a.active ? badge("Aktif", "green") : badge("Nonaktif", "muted")}<span class="mono muted">${esc(formatShort(announcementDate(a)))}</span></span>\n                  </span>\n                  ${recordActions("announcements", a.id, a.title)}\n                </li>`).join("")}</ul>` : emptyState("bell", "Belum ada pengumuman", "Tambahkan pengumuman atau notifikasi untuk kelas.")}\n    </div>`;
    }
    function adminGalleryPanel() {
        const albums = effectiveGalleryAlbums();
        const items = effectiveGalleryItems().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head">\n        <h2>Galeri <span class="admin-count mono">${items.length}</span></h2>\n        <div class="admin-head-actions">\n          <button type="button" class="btn btn-secondary btn-sm" data-action="add-album">${icon("plus")} Album</button>\n          <button type="button" class="btn btn-primary btn-sm" data-action="admin-add" data-collection="galleryItems"${albums.length ? "" : " disabled"}>${icon("plus")} Foto</button>\n        </div>\n      </div>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Tab album</h3><span class="muted mono">${albums.length}</span></div>\n        ${albums.length ? `<ul class="tab-manage-list">\n                ${albums.map(album => `<li class="tab-manage-item">\n                      <span class="tab-manage-name">${esc(album)}</span>\n                      <span class="badge badge-muted mono">${items.filter(i => i.album === album).length}</span>\n                      <button type="button" class="icon-btn" data-action="delete-album" data-album="${esc(album)}" aria-label="Hapus album ${esc(album)}">${icon("trash")}</button>\n                    </li>`).join("")}\n              </ul>` : '<p class="hint">Belum ada album. Tambahkan album dulu sebelum mengunggah foto.</p>'}\n      </div>\n\n      ${items.length ? `<ul class="admin-record-list">${items.map(item => `<li class="admin-record">\n                  <span class="admin-thumb">${item.image ? `<img src="${esc(item.image)}" alt="" width="112" height="84" loading="lazy">` : icon(albumIcon(item.album))}</span>\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(item.title)}</span>\n                    <span class="admin-record-meta">${badge(item.album, "soft")}<span class="mono muted">${esc(formatShort(parseISODate(item.date)))}</span></span>\n                  </span>\n                  ${recordActions("galleryItems", item.id, item.title)}\n                </li>`).join("")}</ul>` : emptyState("image", "Belum ada foto", "Tambahkan album lalu unggah momen kelas.")}\n    </div>`;
    }
    function adminMaterialsPanel() {
        const materials = effectiveMaterials().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        const subjects = effectiveSubjects();
        return `<div class="admin-panel">\n      ${adminPanelHead("Materi pembelajaran", materials.length, "materials", "Materi")}\n\n      <div class="admin-subcard">\n        <div class="section-head">\n          <h3>Tab mapel</h3>\n          <button type="button" class="btn btn-secondary btn-sm" data-action="add-subject">${icon("plus")} Tab</button>\n        </div>\n        ${subjects.length ? `<ul class="tab-manage-list">\n                ${subjects.map(subject => `<li class="tab-manage-item">\n                      <span class="tab-manage-name">${esc(subject)}</span>\n                      <span class="badge badge-muted mono">${materials.filter(m => m.mapel === subject).length}</span>\n                      <button type="button" class="icon-btn" data-action="delete-subject" data-subject="${esc(subject)}" aria-label="Hapus tab ${esc(subject)}">${icon("trash")}</button>\n                    </li>`).join("")}\n              </ul>` : '<p class="hint">Belum ada tab mapel.</p>'}\n      </div>\n\n      ${materials.length ? `<ul class="admin-record-list">${materials.map(m => `<li class="admin-record">\n                  <span class="admin-thumb admin-thumb-icon">${icon(materialIcon(m.type))}</span>\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(m.title)}</span>\n                    <span class="admin-record-meta">${badge(m.mapel, "soft")}<span class="muted">${esc(m.type)}</span><span class="mono muted">${esc(formatShort(parseISODate(m.date)))}</span></span>\n                  </span>\n                  ${recordActions("materials", m.id, m.title)}\n                </li>`).join("")}</ul>` : emptyState("book", "Belum ada materi", "Tambahkan modul atau catatan pertama.")}\n    </div>`;
    }
    function adminKelolaPanel() {
        if (state.adminSettingsView === "jadwal") return adminScheduleEditor();
        if (state.adminSettingsView === "struktur") return adminStructureEditor();
        return adminKelolaHome();
    }
    function adminKelolaHome() {
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head"><h2>Kelola Kelas</h2></div>\n      <p class="account-line muted">Buka pengelolaan data kelas yang ingin diubah.</p>\n      <div class="admin-menu-list">\n        <button type="button" class="admin-menu-row" data-action="settings-view" data-view="jadwal">\n          <span class="settings-icon">${icon("calendar")}</span>\n          <span class="settings-label">Jadwal<small>Atur pelajaran per hari</small></span>\n          ${icon("chevron-right")}\n        </button>\n        <button type="button" class="admin-menu-row" data-action="settings-view" data-view="struktur">\n          <span class="settings-icon">${icon("users")}</span>\n          <span class="settings-label">Struktur Kelas<small>Wali kelas, pengurus, dan seksi</small></span>\n          ${icon("chevron-right")}\n        </button>\n        <button type="button" class="admin-menu-row" data-action="tab" data-group="admin" data-value="materi">\n          <span class="settings-icon">${icon("book")}</span>\n          <span class="settings-label">Pembelajaran<small>Materi dan tab mapel</small></span>\n          ${icon("chevron-right")}\n        </button>\n        ${state.dashboardRole === "admin" ? `<button type="button" class="admin-menu-row" data-action="tab" data-group="admin" data-value="kas">\n          <span class="settings-icon">${icon("wallet")}</span>\n          <span class="settings-label">Keuangan Kelas<small>Kas, Poe Ibu, dan Udunan</small></span>\n          ${icon("chevron-right")}\n        </button>` : ""}\n      </div>\n    </div>`;
    }
    function adminClassAccountPanel() {
        const handle = classInstagram();
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head"><h2>Akun Kelas</h2></div>\n      <p class="account-line muted">Identitas akun kelas yang tampil di website.</p>\n      <form id="instagram-form" class="admin-form" novalidate>\n        <label class="field" for="af-instagram"><span>Instagram kelas</span><input id="af-instagram" name="handle" value="${esc(handle)}" placeholder="username tanpa @"></label>\n        <div class="form-foot">\n          <span class="hint">${handle ? `Tampil di Beranda: @${esc(handle)}` : "Belum diatur. Kartu Instagram di Beranda akan menampilkan ajakan mengatur."}</span>\n          <button type="submit" class="btn btn-primary btn-sm">Simpan</button>\n        </div>\n        <p class="form-error" id="admin-form-error" role="alert"></p>\n      </form>\n    </div>`;
    }
    function deviceInfo() {
        const ua = navigator.userAgent || "";
        const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
        const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "OS tidak diketahui";
        let timezone = "-";
        try {
            timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "-";
        } catch (error) {}
        return {
            label: `${browser} di ${os}`,
            mobile: /Mobi|Android|iPhone|iPad/.test(ua),
            screen: `${window.screen.width} x ${window.screen.height}`,
            viewport: `${window.innerWidth} x ${window.innerHeight}`,
            language: navigator.language || "-",
            timezone: timezone
        };
    }
    function adminStudentAccountsPanel() {
        const profile = accountProfile();
        const device = deviceInfo();
        return `<div class="account-panel">\n      <div class="section-head">\n        <h2>Akun siswa</h2>\n        ${badge("1 akun", "muted")}\n      </div>\n      <p class="account-line muted">Kelola akun dan lihat perangkat yang terhubung.</p>\n\n      <div class="card account-device-card">\n        <div class="profile-head">\n          ${accountAvatar(profile, "avatar-lg")}\n          <div class="profile-identity">\n            <h3>${esc(accountDisplayName())}</h3>\n            <p class="muted mono">${ownerNisn() ? `NISN ${esc(ownerNisn())}` : "NISN belum diatur di perangkat ini"}</p>\n            <div class="badge-row">${badge(state.accountRole === "admin" ? "Admin" : state.accountRole === "sekretaris" ? "Sekretaris" : state.accountRole === "bendahara" ? "Bendahara" : "Siswa", "accent")}${badge(state.session ? "Sesi aktif" : "Tidak aktif", state.session ? "green" : "muted")}</div>\n          </div>\n        </div>\n        <button type="button" class="btn btn-secondary btn-block" data-action="admin-logout">${icon("logout")} Keluar dari perangkat ini</button>\n      </div>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Perangkat terhubung</h3><span class="muted mono">1 perangkat</span></div>\n        <ul class="device-list">\n          <li class="device-item">\n            <span class="device-icon">${icon(device.mobile ? "smartphone" : "monitor")}</span>\n            <span class="device-main">\n              <strong>${esc(device.label)}</strong>\n              <span class="muted">Perangkat ini · jendela ${esc(device.viewport)} px, layar ${esc(device.screen)}</span>\n              <span class="device-meta mono">${esc(device.language)} · ${esc(device.timezone)}</span>\n            </span>\n            ${badge("Sekarang", "green")}\n          </li>\n        </ul>\n        <div class="device-empty">\n          ${icon("lock")}\n          <p class="muted">Daftar perangkat lain butuh backend. Di mode lokal, browser hanya tahu perangkat ini. Setelah Supabase Auth tersambung, login dari perangkat lain bisa dicatat di tabel <code>login_sessions</code>.</p>\n        </div>\n      </div>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Role akun</h3><span class="muted mono">${supabaseClient ? "Supabase" : "lokal"}</span></div>\n        <p class="account-line muted">Atur role akun lewat NISN. Role menentukan menu dashboard yang bisa dibuka.</p>\n        <form id="account-role-form" class="admin-form" novalidate>\n          <div class="admin-form-grid">\n            <label class="field" for="af-role-student"><span>Akun siswa</span><select id="af-role-student" name="studentId">${D.students.map((s) => `<option value="${s.id}">${pad2(s.absen)} · ${esc(s.nick)} (${esc(s.name)})</option>`).join('')}</select></label>\n            <label class="field" for="af-role-role"><span>Role</span><select id="af-role-role" name="role">\n              <option value="siswa">Siswa</option>\n              <option value="sekretaris">Sekretaris</option>\n              <option value="bendahara">Bendahara</option>\n              <option value="admin">Admin</option>\n            </select></label>\n          </div>\n          <p class="form-error" id="role-account-error" role="alert"></p>\n          <button type="submit" class="btn btn-secondary btn-sm">Simpan role</button>\n        </form>\n      </div>\n    </div>`;
    }
    function adminScheduleEditor() {
        const day = state.adminScheduleDay;
        const lessons = scheduleForDay(day);
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head">\n        <div class="admin-head-left">\n          <button type="button" class="icon-btn" data-action="settings-back" aria-label="Kembali ke pengaturan">${icon("arrow-left")}</button>\n          <h2>Jadwal ${DAY_LONG[day]}</h2>\n        </div>\n        <button type="button" class="btn btn-primary btn-sm" data-action="admin-add" data-collection="schedule">${icon("plus")} Pelajaran</button>\n      </div>\n      ${dayStrip(day, "admin-schedule-day")}\n      ${lessons.length ? `<ul class="admin-record-list">${lessons.map(item => `<li class="admin-record">\n                  <span class="admin-record-main">\n                    <span class="admin-record-title">${esc(item.subject)}</span>\n                    <span class="admin-record-meta">\n                      <span class="mono muted">${esc(item.start)} - ${esc(item.end)}</span>\n                      ${item.teacher ? `<span class="muted">${esc(item.teacher)}</span>` : ""}\n                      ${item.room ? `<span class="muted">${esc(item.room)}</span>` : ""}\n                      ${item.kind === "break" ? badge("Istirahat", "muted") : item.kind === "ceremony" ? badge("Upacara", "muted") : ""}\n                    </span>\n                  </span>\n                  ${recordActions("schedule", item.id, item.subject)}\n                </li>`).join("")}</ul>` : emptyState("calendar", "Belum ada jadwal", "Tambahkan pelajaran untuk hari ini.")}\n    </div>`;
    }
    function adminStructureEditor() {
        const structure = effectiveStructure();
        const wali = structure.waliKelas;
        const waliPseudo = {
            name: wali.name,
            nick: "Wali Kelas",
            absen: 17
        };
        return `<div class="admin-panel">\n      <div class="section-head admin-panel-head">\n        <div class="admin-head-left">\n          <button type="button" class="icon-btn" data-action="settings-back" aria-label="Kembali ke pengaturan">${icon("arrow-left")}</button>\n          <h2>Struktur Kelas</h2>\n        </div>\n        <button type="button" class="btn btn-primary btn-sm" data-action="add-role">${icon("plus")} Jabatan</button>\n      </div>\n\n      <div class="card wali-card">\n        ${avatar(waliPseudo, "avatar-lg")}\n        <div class="wali-info">\n          <span class="badge badge-accent">Wali Kelas</span>\n          <h2>${esc(wali.name)}</h2>\n          <p class="muted">${esc(wali.detail)}</p>\n        </div>\n        <button type="button" class="icon-btn" data-action="edit-wali" aria-label="Edit wali kelas">${icon("edit")}</button>\n      </div>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Pengurus inti</h3><span class="muted mono">${structure.inti.length}</span></div>\n        <ul class="role-list">${structure.inti.map((item, index) => roleRow(item, "inti", index)).join("") || '<li class="hint">Belum ada jabatan inti.</li>'}</ul>\n      </div>\n\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Seksi &amp; koordinator</h3><span class="muted mono">${structure.seksi.length}</span></div>\n        <ul class="role-list">${structure.seksi.map((item, index) => roleRow(item, "seksi", index)).join("") || '<li class="hint">Belum ada seksi.</li>'}</ul>\n      </div>\n    </div>`;
    }
    function roleRow(role, type, index) {
        const s = studentById(role.studentId);
        return `<li class="role-row">\n      ${avatar(s || {
            name: "?",
            nick: "?",
            absen: 0
        }, "avatar-xs")}\n      <span class="role-row-main"><strong>${esc(role.role)}</strong><span class="muted">${esc(s ? s.name : "Siswa belum dipilih")}</span></span>\n      <button type="button" class="icon-btn" data-action="edit-role" data-type="${type}" data-index="${index}" aria-label="Edit ${esc(role.role)}">${icon("edit")}</button>\n    </li>`;
    }
    const isHttpUrl = value => /^https?:\/\/\S+$/i.test(String(value || "").trim());
    const isImageUrl = value => isHttpUrl(value) || /^data:image\//i.test(String(value || ""));
    const isISODate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim());
    const newId = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    function readField(form, name) {
        const el = form.elements[name];
        return el ? String(el.value || "").trim() : "";
    }
    function formError(message) {
        const el = document.getElementById("admin-form-error");
        if (el) el.textContent = message;
    }
    function openTaskAdminForm(id) {
        const task = id ? effectiveTasks().find(t => t.id === id) : null;
        const mapels = Array.from(new Set(effectiveTasks().map(t => t.mapel).concat(effectiveSchedule().map(item => item.subject)).concat(effectiveMaterials().map(m => m.mapel)))).filter(Boolean).sort();
        openSheet(task ? "Edit tugas" : "Tambah tugas", `<form id="admin-task-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <label class="field" for="af-title"><span>Judul tugas</span><input id="af-title" name="title" value="${esc(task ? task.title : "")}" required></label>\n      <div class="admin-form-grid">\n        <label class="field" for="af-mapel"><span>Mapel</span><input id="af-mapel" name="mapel" list="mapel-options" value="${esc(task ? task.mapel : "")}" required><datalist id="mapel-options">${mapels.map(m => `<option value="${esc(m)}"></option>`).join("")}</datalist></label>\n        <label class="field" for="af-due"><span>Deadline</span><input id="af-due" name="dueDate" type="date" value="${esc(task ? toISODate(taskDueDate(task)) : toISODate(startOfToday()))}" required></label>\n      </div>\n      <label class="field" for="af-desc"><span>Deskripsi</span><textarea id="af-desc" name="desc" rows="3">${esc(task ? task.desc : "")}</textarea></label>\n      <div class="admin-form-grid">\n        <label class="field" for="af-att-label"><span>Label lampiran</span><input id="af-att-label" name="attachmentLabel" value="${esc(task && task.attachment ? task.attachment.label : "")}"></label>\n        <label class="field" for="af-att-url"><span>URL lampiran</span><input id="af-att-url" name="attachmentUrl" type="url" placeholder="https://..." value="${esc(task && task.attachment ? task.attachment.url : "")}"></label>\n      </div>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} ${task ? "Simpan perubahan" : "Tambah tugas"}</button>\n    </form>`);
    }
    function openKasAdminForm(id, presetType, presetCategory) {
        const item = id ? effectiveKasMutations().find(m => m.id === id) : null;
        const type = item ? item.type : presetType === "keluar" ? "keluar" : "masuk";
        const category = normaliseFinanceCategory(item ? item.category : presetCategory);
        const title = item ? "Edit mutasi" : `${type === "keluar" ? "Kurangi" : "Tambah"} ${financeLabel(category)}`;
        const balance = categoryTotals(category).balance;
        const poeDaily = effectivePoeIbuDaily();
        const defaultAmount = !item && category === "poe-ibu" ? poeDaily : "";
        openSheet(title, `<form id="admin-kas-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <div class="admin-form-grid">\n        <label class="field" for="af-kas-date"><span>Tanggal</span><input id="af-kas-date" name="date" type="date" value="${esc(item ? item.date : toISODate(startOfToday()))}" required></label>\n        <label class="field" for="af-kas-category"><span>Kategori</span><select id="af-kas-category" name="category">${FINANCE_CATEGORIES.map(c => `<option value="${c.id}"${category === c.id ? " selected" : ""}>${esc(c.label)}</option>`).join("")}</select></label>\n      </div>\n      <div class="admin-form-grid">\n        <label class="field" for="af-kas-type"><span>Jenis</span><select id="af-kas-type" name="type"><option value="masuk"${type === "masuk" ? " selected" : ""}>Pemasukan</option><option value="keluar"${type === "keluar" ? " selected" : ""}>Pengeluaran</option></select></label>\n        <label class="field" for="af-kas-amount"><span>Nominal (Rp)</span><input id="af-kas-amount" name="amount" type="number" min="1" step="1" inputmode="numeric" value="${esc(defaultAmount)}" required></label>\n      </div>\n      <label class="field" for="af-kas-desc"><span>Keterangan</span><input id="af-kas-desc" name="desc" value="${esc(item ? item.desc : "")}" required></label>\n      <p class="hint">${icon("info")} Saldo ${esc(financeLabel(category))} saat ini <strong class="mono">${formatRupiah(balance)}</strong>. Pengurangan dibatasi sampai Rp 0.</p>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openAttendanceAdminForm(id) {
        const record = id ? effectiveAttendance().find(r => r.id === id) : null;
        openSheet(record ? "Edit absensi" : "Catat absensi", `<form id="admin-absensi-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <div class="admin-form-grid">\n        <label class="field" for="af-att-date"><span>Tanggal</span><input id="af-att-date" name="date" type="date" value="${esc(record ? record.date : toISODate(startOfToday()))}" required></label>\n        <label class="field" for="af-att-status"><span>Status</span><select id="af-att-status" name="status">${[ [ "sakit", "Sakit" ], [ "izin", "Izin" ], [ "alpa", "Alpa" ] ].map(([value, label]) => `<option value="${value}"${record && record.status === value ? " selected" : ""}>${label}</option>`).join("")}</select></label>\n      </div>\n      <label class="field" for="af-att-student"><span>Siswa</span><select id="af-att-student" name="studentId">${D.students.map(s => `<option value="${esc(s.id)}"${record && record.studentId === s.id ? " selected" : ""}>${pad2(s.absen)} · ${esc(s.nick)} (${esc(s.name)})</option>`).join("")}</select></label>\n      <label class="field" for="af-att-note"><span>Catatan</span><input id="af-att-note" name="note" value="${esc(record ? record.note : "")}" placeholder="Contoh: demam"></label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openGalleryAdminForm(id) {
        const item = id ? effectiveGalleryItems().find(g => g.id === id) : null;
        const albums = effectiveGalleryAlbums();
        openSheet(item ? "Edit foto" : "Tambah foto", `<form id="admin-gallery-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <label class="field" for="af-gal-title"><span>Judul momen</span><input id="af-gal-title" name="title" value="${esc(item ? item.title : "")}" required></label>\n      <div class="admin-form-grid">\n        <label class="field" for="af-gal-album"><span>Album</span><select id="af-gal-album" name="album">${albums.map(album => `<option value="${esc(album)}"${item && item.album === album ? " selected" : ""}>${esc(album)}</option>`).join("")}</select></label>\n        <label class="field" for="af-gal-date"><span>Tanggal</span><input id="af-gal-date" name="date" type="date" value="${esc(item ? item.date : toISODate(startOfToday()))}"></label>\n      </div>\n      <label class="field" for="af-gal-desc"><span>Deskripsi</span><textarea id="af-gal-desc" name="desc" rows="2">${esc(item ? item.desc : "")}</textarea></label>\n      <label class="field" for="af-gal-image"><span>URL gambar (opsional)</span><input id="af-gal-image" name="imageUrl" type="url" placeholder="https://..." value="${esc(item && item.image && !String(item.image).startsWith("data:") ? item.image : "")}"></label>\n      <label class="field" for="af-gal-file"><span>Atau unggah gambar</span><input id="af-gal-file" name="imageFile" type="file" accept="image/*"></label>\n      <p class="hint">Gambar dikompres otomatis. Penyimpanan browser terbatas, jadi URL lebih aman untuk foto besar.</p>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openAlbumAdminForm() {
        openSheet("Album baru", `<form id="admin-album-form" class="admin-form" novalidate>\n      <label class="field" for="af-album-name"><span>Nama album</span><input id="af-album-name" name="name" maxlength="40" placeholder="Contoh: Class Meeting" required></label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Tambah album</button>\n    </form>`);
    }
    function openMaterialAdminForm(id) {
        const item = id ? effectiveMaterials().find(m => m.id === id) : null;
        const subjects = effectiveSubjects();
        openSheet(item ? "Edit materi" : "Tambah materi", `<form id="admin-materi-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <label class="field" for="af-mat-mapel"><span>Mata pelajaran</span><input id="af-mat-mapel" name="mapel" list="subject-options" value="${esc(item ? item.mapel : "")}" placeholder="Ketik mapel baru atau pilih" required><datalist id="subject-options">${subjects.map(s => `<option value="${esc(s)}"></option>`).join("")}</datalist></label>\n      <label class="field" for="af-mat-title"><span>Judul materi</span><input id="af-mat-title" name="title" value="${esc(item ? item.title : "")}" required></label>\n      <div class="admin-form-grid">\n        <label class="field" for="af-mat-type"><span>Jenis</span><select id="af-mat-type" name="type">${[ "Drive", "GitHub", "PDF", "Catatan", "Link" ].map(type => `<option value="${type}"${item && item.type === type ? " selected" : ""}>${type}</option>`).join("")}</select></label>\n        <label class="field" for="af-mat-date"><span>Tanggal</span><input id="af-mat-date" name="date" type="date" value="${esc(item ? item.date : toISODate(startOfToday()))}"></label>\n      </div>\n      <label class="field" for="af-mat-url"><span>URL materi</span><input id="af-mat-url" name="url" type="url" placeholder="https://drive.google.com/..." value="${esc(item ? item.url : "")}" required></label>\n      <label class="field" for="af-mat-note"><span>Catatan singkat</span><input id="af-mat-note" name="note" value="${esc(item ? item.note : "")}"></label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openSubjectAdminForm() {
        openSheet("Tab mapel baru", `<form id="admin-subject-form" class="admin-form" novalidate>\n      <label class="field" for="af-subject-name"><span>Nama tab mapel</span><input id="af-subject-name" name="name" maxlength="40" placeholder="Contoh: Pemrograman Web" required></label>\n      <p class="hint">Tab ini muncul di filter halaman Pembelajaran.</p>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("plus")} Tambah tab</button>\n    </form>`);
    }
    function openScheduleAdminForm(id) {
        const item = id ? effectiveSchedule().find(entry => entry.id === id) : null;
        const day = item ? Number(item.day) : state.adminScheduleDay;
        const kind = item ? item.kind === "break" ? "break" : item.kind === "ceremony" ? "ceremony" : "lesson" : "lesson";
        openSheet(item ? "Edit jadwal" : "Tambah jadwal", `<form id="admin-schedule-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <div class="admin-form-grid">\n        <label class="field" for="af-sch-day"><span>Hari</span><select id="af-sch-day" name="day">${SCHOOL_DAYS.map(d => `<option value="${d}"${d === day ? " selected" : ""}>${DAY_LONG[d]}</option>`).join("")}</select></label>\n        <label class="field" for="af-sch-kind"><span>Jenis</span><select id="af-sch-kind" name="kind">\n          <option value="lesson"${kind === "lesson" ? " selected" : ""}>Pelajaran</option>\n          <option value="break"${kind === "break" ? " selected" : ""}>Istirahat</option>\n          <option value="ceremony"${kind === "ceremony" ? " selected" : ""}>Upacara / pembiasaan</option>\n        </select></label>\n      </div>\n      <label class="field" for="af-sch-subject"><span>Nama kegiatan / mapel</span><input id="af-sch-subject" name="subject" value="${esc(item ? item.subject : "")}" required></label>\n      <div class="admin-form-grid">\n        <label class="field" for="af-sch-start"><span>Mulai</span><input id="af-sch-start" name="start" type="time" value="${esc(item ? item.start : "07:00")}" required></label>\n        <label class="field" for="af-sch-end"><span>Selesai</span><input id="af-sch-end" name="end" type="time" value="${esc(item ? item.end : "07:30")}" required></label>\n      </div>\n      <div class="admin-form-grid">\n        <label class="field" for="af-sch-teacher"><span>Guru (opsional)</span><input id="af-sch-teacher" name="teacher" value="${esc(item ? item.teacher : "")}"></label>\n        <label class="field" for="af-sch-room"><span>Ruang (opsional)</span><input id="af-sch-room" name="room" value="${esc(item ? item.room : "")}"></label>\n      </div>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openWaliAdminForm() {
        const wali = effectiveStructure().waliKelas;
        openSheet("Edit wali kelas", `<form id="wali-form" class="admin-form" novalidate>\n      <label class="field" for="af-wali-name"><span>Nama</span><input id="af-wali-name" name="name" value="${esc(wali.name)}" required></label>\n      <label class="field" for="af-wali-detail"><span>Keterangan</span><input id="af-wali-detail" name="detail" value="${esc(wali.detail)}"></label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openRoleAdminForm(type, index) {
        const structure = effectiveStructure();
        const isEdit = (type === "inti" || type === "seksi") && index !== undefined && index !== null && index !== "";
        const list = isEdit ? type === "inti" ? structure.inti : structure.seksi : [];
        const role = isEdit ? list[Number(index)] : null;
        openSheet(role ? "Edit jabatan" : "Tambah jabatan", `<form id="role-form" class="admin-form" data-type="${esc(type || "inti")}" data-index="${isEdit ? esc(String(index)) : ""}" novalidate>\n      <label class="field" for="af-role-name"><span>Nama jabatan</span><input id="af-role-name" name="role" value="${esc(role ? role.role : "")}" placeholder="Contoh: Seksi Kebersihan" required></label>\n      <label class="field" for="af-role-type"><span>Kelompok</span><select id="af-role-type" name="type">\n        <option value="inti"${isEdit && type === "inti" ? " selected" : ""}>Pengurus inti</option>\n        <option value="seksi"${isEdit && type === "seksi" ? " selected" : ""}>Seksi</option>\n      </select></label>\n      <label class="field" for="af-role-student"><span>Siswa</span><select id="af-role-student" name="studentId">\n        <option value="">Belum dipilih</option>\n        ${D.students.map(s => `<option value="${esc(s.id)}"${role && role.studentId === s.id ? " selected" : ""}>${pad2(s.absen)} · ${esc(s.nick)} (${esc(s.name)})</option>`).join("")}\n      </select></label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n      ${isEdit ? `<button type="button" class="btn btn-danger btn-block" data-action="delete-role" data-type="${esc(type)}" data-index="${esc(String(index))}">${icon("trash")} Hapus jabatan</button>` : ""}\n    </form>`);
    }
    function openAnnouncementAdminForm(id) {
        const item = id ? effectiveAnnouncements().find(a => a.id === id) : null;
        openSheet(item ? "Edit pengumuman" : "Tambah pengumuman", `<form id="admin-announcement-form" class="admin-form" data-id="${esc(id || "")}" novalidate>\n      <label class="field" for="af-ann-type"><span>Jenis</span><select id="af-ann-type" name="type">\n        <option value="pengumuman"${!item || item.type !== "notifikasi" ? " selected" : ""}>Pengumuman</option>\n        <option value="notifikasi"${item && item.type === "notifikasi" ? " selected" : ""}>Notifikasi</option>\n      </select></label>\n      <label class="field" for="af-ann-title"><span>Judul</span><input id="af-ann-title" name="title" value="${esc(item ? item.title : "")}" required></label>\n      <label class="field" for="af-ann-body"><span>Isi</span><textarea id="af-ann-body" name="body" rows="4" required>${esc(item ? item.body : "")}</textarea></label>\n      <label class="field" for="af-ann-date"><span>Tanggal</span><input id="af-ann-date" name="date" type="date" value="${esc(item ? toISODate(announcementDate(item)) : toISODate(startOfToday()))}"></label>\n      <label class="check-field"><input type="checkbox" name="pinned"${item && item.pinned ? " checked" : ""}> Sematkan di Beranda</label>\n      <label class="check-field"><input type="checkbox" name="active"${!item || item.active ? " checked" : ""}> Tampilkan di notifikasi</label>\n      <p class="form-error" id="admin-form-error" role="alert"></p>\n      <button type="submit" class="btn btn-primary btn-block">${icon("check")} Simpan</button>\n    </form>`);
    }
    function openAdminForm(collection, id, preset, presetCategory) {
        if (collection === "tasks") openTaskAdminForm(id); else if (collection === "kasMutations") openKasAdminForm(id, preset, presetCategory); else if (collection === "attendance") openAttendanceAdminForm(id); else if (collection === "galleryItems") openGalleryAdminForm(id); else if (collection === "materials") openMaterialAdminForm(id); else if (collection === "schedule") openScheduleAdminForm(id); else if (collection === "announcements") openAnnouncementAdminForm(id);
    }
    function adminAccountPanel() {
        const custom = hasCustomAdminPassword();
        return `<div class="account-panel">\n      <div class="section-head">\n        <h2>Keamanan akun</h2>\n        ${custom ? badge("Password diubah", "green") : badge("Password awal", "yellow")}\n      </div>\n      <p class="account-line muted">Masuk sebagai <strong class="mono">${ownerNisn() ? esc(ownerNisn()) : "pemilik perangkat"}</strong>. ${custom ? "Password kustom tersimpan di browser ini." : "Masih memakai password awal dari js/data.js."}</p>\n      <form id="password-form" class="password-form" novalidate>\n        ${passwordInput("current-password", "currentPassword", "Password saat ini", "current-password")}\n        <div class="form-grid">\n          ${passwordInput("new-password", "newPassword", "Password baru", "new-password")}\n          ${passwordInput("confirm-password", "confirmPassword", "Ulangi password baru", "new-password")}\n        </div>\n        <p class="form-error" id="password-error" role="alert"></p>\n        <button type="submit" class="btn btn-primary">${icon("lock")} Simpan password</button>\n      </form>\n      <div class="callout callout-warn">\n        ${icon("info")}\n        <p><strong>Simulasi.</strong> Password disimpan di localStorage browser ini, bukan di server. Mengubahnya tidak mengubah password di perangkat lain. Untuk kembali ke password awal, hapus data situs di browser.</p>\n      </div>\n      <div class="admin-subcard">\n        <div class="section-head"><h3>Data demo</h3></div>\n        <p class="account-line muted">Perubahan admin (tugas, kas, absensi, galeri, materi) tersimpan di browser ini.</p>\n        <button type="button" class="btn btn-danger" data-action="admin-reset"${hasAdminChanges() ? "" : " disabled"}>${icon("trash")} Reset data admin</button>\n      </div>\n    </div>`;
    }
    function adminResetRequestsPanel() {
        const requests = getResetRequests().slice().sort((a, b) => Number(a.status !== "pending") - Number(b.status !== "pending") || (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
        const pending = requests.filter(r => r.status === "pending").length;
        return `<div class="request-panel">\n      <div class="section-head">\n        <h2>Permintaan reset password</h2>\n        ${pending ? badge(`${pending} menunggu`, "yellow") : badge("Tidak ada antrean", "muted")}\n      </div>\n      <p class="account-line muted">Permintaan dikirim dari tautan "Lupa password" di halaman login. Demo ini hanya punya satu akun, jadi reset berlaku untuk akun <span class="mono">${ownerNisn() ? esc(ownerNisn()) : "di perangkat ini"}</span> di browser ini.</p>\n      ${requests.length ? `<ul class="request-list">${requests.map(requestItem).join("")}</ul>` : emptyState("lock", "Belum ada permintaan", "Kalau ada yang lupa password, permintaannya akan muncul di sini.")}\n    </div>`;
    }
    function requestItem(req) {
        const pending = req.status === "pending";
        const createdAt = Number(req.createdAt) || Date.now();
        return `<li class="request-item${pending ? " is-pending" : ""}">\n      <div class="request-top">\n        <span class="request-nisn mono">${esc(req.nisn)}</span>\n        ${pending ? badge("Menunggu", "yellow") : badge("Selesai", "green")}\n      </div>\n      <p class="request-date mono muted">${esc(formatShort(new Date(createdAt)))} · ${esc(timeAgo(createdAt))}</p>\n      <p class="request-message">${req.message ? esc(req.message) : '<span class="muted">Tanpa pesan.</span>'}</p>\n      <div class="request-actions">\n        ${pending ? `<button type="button" class="btn btn-secondary btn-sm" data-action="approve-reset" data-id="${esc(req.id)}">${icon("check")} Reset ke password awal</button>\n               <button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-reset" data-id="${esc(req.id)}">Tandai selesai</button>` : `<button type="button" class="link-quiet" data-action="delete-reset" data-id="${esc(req.id)}">Hapus dari riwayat</button>`}\n      </div>\n    </li>`;
    }
    function renderNotFound() {
        return `<div class="page page-narrow">\n      <div class="empty-state">\n        <span class="empty-icon">${icon("search")}</span>\n        <h1>Halaman tidak ditemukan</h1>\n        <p>Alamat <code>${esc(window.location.hash || "#/")}</code> tidak dikenal. Mungkin tautannya salah atau halaman sudah dipindah.</p>\n        <a class="btn btn-primary" href="#/">Kembali ke beranda</a>\n      </div>\n    </div>`;
    }
    const PAGES = {
        home: renderHome,
        akademik: renderAkademik,
        tugas: renderTugasPage,
        kelas: renderKelas,
        lainnya: renderLainnya,
        kas: renderKas,
        galeri: renderGaleri,
        materi: renderMateri,
        profil: renderProfil,
        menfess: renderMenfess,
        admin: renderAdmin
    };
    const sheetRoot = $("#sheet-root");
    const sheet = $("#sheet");
    const sheetTitle = $("#sheet-title");
    const sheetBody = $("#sheet-body");
    let lastFocused = null;
    let sheetHideTimer = null;
    function openSheet(title, html, context) {
        if (!sheetRoot || !sheetBody) return;
        if (sheetHideTimer) {
            clearTimeout(sheetHideTimer);
            sheetHideTimer = null;
        }
        lastFocused = document.activeElement;
        sheetTitle.textContent = title;
        sheetBody.innerHTML = html;
        sheetRoot.dataset.context = context || "";
        if (context && context.indexOf("task:") === 0) sheetRoot.dataset.taskId = context.slice(5); else delete sheetRoot.dataset.taskId;
        sheetRoot.hidden = false;
        document.body.classList.add("no-scroll");
        const raf = window.requestAnimationFrame || (cb => window.setTimeout(cb, 0));
        raf(() => sheetRoot.classList.add("is-open"));
        const closeBtn = sheet ? sheet.querySelector('[data-action="close-sheet"]') : null;
        if (closeBtn) closeBtn.focus();
    }
    function closeSheet() {
        if (!sheetRoot || sheetRoot.hidden) return;
        sheetRoot.classList.remove("is-open");
        document.body.classList.remove("no-scroll");
        delete sheetRoot.dataset.taskId;
        sheetHideTimer = window.setTimeout(() => {
            sheetRoot.hidden = true;
            if (sheetBody) sheetBody.innerHTML = "";
            sheetHideTimer = null;
        }, 200);
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }
    function openAnnouncementSheet(id) {
        const a = effectiveAnnouncements().find(item => item.id === id);
        if (!a || !a.active) return;
        openSheet("Pengumuman", `<article class="announce-detail">\n      <div class="announce-meta">${a.type === "notifikasi" ? badge("Notifikasi", "muted") : badge("Pengumuman", "accent")}${a.pinned ? badge("Disematkan", "yellow") : ""}<span class="mono muted">${esc(formatLong(announcementDate(a)))}</span></div>\n      <h3>${esc(a.title)}</h3>\n      <p>${esc(a.body)}</p>\n      <footer class="muted">Ditulis oleh ${esc(a.author || "Admin")}</footer>\n    </article>`);
    }
    function openAnnouncementsSheet() {
        const list = activeAnnouncements();
        openSheet("Pengumuman", list.length ? `<div class="announce-list">${list.map(a => `<button type="button" class="announce-list-item" data-action="open-announcement" data-id="${esc(a.id)}">\n                <span class="announce-meta">${a.type === "notifikasi" ? badge("Notifikasi", "muted") : badge("Pengumuman", "accent")}${a.pinned ? badge("Disematkan", "yellow") : ""}<span class="mono muted">${esc(formatShort(announcementDate(a)))}</span></span>\n                <strong>${esc(a.title)}</strong>\n                <span class="announce-excerpt">${esc(a.body)}</span>\n              </button>`).join("")}</div>` : emptyState("bell", "Belum ada pengumuman", "Pengumuman aktif dari kelas akan muncul di sini."));
    }
    function taskSheetBody(task) {
        const done = isTaskDone(task.id);
        const due = dueMeta(taskDueDate(task));
        return `<div class="sheet-task">\n      <div class="badge-row">${badge(task.mapel, "soft")}<span class="badge badge-${due.tone}">${esc(due.label)}</span>${done ? badge("Selesai", "green") : ""}</div>\n      <h3>${esc(task.title)}</h3>\n      <p class="sheet-text">${esc(task.desc)}</p>\n      <dl class="detail-list">\n        <div><dt>Deadline</dt><dd>${esc(formatLong(taskDueDate(task)))}</dd></div>\n        <div><dt>Status</dt><dd>${done ? "Selesai" : "Belum selesai"}</dd></div>\n      </dl>\n      ${task.attachment ? `<a class="btn btn-secondary btn-block" href="${esc(task.attachment.url)}" target="_blank" rel="noopener noreferrer">${icon("external")} ${esc(task.attachment.label)}</a>` : '<p class="hint">Tidak ada lampiran untuk tugas ini.</p>'}\n      <button type="button" class="btn btn-primary btn-block" data-action="toggle-task" data-id="${esc(task.id)}">${icon(done ? "x" : "check")} ${done ? "Batalkan selesai" : "Tandai selesai"}</button>\n    </div>`;
    }
    function openTaskSheet(id) {
        const task = effectiveTasks().find(t => t.id === id);
        if (!task) return;
        openSheet("Detail tugas", taskSheetBody(task), `task:${id}`);
    }
    function roleOf(studentId) {
        const structure = effectiveStructure();
        const inti = structure.inti.find(item => item.studentId === studentId);
        if (inti) return inti.role;
        const seksi = structure.seksi.find(item => item.studentId === studentId);
        if (seksi) return seksi.role;
        return "";
    }
    function openMemberSheet(id) {
        const s = studentById(id);
        if (!s) return;
        const role = roleOf(s.id);
        openSheet(`Profil ${s.nick}`, `<div class="profile-sheet">\n      <div class="profile-head">\n        ${avatar(s, "avatar-lg")}\n        <div class="profile-identity">\n          <h3>${esc(s.name)}</h3>\n          <p class="muted mono">Absen ${pad2(s.absen)} · ${esc(role || "Anggota kelas")}</p>\n          ${role ? `<div class="badge-row">${badge(role, "accent")}</div>` : ""}\n        </div>\n      </div>\n      ${s.bio ? `<blockquote class="profile-quote">"${esc(s.bio)}"</blockquote>` : `<p class="account-bio"><span class="muted">Bio belum diisi.</span></p>`}\n      <div class="social-links">\n        ${s.instagram ? `<a class="social-link" href="https://instagram.com/${encodeURIComponent(s.instagram)}" target="_blank" rel="noopener noreferrer">${icon("instagram")} @${esc(s.instagram)}</a>` : `<span class="social-empty">${icon("instagram")} Instagram belum diisi</span>`}\n        ${s.github ? `<a class="social-link" href="https://github.com/${encodeURIComponent(s.github)}" target="_blank" rel="noopener noreferrer">${icon("github")} ${esc(s.github)}</a>` : `<span class="social-empty">${icon("github")} GitHub belum diisi</span>`}\n      </div>\n    </div>`);
    }
    function handleAccountProfileForm(form) {
        const bio = readField(form, "bio");
        const instagram = readField(form, "instagram").replace(/^@+/, "");
        const github = readField(form, "github").replace(/^@+/, "");
        const errorEl = $("#account-profile-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (instagram && !/^[A-Za-z0-9._]{1,39}$/.test(instagram)) {
            setError("Username Instagram hanya huruf, angka, titik, dan garis bawah.");
            return;
        }
        if (github && !/^[A-Za-z0-9-]{1,39}$/.test(github)) {
            setError("Username GitHub hanya huruf, angka, dan tanda hubung.");
            return;
        }
        if (!saveAccountProfile({
            bio: bio,
            instagram: instagram,
            github: github
        })) {
            setError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast("Profil akun disimpan.");
    }
    async function handleAccountRoleForm(form) {
        const errorEl = $("#role-account-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (!supabaseClient) {
            setError("Supabase belum terhubung di perangkat ini.");
            return;
        }
        const studentId = readField(form, "studentId");
        const student = studentById(studentId);
        const role = readField(form, "role");
        if (!student) {
            setError("Pilih akun siswa.");
            return;
        }
        if (![ "admin", "sekretaris", "bendahara", "siswa" ].includes(role)) {
            setError("Role tidak valid.");
            return;
        }
        try {
            const {data: data, error: error} = await supabaseClient.from("profiles").select("id").eq("absen", student.absen).maybeSingle();
            if (error || !data) {
                setError("Akun untuk siswa itu tidak ditemukan.");
                return;
            }
            const update = await supabaseClient.from("profiles").update({
                role: role
            }).eq("id", data.id);
            if (update.error) {
                setError("Gagal menyimpan role. Pastikan kamu admin.");
                return;
            }
            showToast("Role akun diperbarui.");
            form.reset();
        } catch (error) {
            setError("Gagal menghubungi Supabase.");
        }
    }
    async function handleAccountPasswordForm(form) {
        const current = readField(form, "currentPassword");
        const next = readField(form, "newPassword");
        const confirm = readField(form, "confirmPassword");
        const errorEl = $("#account-password-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (!current || !next || !confirm) {
            setError("Semua kolom wajib diisi.");
            return;
        }
        if (next.length < 6) {
            setError("Password baru minimal 6 karakter.");
            return;
        }
        if (next === current) {
            setError("Password baru harus berbeda dari password saat ini.");
            return;
        }
        if (next !== confirm) {
            setError("Konfirmasi password tidak cocok.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const email = state.supabaseUser.email;
            const check = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: current
            });
            if (check.error) {
                setError("Password saat ini salah.");
                return;
            }
            const update = await supabaseClient.auth.updateUser({
                password: next
            });
            if (update.error) {
                setError("Gagal menyimpan password.");
                return;
            }
            form.reset();
            closeSheet();
            render();
            showToast("Password diperbarui.");
            return;
        }
        if (!await verifyAdminPassword(current)) {
            setError("Password saat ini salah.");
            return;
        }
        storage.set(KEYS.adminPassword, await hashPassword(next));
        form.reset();
        closeSheet();
        render();
        showToast("Password diperbarui.");
    }
    let cropState = null;
    function startPhotoCrop(file) {
        if (!file || !/^image\//.test(file.type || "")) {
            showToast("Pilih file gambar.");
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            showToast("Ukuran gambar maksimal 8 MB.");
            return;
        }
        const reader = new FileReader;
        reader.onload = () => {
            const img = new Image;
            img.onload = () => openCropSheet(img);
            img.onerror = () => showToast("Gambar tidak bisa dibuka.");
            img.src = String(reader.result);
        };
        reader.onerror = () => showToast("Gagal membaca file.");
        reader.readAsDataURL(file);
    }
    function openCropSheet(img) {
        if (!img.naturalWidth || !img.naturalHeight) return;
        const stageSize = Math.min(300, Math.max(220, window.innerWidth - 96));
        cropState = {
            img: img,
            stageSize: stageSize,
            baseScale: Math.max(stageSize / img.naturalWidth, stageSize / img.naturalHeight),
            zoom: 1,
            offsetX: 0,
            offsetY: 0,
            shape: "circle",
            drag: null
        };
        openSheet("Atur foto profil", `<div class="crop-panel">\n      <p class="sheet-text">Geser gambar untuk mengatur posisi, lalu atur ukuran dan bentuknya.</p>\n      <div class="crop-stage is-circle" id="crop-stage" tabindex="0" role="group" aria-label="Area crop. Geser dengan drag atau tombol panah.">\n        <img id="crop-image" src="${esc(img.src)}" alt="" draggable="false">\n      </div>\n      <label class="field" for="crop-zoom">\n        <span>Ukuran gambar</span>\n        <input id="crop-zoom" type="range" min="1" max="3" step="0.01" value="1">\n      </label>\n      <div class="crop-shapes" role="group" aria-label="Bentuk foto">\n        <button type="button" class="chip is-active" data-crop-shape="circle" aria-pressed="true">Lingkaran</button>\n        <button type="button" class="chip" data-crop-shape="square" aria-pressed="false">Persegi</button>\n      </div>\n      <div class="crop-actions">\n        <button type="button" class="btn btn-secondary" data-crop-reset>Reset</button>\n        <button type="button" class="btn btn-primary" data-crop-save>${icon("check")} Simpan foto</button>\n      </div>\n    </div>`);
        const stage = $("#crop-stage");
        const image = $("#crop-image");
        const zoomInput = $("#crop-zoom");
        if (!stage || !image || !zoomInput || !cropState) return;
        const clampOffsets = () => {
            const scale = cropState.baseScale * cropState.zoom;
            const width = cropState.img.naturalWidth * scale;
            const height = cropState.img.naturalHeight * scale;
            const maxX = Math.max(0, (width - cropState.stageSize) / 2);
            const maxY = Math.max(0, (height - cropState.stageSize) / 2);
            cropState.offsetX = Math.min(maxX, Math.max(-maxX, cropState.offsetX));
            cropState.offsetY = Math.min(maxY, Math.max(-maxY, cropState.offsetY));
        };
        const draw = () => {
            clampOffsets();
            const scale = cropState.baseScale * cropState.zoom;
            const width = cropState.img.naturalWidth * scale;
            const height = cropState.img.naturalHeight * scale;
            image.style.width = width + "px";
            image.style.height = height + "px";
            image.style.left = (cropState.stageSize - width) / 2 + cropState.offsetX + "px";
            image.style.top = (cropState.stageSize - height) / 2 + cropState.offsetY + "px";
        };
        stage.style.width = cropState.stageSize + "px";
        stage.style.height = cropState.stageSize + "px";
        draw();
        stage.addEventListener("pointerdown", event => {
            cropState.drag = {
                x: event.clientX,
                y: event.clientY,
                ox: cropState.offsetX,
                oy: cropState.offsetY
            };
            if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
        });
        stage.addEventListener("pointermove", event => {
            if (!cropState || !cropState.drag) return;
            cropState.offsetX = cropState.drag.ox + (event.clientX - cropState.drag.x);
            cropState.offsetY = cropState.drag.oy + (event.clientY - cropState.drag.y);
            draw();
        });
        const endDrag = () => {
            if (cropState) cropState.drag = null;
        };
        stage.addEventListener("pointerup", endDrag);
        stage.addEventListener("pointercancel", endDrag);
        stage.addEventListener("pointerleave", endDrag);
        stage.addEventListener("keydown", event => {
            const step = event.shiftKey ? 24 : 8;
            if (event.key === "ArrowLeft") cropState.offsetX -= step; else if (event.key === "ArrowRight") cropState.offsetX += step; else if (event.key === "ArrowUp") cropState.offsetY -= step; else if (event.key === "ArrowDown") cropState.offsetY += step; else return;
            event.preventDefault();
            draw();
        });
        stage.addEventListener("wheel", event => {
            event.preventDefault();
            cropState.zoom = Math.min(3, Math.max(1, cropState.zoom - event.deltaY * .001));
            zoomInput.value = String(cropState.zoom);
            draw();
        }, {
            passive: false
        });
        zoomInput.addEventListener("input", () => {
            cropState.zoom = Number(zoomInput.value) || 1;
            draw();
        });
        document.querySelectorAll("[data-crop-shape]").forEach(button => {
            button.addEventListener("click", () => {
                cropState.shape = button.getAttribute("data-crop-shape") === "square" ? "square" : "circle";
                stage.classList.toggle("is-circle", cropState.shape === "circle");
                stage.classList.toggle("is-square", cropState.shape === "square");
                document.querySelectorAll("[data-crop-shape]").forEach(other => {
                    const active = other === button;
                    other.classList.toggle("is-active", active);
                    other.setAttribute("aria-pressed", String(active));
                });
            });
        });
        const resetButton = document.querySelector("[data-crop-reset]");
        if (resetButton) {
            resetButton.addEventListener("click", () => {
                cropState.zoom = 1;
                cropState.offsetX = 0;
                cropState.offsetY = 0;
                zoomInput.value = "1";
                draw();
            });
        }
        const saveButton = document.querySelector("[data-crop-save]");
        if (saveButton) saveButton.addEventListener("click", saveCroppedPhoto);
    }
    function saveCroppedPhoto() {
        if (!cropState) return;
        const {img: img, stageSize: stageSize, baseScale: baseScale, zoom: zoom, offsetX: offsetX, offsetY: offsetY, shape: shape} = cropState;
        const output = 256;
        const canvas = document.createElement("canvas");
        canvas.width = output;
        canvas.height = output;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            showToast("Browser tidak mendukung crop gambar.");
            return;
        }
        const factor = output / stageSize;
        const scale = baseScale * zoom;
        const width = img.naturalWidth * scale;
        const height = img.naturalHeight * scale;
        const left = (stageSize - width) / 2 + offsetX;
        const top = (stageSize - height) / 2 + offsetY;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, output, output);
        ctx.drawImage(img, left * factor, top * factor, width * factor, height * factor);
        const dataUrl = canvas.toDataURL("image/webp", .82);
        if (!dataUrl || dataUrl.length > 2e5) {
            showToast("Hasil foto terlalu besar. Coba gambar lain.");
            return;
        }
        if (!saveAccountProfile({
            photo: dataUrl,
            photoShape: shape
        })) {
            showToast("Gagal menyimpan foto. Penyimpanan browser penuh.");
            return;
        }
        cropState = null;
        closeSheet();
        render();
        showToast("Foto profil disimpan.");
    }
    function openGallerySheet(id) {
        const item = effectiveGalleryItems().find(g => g.id === id);
        if (!item) return;
        openSheet("Momen kelas", `<div class="gallery-preview">\n      ${galleryVisual(item, true)}\n      <div class="badge-row">${badge(item.album, "soft")}<span class="mono muted">${esc(formatLong(parseISODate(item.date)))}</span></div>\n      <h3>${esc(item.title)}</h3>\n      <p>${esc(item.desc)}</p>\n    </div>`);
    }
    function openInfoSheet() {
        openSheet("Info website", `<div class="about-sheet">\n      <div class="about-head">\n        <span class="logo-mark" aria-hidden="true"></span>\n        <div>\n          <h3>X PPLG 1</h3>\n          <p class="muted">SMK · PPLG · TA ${esc(D.meta.year)}</p>\n        </div>\n      </div>\n      <p>Website profil dan informasi kelas. Dibangun dengan HTML, CSS, dan JavaScript murni tanpa build step, lalu siap di-deploy ke Vercel.</p>\n      <dl class="detail-list">\n        <div><dt>Versi</dt><dd class="mono">${esc(D.meta.version)}</dd></div>\n        <div><dt>Diperbarui</dt><dd>${esc(formatLong(parseISODate(D.meta.updated)))}</dd></div>\n      </dl>\n      <h4>Changelog</h4>\n      <ol class="changelog">\n        ${D.meta.changelog.map(entry => `<li>\n              <div class="changelog-head"><strong class="mono">v${esc(entry.version)}</strong><span class="muted mono">${esc(formatShort(parseISODate(entry.date)))}</span></div>\n              <ul>${entry.items.map(text => `<li>${esc(text)}</li>`).join("")}</ul>\n            </li>`).join("")}\n      </ol>\n      <p class="hint">Data yang tampil adalah dummy. Ganti di <code>js/data.js</code>.</p>\n    </div>`);
    }
    function openForgotPasswordSheet() {
        const nisnField = $("#admin-nisn");
        const prefill = nisnField ? nisnField.value.trim() : "";
        openSheet("Lupa password", `<div class="forgot-panel">\n      <p class="sheet-text">Masukkan NISN terdaftar. Permintaan akan muncul di menu Permintaan pada dashboard admin.</p>\n      <form id="forgot-form" class="password-form" novalidate>\n        <label class="field" for="forgot-nisn">\n          <span>NISN</span>\n          <input id="forgot-nisn" name="nisn" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" value="${esc(prefill)}" placeholder="10 digit NISN" required>\n        </label>\n        <label class="field" for="forgot-message">\n          <span>Pesan untuk admin (opsional)</span>\n          <textarea id="forgot-message" name="message" rows="3" maxlength="200" placeholder="Contoh: lupa password, tolong reset."></textarea>\n        </label>\n        <p class="form-error" id="forgot-error" role="alert"></p>\n        <button type="submit" class="btn btn-primary btn-block">Kirim permintaan</button>\n      </form>\n      <p class="hint">${icon("info")} Simulasi lokal: permintaan disimpan di browser ini, bukan dikirim ke server.</p>\n    </div>`);
    }
    let toastTimer = null;
    function showToast(message) {
        const toast = $("#toast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("is-visible");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    }
    async function toggleTask(id) {
        if (supabaseClient && state.supabaseUser) {
            const done = new Set(remoteTaskDone || []);
            const willDone = !done.has(id);
            const result = willDone
                ? await supabaseClient.from("task_completions").insert({ task_id: id, user_id: state.supabaseUser.id })
                : await supabaseClient.from("task_completions").delete().eq("task_id", id).eq("user_id", state.supabaseUser.id);
            if (result.error) {
                showToast("Gagal menyimpan di server.");
                return;
            }
            if (willDone) done.add(id); else done.delete(id);
            remoteTaskDone = done;
            render();
            if (sheetRoot && !sheetRoot.hidden && sheetRoot.dataset.taskId === id) {
                const task = effectiveTasks().find(t => t.id === id);
                if (task && sheetBody) sheetBody.innerHTML = taskSheetBody(task);
            }
            showToast(willDone ? "Tugas ditandai selesai." : "Tugas dibuka kembali.");
            return;
        }
        const done = getDoneTasks();
        if (done.has(id)) done.delete(id); else done.add(id);
        saveDoneTasks(done);
        render();
        if (sheetRoot && !sheetRoot.hidden && sheetRoot.dataset.taskId === id) {
            const task = effectiveTasks().find(t => t.id === id);
            if (task && sheetBody) sheetBody.innerHTML = taskSheetBody(task);
        }
        showToast(done.has(id) ? "Tugas ditandai selesai." : "Tugas dibuka kembali.");
    }
    async function loadSupabaseProfile(user) {
        if (!supabaseClient || !user) return;
        try {
            const {data: data, error: error} = await supabaseClient.from("profiles").select("nisn, full_name, role").eq("id", user.id).maybeSingle();
            if (error || !data) {
                state.accountRole = "siswa";
                return;
            }
            state.accountNisn = data.nisn || ""; state.accountName = data.full_name || "";
            if ([ "admin", "sekretaris", "bendahara", "siswa" ].includes(data.role)) state.accountRole = data.role;
        } catch (error) {}
    }
    async function handleAdminLogin(form) {
        const nisn = String(form.elements.nisn.value || "").trim();
        const password = String(form.elements.password.value || "");
        const errorEl = $("#admin-error");
        const setError = message => {
            state.adminError = message;
            if (errorEl) errorEl.textContent = message;
        };
        if (!nisn || !password) {
            setError("NISN dan password wajib diisi.");
            return;
        }
        const localDemo = isLocalHost() && nisn === LOCAL_DEMO_NISN;
        if (!localDemo && !/^\d{10}$/.test(nisn)) {
            setError("NISN harus 10 digit angka.");
            return;
        }
        let usedLocalFallback = false;
        if (supabaseClient && !localDemo) {
            try {
                const {data: data, error: error} = await supabaseClient.auth.signInWithPassword({
                    email: nisnToEmail(nisn),
                    password: password
                });
                if (error || !data || !data.session) {
                    if (!isLocalHost()) {
                        setError("NISN atau password salah. Coba lagi.");
                        return;
                    }
                    usedLocalFallback = true;
                } else {
                    state.supabaseUser = data.session.user;
                    state.adminError = "";
                    state.forcePassword = password === D.meta.adminDefaultPass;
                    state.session = !state.forcePassword;
                    try {
                        if (state.forcePassword) sessionStorage.setItem("xpplg1:force-password", "1");
                        else sessionStorage.removeItem("xpplg1:force-password");
                    } catch (error) {}
                    state.adminTab = "tugas";
                    await loadSupabaseProfile(data.session.user);
                    await loadRemoteTaskCompletions();
                    render();
                    showToast("Login berhasil. Selamat datang!");
                    return;
                }
            } catch (error) {
                usedLocalFallback = true;
            }
        }
        if (!localDemo) {
            setError(isLocalHost() ? `Untuk demo lokal gunakan NISN ${LOCAL_DEMO_NISN}.` : "NISN atau password salah. Coba lagi.");
            return;
        }
        const previousOwner = storage.get(KEYS.ownerNisn);
        if (previousOwner && previousOwner !== LOCAL_DEMO_NISN) storage.remove(KEYS.adminPassword);
        if (!await verifyAdminPassword(password)) {
            setError("NISN atau password salah. Coba lagi.");
            return;
        }
        setOwnerNisn(LOCAL_DEMO_NISN);
        state.accountNisn = LOCAL_DEMO_NISN;
        state.adminError = "";
        state.adminTab = "tugas";
        state.forcePassword = !hasCustomAdminPassword();
        if (!state.forcePassword) {
            state.session = true;
            session.set();
        }
        render();
        if (usedLocalFallback) showToast("Masuk mode lokal. Akun Supabase belum tersambung."); else showToast(state.forcePassword ? "Masuk. Buat password baru dulu, ya." : "Login berhasil. Selamat datang!");
    }
    async function handlePasswordChange(form) {
        const current = String(form.elements.currentPassword.value || "");
        const next = String(form.elements.newPassword.value || "");
        const confirm = String(form.elements.confirmPassword.value || "");
        const errorEl = $("#password-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (!current || !next || !confirm) {
            setError("Semua kolom wajib diisi.");
            return;
        }
        if (!await verifyAdminPassword(current)) {
            setError("Password saat ini salah.");
            return;
        }
        if (next.length < 6) {
            setError("Password baru minimal 6 karakter.");
            return;
        }
        if (next === current) {
            setError("Password baru harus berbeda dari password saat ini.");
            return;
        }
        if (next !== confirm) {
            setError("Konfirmasi password tidak cocok.");
            return;
        }
        storage.set(KEYS.adminPassword, await hashPassword(next));
        form.reset();
        render();
        showToast("Password demo diperbarui di browser ini.");
    }
    async function handleSetupPassword(form) {
        const next = String(form.elements.newPassword.value || "");
        const confirm = String(form.elements.confirmPassword.value || "");
        const errorEl = $("#setup-password-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (!next || !confirm) {
            setError("Semua kolom wajib diisi.");
            return;
        }
        if (next.length < 6) {
            setError("Password minimal 6 karakter.");
            return;
        }
        if (next === D.meta.adminDefaultPass) {
            setError("Gunakan password selain password awal.");
            return;
        }
        if (next !== confirm) {
            setError("Konfirmasi password tidak cocok.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.auth.updateUser({ password: next });
            if (error) {
                setError("Gagal menyimpan password. Coba lagi.");
                return;
            }
            try { sessionStorage.removeItem("xpplg1:force-password"); } catch (error) {}
            state.forcePassword = false;
            state.session = true;
            state.adminTab = "tugas";
            render();
            showToast("Password baru tersimpan. Selamat datang.");
            return;
        }
        storage.set(KEYS.adminPassword, await hashPassword(next));
        state.forcePassword = false;
        state.session = true;
        session.set();
        state.adminTab = "tugas";
        render();
        showToast("Password tersimpan. Selamat datang.");
    }
    function handleForgotPassword(form) {
        const nisn = String(form.elements.nisn.value || "").trim();
        const message = String(form.elements.message.value || "").trim().slice(0, 200);
        const errorEl = $("#forgot-error");
        const setError = text => {
            if (errorEl) errorEl.textContent = text;
        };
        if (!/^\d{10}$/.test(nisn) && !(isLocalHost() && nisn === LOCAL_DEMO_NISN)) {
            setError("NISN harus 10 digit angka.");
            return;
        }
        const owner = ownerNisn();
        if (owner && nisn !== owner) {
            setError("NISN tidak terdaftar.");
            return;
        }
        const requests = getResetRequests();
        if (requests.some(item => item.nisn === nisn && item.status === "pending")) {
            setError("Permintaan untuk NISN ini masih menunggu admin.");
            return;
        }
        requests.unshift({
            id: "req-" + Date.now() + "-" + Math.random().toString(16).slice(2, 6),
            nisn: nisn,
            message: message,
            createdAt: Date.now(),
            status: "pending"
        });
        saveResetRequests(requests);
        if (sheetBody) {
            sheetBody.innerHTML = `<div class="forgot-success">\n        <span class="admin-lock">${icon("check")}</span>\n        <h3>Permintaan terkirim</h3>\n        <p class="muted">Admin akan melihat permintaanmu di menu Permintaan pada dashboard. Setelah direset, masuk lagi dengan password awal.</p>\n        <button type="button" class="btn btn-secondary" data-action="close-sheet">Tutup</button>\n      </div>`;
        }
        showToast("Permintaan reset password terkirim.");
    }
    function handleResetAction(action, id) {
        const requests = getResetRequests();
        const index = requests.findIndex(item => item.id === id);
        if (index === -1) return;
        if (action === "delete-reset") {
            requests.splice(index, 1);
            saveResetRequests(requests);
            render();
            showToast("Permintaan dihapus dari riwayat.");
            return;
        }
        if (action === "approve-reset") {
            storage.remove(KEYS.adminPassword);
            requests[index].status = "done";
            requests[index].handledAt = Date.now();
            saveResetRequests(requests);
            render();
            showToast("Password direset ke 123456.");
            return;
        }
        if (action === "dismiss-reset") {
            requests[index].status = "done";
            requests[index].handledAt = Date.now();
            saveResetRequests(requests);
            render();
            showToast("Permintaan ditandai selesai.");
        }
    }
    async function handleTaskAdminForm(form) {
        const id = form.dataset.id || "";
        const title = readField(form, "title");
        const mapel = readField(form, "mapel");
        const dueDate = readField(form, "dueDate");
        const desc = readField(form, "desc");
        const attachmentLabel = readField(form, "attachmentLabel");
        const attachmentUrl = readField(form, "attachmentUrl");
        if (!title || !mapel || !isISODate(dueDate)) {
            formError("Judul, mapel, dan deadline wajib diisi.");
            return;
        }
        if (attachmentUrl && !isHttpUrl(attachmentUrl)) {
            formError("URL lampiran harus diawali http:// atau https://.");
            return;
        }
        const record = {
            mapel: mapel,
            title: title,
            desc: desc,
            dueDate: dueDate,
            attachment: attachmentUrl ? {
                label: attachmentLabel || "Lampiran",
                url: attachmentUrl
            } : null
        };
        if (supabaseClient && state.supabaseUser) {
            const payload = {
                mapel: mapel,
                title: title,
                description: desc,
                due_date: dueDate,
                attachment_label: attachmentUrl ? attachmentLabel || "Lampiran" : null,
                attachment_url: attachmentUrl || null
            };
            const result = id
                ? await supabaseClient.from("tasks").update(payload).eq("id", id)
                : await supabaseClient.from("tasks").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteTasks();
            closeSheet();
            render();
            showToast(id ? "Tugas diperbarui." : "Tugas ditambahkan.");
            return;
        }
        const ok = id ? updateRecord("tasks", id, record) : addRecord("tasks", Object.assign({
            id: newId("t-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Tugas diperbarui." : "Tugas ditambahkan.");
    }
    async function handleKasAdminForm(form) {
        const id = form.dataset.id || "";
        const date = readField(form, "date");
        const desc = readField(form, "desc");
        const type = readField(form, "type") === "keluar" ? "keluar" : "masuk";
        const category = normaliseFinanceCategory(readField(form, "category"));
        const amount = Number(readField(form, "amount"));
        if (!isISODate(date) || !desc) {
            formError("Tanggal dan keterangan wajib diisi.");
            return;
        }
        if (!Number.isFinite(amount) || amount <= 0 || Math.round(amount) !== amount) {
            formError("Nominal harus bilangan bulat lebih dari 0.");
            return;
        }
        if (type === "keluar") {
            const existing = id ? effectiveKasMutations().find(m => m.id === id) : null;
            let available = categoryTotals(category).balance;
            if (existing && existing.category === category) {
                available -= existing.type === "masuk" ? existing.amount : -existing.amount;
            }
            if (amount > available) {
                formError(`Saldo ${financeLabel(category)} tidak cukup. Maksimal ${formatRupiah(Math.max(0, available))}.`);
                return;
            }
        }
        const record = {
            date: date,
            desc: desc,
            type: type,
            amount: amount,
            category: category
        };
        if (supabaseClient && state.supabaseUser) {
            const payload = {
                date: date,
                description: desc,
                type: type,
                amount: amount,
                category: category
            };
            const result = id
                ? await supabaseClient.from("kas_mutations").update(payload).eq("id", id)
                : await supabaseClient.from("kas_mutations").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteKas();
            closeSheet();
            render();
            showToast(id ? "Mutasi diperbarui." : "Mutasi dicatat.");
            return;
        }
        const ok = id ? updateRecord("kasMutations", id, record) : addRecord("kasMutations", Object.assign({
            id: newId("k-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Mutasi diperbarui." : "Mutasi dicatat.");
    }
    async function handleAttendanceAdminForm(form) {
        const id = form.dataset.id || "";
        const date = readField(form, "date");
        const studentId = readField(form, "studentId");
        const status = readField(form, "status");
        const note = readField(form, "note");
        if (!isISODate(date) || !studentById(studentId) || ![ "sakit", "izin", "alpa" ].includes(status)) {
            formError("Tanggal, siswa, dan status wajib diisi dengan benar.");
            return;
        }
        const record = {
            date: date,
            studentId: studentId,
            status: status,
            note: note
        };
        if (supabaseClient && state.supabaseUser) {
            const payload = {
                date: date,
                student_id: studentId,
                status: status,
                note: note
            };
            const result = id
                ? await supabaseClient.from("attendance").update(payload).eq("id", id)
                : await supabaseClient.from("attendance").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteAttendance();
            closeSheet();
            render();
            showToast(id ? "Catatan absensi diperbarui." : "Absensi dicatat.");
            return;
        }
        const ok = id ? updateRecord("attendance", id, record) : addRecord("attendance", Object.assign({
            id: newId("a-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Catatan absensi diperbarui." : "Absensi dicatat.");
    }
    async function handleGalleryAdminForm(form) {
        const id = form.dataset.id || "";
        const title = readField(form, "title");
        const album = readField(form, "album");
        const date = readField(form, "date") || toISODate(startOfToday());
        const desc = readField(form, "desc");
        const imageUrl = readField(form, "imageUrl");
        const fileInput = form.elements.imageFile;
        const file = fileInput && fileInput.files ? fileInput.files[0] : null;
        const existing = id ? effectiveGalleryItems().find(g => g.id === id) : null;
        if (!title || !album) {
            formError("Judul dan album wajib diisi.");
            return;
        }
        if (!isISODate(date)) {
            formError("Tanggal tidak valid.");
            return;
        }
        if (imageUrl && !isImageUrl(imageUrl)) {
            formError("URL gambar harus http(s) atau data:image.");
            return;
        }
        let image = imageUrl || (existing ? existing.image || "" : "");
        if (file) {
            try {
                image = await compressImage(file);
            } catch (error) {
                formError(error.message || "Gagal memproses gambar.");
                return;
            }
            if (image.length > 3e5) {
                formError("Gambar masih terlalu besar setelah dikompres. Pakai URL atau gambar yang lebih kecil.");
                return;
            }
        }
        const record = {
            title: title,
            album: album,
            date: date,
            desc: desc,
            tone: existing ? existing.tone : effectiveGalleryAlbums().indexOf(album) % 4 + 1,
            image: image
        };
        if (supabaseClient && state.supabaseUser) {
            const albumRow = (remoteGalleryAlbums || []).find(a => a.name === album);
            if (!albumRow) {
                formError("Album tidak ditemukan di server.");
                return;
            }
            const payload = {
                album_id: albumRow.id,
                title: title,
                description: desc,
                image_url: image || null,
                date: date
            };
            const result = id
                ? await supabaseClient.from("gallery_items").update(payload).eq("id", id)
                : await supabaseClient.from("gallery_items").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteGallery();
            closeSheet();
            render();
            showToast(id ? "Foto diperbarui." : "Foto ditambahkan.");
            return;
        }
        const ok = id ? updateRecord("galleryItems", id, record) : addRecord("galleryItems", Object.assign({
            id: newId("g-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Foto diperbarui." : "Foto ditambahkan.");
    }
    async function handleAlbumAdminForm(form) {
        const name = readField(form, "name");
        if (!name) {
            formError("Nama album wajib diisi.");
            return;
        }
        if (name.length > 40) {
            formError("Nama album maksimal 40 karakter.");
            return;
        }
        if (effectiveGalleryAlbums().some(album => album.toLowerCase() === name.toLowerCase())) {
            formError("Album itu sudah ada.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("gallery_albums").insert({ name: name });
            if (error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteGallery();
            closeSheet();
            render();
            showToast("Album ditambahkan.");
            return;
        }
        const next = cloneDelta();
        next.galleryAlbums = (next.galleryAlbums || []).concat([ name ]);
        next.galleryAlbumsDeleted = (next.galleryAlbumsDeleted || []).filter(album => album !== name);
        if (!saveAdminDelta(next)) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast("Album ditambahkan.");
    }
    async function handleMaterialAdminForm(form) {
        const id = form.dataset.id || "";
        const mapel = readField(form, "mapel");
        const title = readField(form, "title");
        const type = readField(form, "type") || "Catatan";
        const date = readField(form, "date") || toISODate(startOfToday());
        const url = readField(form, "url");
        const note = readField(form, "note");
        if (!mapel || !title || !url) {
            formError("Mapel, judul, dan URL wajib diisi.");
            return;
        }
        if (!isHttpUrl(url)) {
            formError("URL materi harus diawali http:// atau https://.");
            return;
        }
        if (!isISODate(date)) {
            formError("Tanggal tidak valid.");
            return;
        }
        const record = {
            mapel: mapel,
            title: title,
            type: type,
            date: date,
            url: url,
            note: note
        };
        if (supabaseClient && state.supabaseUser) {
            const payload = {
                subject: mapel,
                title: title,
                type: type,
                url: url,
                note: note,
                date: date
            };
            const result = id
                ? await supabaseClient.from("materials").update(payload).eq("id", id)
                : await supabaseClient.from("materials").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteMaterials();
            closeSheet();
            render();
            showToast(id ? "Materi diperbarui." : "Materi ditambahkan.");
            return;
        }
        const ok = id ? updateRecord("materials", id, record) : addRecord("materials", Object.assign({
            id: newId("m-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Materi diperbarui." : "Materi ditambahkan.");
    }
    async function handleInstagramForm(form) {
        const handle = readField(form, "handle").replace(/^@+/, "");
        if (handle && !/^[A-Za-z0-9._]{1,30}$/.test(handle)) {
            formError("Username Instagram hanya huruf, angka, titik, dan garis bawah.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("class_settings").update({
                instagram: handle
            }).eq("id", 1);
            if (error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteClassData();
            render();
            showToast(handle ? "Instagram kelas disimpan." : "Instagram kelas dikosongkan.");
            return;
        }
        const next = cloneDelta();
        next.settings = Object.assign({}, next.settings || {}, {
            instagram: handle
        });
        if (!saveAdminDelta(next)) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        render();
        showToast(handle ? "Instagram kelas disimpan." : "Instagram kelas dikosongkan.");
    }
    async function handleAnnouncementAdminForm(form) {
        const id = form.dataset.id || "";
        const type = readField(form, "type") === "notifikasi" ? "notifikasi" : "pengumuman";
        const title = readField(form, "title");
        const body = readField(form, "body");
        const date = readField(form, "date") || toISODate(startOfToday());
        const pinned = Boolean(form.elements.pinned && form.elements.pinned.checked);
        const active = Boolean(form.elements.active && form.elements.active.checked);
        if (!title || !body) {
            formError("Judul dan isi wajib diisi.");
            return;
        }
        if (!isISODate(date)) {
            formError("Tanggal tidak valid.");
            return;
        }
        const record = {
            type: type,
            title: title,
            body: body,
            date: date,
            pinned: pinned,
            active: active,
            author: "Admin"
        };
        if (supabaseClient && state.supabaseUser) {
            const result = id
                ? await supabaseClient.from("announcements").update(record).eq("id", id)
                : await supabaseClient.from("announcements").insert(record);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteAnnouncements();
            closeSheet();
            render();
            showToast(id ? "Pengumuman diperbarui." : "Pengumuman ditambahkan.");
            return;
        }
        const ok = id ? updateRecord("announcements", id, record) : addRecord("announcements", Object.assign({
            id: newId("ann-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        closeSheet();
        render();
        showToast(id ? "Pengumuman diperbarui." : "Pengumuman ditambahkan.");
    }
    async function handleDuesForm(form) {
        const raw = readField(form, "dues");
        const dues = Number(raw);
        const rawPoe = readField(form, "poeDaily");
        const poeDaily = Number(rawPoe);
        const errorEl = $("#dues-error");
        const setError = message => {
            if (errorEl) errorEl.textContent = message;
        };
        if (raw === "" || !Number.isFinite(dues) || dues < 0 || Math.round(dues) !== dues) {
            setError("Nominal iuran harus angka bulat 0 atau lebih.");
            return;
        }
        if (rawPoe === "" || !Number.isFinite(poeDaily) || poeDaily < 0 || Math.round(poeDaily) !== poeDaily) {
            setError("Nominal Poe Ibu harus angka bulat 0 atau lebih.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("class_settings").update({
                dues_per_month: dues,
                poe_ibu_daily: poeDaily
            }).eq("id", 1);
            if (error) {
                setError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteClassData();
            render();
            showToast(dues > 0 ? `Iuran disimpan: ${formatRupiah(dues)}.` : "Iuran dikosongkan.");
            return;
        }
        const next = cloneDelta();
        next.settings = Object.assign({}, next.settings || {}, {
            dues: dues
        });
        if (!saveAdminDelta(next)) {
            setError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        render();
        showToast(dues > 0 ? `Iuran disimpan: ${formatRupiah(dues)}.` : "Iuran dikosongkan.");
    }
    async function handleScheduleAdminForm(form) {
        const id = form.getAttribute("data-id") || "";
        const day = Number(readField(form, "day"));
        const kindValue = readField(form, "kind");
        const start = readField(form, "start");
        const end = readField(form, "end");
        const subject = readField(form, "subject");
        const teacher = readField(form, "teacher");
        const room = readField(form, "room");
        const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
        if (!SCHOOL_DAYS.includes(day) || !subject) {
            formError("Hari dan nama kegiatan wajib diisi.");
            return;
        }
        if (!timePattern.test(start) || !timePattern.test(end) || minutesOf(end) <= minutesOf(start)) {
            formError("Jam mulai dan selesai tidak valid.");
            return;
        }
        const record = {
            day: day,
            start: start,
            end: end,
            subject: subject,
            teacher: teacher,
            room: room,
            kind: kindValue === "break" ? "break" : kindValue === "ceremony" ? "ceremony" : ""
        };
        if (supabaseClient && state.supabaseUser) {
            const payload = {
                day: day,
                start_time: start,
                end_time: end,
                subject: subject,
                teacher: teacher,
                room: room,
                kind: record.kind
            };
            const result = id
                ? await supabaseClient.from("schedule_entries").update(payload).eq("id", id)
                : await supabaseClient.from("schedule_entries").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            state.adminScheduleDay = day;
            await loadRemoteSchedule();
            closeSheet();
            render();
            showToast(id ? "Jadwal diperbarui." : "Jadwal ditambahkan.");
            return;
        }
        const ok = id ? updateRecord("schedule", id, record) : addRecord("schedule", Object.assign({
            id: newId("sch-local")
        }, record));
        if (!ok) {
            formError("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
            return;
        }
        state.adminScheduleDay = day;
        closeSheet();
        render();
        showToast(id ? "Jadwal diperbarui." : "Jadwal ditambahkan.");
    }
    function saveStructure(structure) {
        const next = cloneDelta();
        next.structure = structure;
        return saveAdminDelta(next);
    }
    async function handleWaliForm(form) {
        const name = readField(form, "name");
        const detail = readField(form, "detail");
        if (!name) {
            formError("Nama wali kelas wajib diisi.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("class_settings").update({
                wali_name: name,
                wali_detail: detail
            }).eq("id", 1);
            if (error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteClassData();
            closeSheet();
            render();
            showToast("Wali kelas diperbarui.");
            return;
        }
        const structure = JSON.parse(JSON.stringify(effectiveStructure()));
        structure.waliKelas = {
            name: name,
            detail: detail
        };
        if (!saveStructure(structure)) {
            formError("Gagal menyimpan.");
            return;
        }
        closeSheet();
        render();
        showToast("Wali kelas diperbarui.");
    }
    async function handleRoleForm(form) {
        const roleName = readField(form, "role");
        const type = readField(form, "type") === "seksi" ? "seksi" : "inti";
        const studentId = readField(form, "studentId");
        const student = studentById(studentId);
        if (!roleName) {
            formError("Nama jabatan wajib diisi.");
            return;
        }
        if (!student) {
            formError("Pilih siswa untuk jabatan ini.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            const oldType = form.getAttribute("data-type");
            const oldIndex = form.getAttribute("data-index");
            const isEdit = (oldType === "inti" || oldType === "seksi") && oldIndex !== "" && oldIndex !== null;
            const structure = effectiveStructure();
            const existing = isEdit ? (oldType === "inti" ? structure.inti : structure.seksi)[Number(oldIndex)] : null;
            const sectionList = type === "inti" ? structure.inti : structure.seksi;
            const maxSort = Math.max(0, ...sectionList.map(item => Number(item.sortOrder) || 0));
            const keepSort = existing && existing.remoteId && oldType === type;
            const payload = {
                section: type,
                role: roleName,
                absen: student.absen,
                sort_order: keepSort ? existing.sortOrder : maxSort + 1
            };
            const result = existing && existing.remoteId
                ? await supabaseClient.from("structure_roles").update(payload).eq("id", existing.remoteId)
                : await supabaseClient.from("structure_roles").insert(payload);
            if (result.error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteClassData();
            closeSheet();
            render();
            showToast(isEdit ? "Jabatan diperbarui." : "Jabatan ditambahkan.");
            return;
        }
        const structure = JSON.parse(JSON.stringify(effectiveStructure()));
        const oldType = form.getAttribute("data-type");
        const oldIndex = form.getAttribute("data-index");
        const isEdit = (oldType === "inti" || oldType === "seksi") && oldIndex !== "" && oldIndex !== null;
        let item = {
            role: roleName,
            studentId: studentId
        };
        if (isEdit) {
            const oldList = oldType === "inti" ? structure.inti : structure.seksi;
            const removed = oldList.splice(Number(oldIndex), 1)[0];
            if (removed) item = Object.assign(removed, {
                role: roleName,
                studentId: studentId
            });
        }
        (type === "inti" ? structure.inti : structure.seksi).push(item);
        if (!saveStructure(structure)) {
            formError("Gagal menyimpan.");
            return;
        }
        closeSheet();
        render();
        showToast(isEdit ? "Jabatan diperbarui." : "Jabatan ditambahkan.");
    }
    async function deleteRole(type, index) {
        if (supabaseClient && state.supabaseUser) {
            const current = effectiveStructure();
            const currentList = type === "seksi" ? current.seksi : current.inti;
            const item = currentList[Number(index)];
            if (!item || !item.remoteId) {
                showToast("Jabatan tidak ditemukan di server.");
                return;
            }
            const { error } = await supabaseClient.from("structure_roles").delete().eq("id", item.remoteId);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteClassData();
            closeSheet();
            render();
            showToast("Jabatan dihapus.");
            return;
        }
        const structure = JSON.parse(JSON.stringify(effectiveStructure()));
        const list = type === "seksi" ? structure.seksi : structure.inti;
        if (!list[Number(index)]) return;
        list.splice(Number(index), 1);
        if (!saveStructure(structure)) {
            showToast("Gagal menyimpan.");
            return;
        }
        closeSheet();
        render();
        showToast("Jabatan dihapus.");
    }
    async function handleSubjectAdminForm(form) {
        const name = readField(form, "name");
        if (!name) {
            formError("Nama tab wajib diisi.");
            return;
        }
        if (name.length > 40) {
            formError("Nama tab maksimal 40 karakter.");
            return;
        }
        if (effectiveSubjects().some(subject => subject.toLowerCase() === name.toLowerCase())) {
            formError("Tab itu sudah ada.");
            return;
        }
        if (supabaseClient && state.supabaseUser) {
            if (remoteSubjects === null) {
                formError("Tabel subjects belum ada di server. Jalankan supabase/subjects.sql dulu.");
                return;
            }
            const { error } = await supabaseClient.from("subjects").insert({ name: name });
            if (error) {
                formError("Gagal menyimpan ke server.");
                return;
            }
            await loadRemoteMaterials();
            closeSheet();
            render();
            showToast("Tab mapel ditambahkan.");
            return;
        }
        const next = cloneDelta();
        next.subjects = Array.from(new Set((next.subjects || []).concat([ name ])));
        next.subjectsDeleted = (next.subjectsDeleted || []).filter(subject => subject !== name);
        if (!saveAdminDelta(next)) {
            formError("Gagal menyimpan.");
            return;
        }
        closeSheet();
        render();
        showToast("Tab mapel ditambahkan.");
    }
    function openDeleteAlbumConfirm(album) {
        const count = effectiveGalleryItems().filter(item => item.album === album).length;
        openSheet("Hapus album?", `<div class="confirm-panel">\n      <p>Hapus album <strong>${esc(album)}</strong>${count ? ` beserta <strong>${count} foto</strong> di dalamnya` : ""}? Tindakan ini tidak bisa dibatalkan.</p>\n      <div class="confirm-actions">\n        <button type="button" class="btn btn-secondary" data-action="close-sheet">Batal</button>\n        <button type="button" class="btn btn-danger" data-action="confirm-delete-album" data-album="${esc(album)}">${icon("trash")} Hapus album</button>\n      </div>\n    </div>`);
    }
    async function deleteGalleryAlbum(album) {
        if (supabaseClient && state.supabaseUser) {
            const albumRow = (remoteGalleryAlbums || []).find(a => a.name === album);
            if (albumRow) {
                const items = await supabaseClient.from("gallery_items").delete().eq("album_id", albumRow.id);
                if (items.error) {
                    showToast("Gagal menghapus di server.");
                    return;
                }
                const albums = await supabaseClient.from("gallery_albums").delete().eq("id", albumRow.id);
                if (albums.error) {
                    showToast("Gagal menghapus di server.");
                    return;
                }
            }
            if (state.galleryAlbum === album) state.galleryAlbum = "Semua";
            await loadRemoteGallery();
            closeSheet();
            render();
            showToast("Album dan isinya dihapus.");
            return;
        }
        const next = cloneDelta();
        effectiveGalleryItems().filter(item => item.album === album).forEach(item => applyDeleteToDelta(next, "galleryItems", item.id));
        next.galleryAlbums = (next.galleryAlbums || []).filter(name => name !== album);
        next.galleryAlbumsDeleted = Array.from(new Set((next.galleryAlbumsDeleted || []).concat([ album ])));
        if (!saveAdminDelta(next)) {
            showToast("Gagal menyimpan. Penyimpanan browser penuh.");
            return;
        }
        if (state.galleryAlbum === album) state.galleryAlbum = "Semua";
        closeSheet();
        render();
        showToast("Album dan isinya dihapus.");
    }
    function openDeleteSubjectConfirm(subject) {
        const count = effectiveMaterials().filter(item => item.mapel === subject).length;
        openSheet("Hapus tab mapel?", `<div class="confirm-panel">\n      <p>Hapus tab <strong>${esc(subject)}</strong>${count ? ` beserta <strong>${count} materi</strong> di dalamnya` : ""}? Tindakan ini tidak bisa dibatalkan.</p>\n      <div class="confirm-actions">\n        <button type="button" class="btn btn-secondary" data-action="close-sheet">Batal</button>\n        <button type="button" class="btn btn-danger" data-action="confirm-delete-subject" data-subject="${esc(subject)}">${icon("trash")} Hapus tab</button>\n      </div>\n    </div>`);
    }
    async function deleteSubjectTab(subject) {
        if (supabaseClient && state.supabaseUser) {
            const removeMaterials = await supabaseClient.from("materials").delete().eq("subject", subject);
            if (removeMaterials.error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            const subjectRow = (remoteSubjects || []).find(item => item.name === subject);
            if (subjectRow) {
                const removeSubject = await supabaseClient.from("subjects").delete().eq("id", subjectRow.id);
                if (removeSubject.error) {
                    showToast("Gagal menghapus di server.");
                    return;
                }
            }
            if (state.materiMapel === subject) state.materiMapel = "semua";
            await loadRemoteMaterials();
            closeSheet();
            render();
            showToast("Tab dan isinya dihapus.");
            return;
        }
        const next = cloneDelta();
        effectiveMaterials().filter(item => item.mapel === subject).forEach(item => applyDeleteToDelta(next, "materials", item.id));
        next.subjects = (next.subjects || []).filter(name => name !== subject);
        next.subjectsDeleted = Array.from(new Set((next.subjectsDeleted || []).concat([ subject ])));
        if (!saveAdminDelta(next)) {
            showToast("Gagal menyimpan. Penyimpanan browser penuh.");
            return;
        }
        if (state.materiMapel === subject) state.materiMapel = "semua";
        closeSheet();
        render();
        showToast("Tab dan isinya dihapus.");
    }
    function compressImage(file) {
        return new Promise((resolve, reject) => {
            if (!file || !/^image\//.test(file.type || "")) {
                reject(new Error("File harus berupa gambar."));
                return;
            }
            if (typeof FileReader === "undefined") {
                reject(new Error("Browser tidak mendukung unggah gambar."));
                return;
            }
            const reader = new FileReader;
            reader.onerror = () => reject(new Error("Gagal membaca file."));
            reader.onload = () => {
                const img = new Image;
                img.onerror = () => reject(new Error("Gambar tidak bisa dibuka."));
                img.onload = () => {
                    const maxSide = 1200;
                    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
                    const width = Math.max(1, Math.round(img.width * scale));
                    const height = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) {
                        reject(new Error("Browser tidak mendukung kompresi gambar. Pakai URL gambar."));
                        return;
                    }
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL("image/jpeg", .72));
                };
                img.src = String(reader.result);
            };
            reader.readAsDataURL(file);
        });
    }
    function findRecord(collection, id) {
        if (collection === "tasks") return effectiveTasks().find(item => item.id === id);
        if (collection === "kasMutations") return effectiveKasMutations().find(item => item.id === id);
        if (collection === "attendance") return effectiveAttendance().find(item => item.id === id);
        if (collection === "galleryItems") return effectiveGalleryItems().find(item => item.id === id);
        if (collection === "materials") return effectiveMaterials().find(item => item.id === id);
        if (collection === "schedule") return effectiveSchedule().find(item => item.id === id);
        if (collection === "announcements") return effectiveAnnouncements().find(item => item.id === id);
        return null;
    }
    function recordLabel(collection, item) {
        if (collection === "attendance") {
            const s = studentById(item.studentId);
            return `${s ? s.nick : "Siswa"} · ${formatShort(parseISODate(item.date))} · ${statusLabel(item.status)}`;
        }
        if (collection === "schedule") return `${DAY_LONG[Number(item.day)] || ""} ${item.start} · ${item.subject}`.trim();
        return item.title || item.desc || item.note || "data ini";
    }
    function openDeleteConfirm(collection, id) {
        const item = findRecord(collection, id);
        if (!item) return;
        const onServer = supabaseClient && state.supabaseUser;
        openSheet("Hapus data?", `<div class="confirm-panel">\n      <p>Hapus <strong>${esc(recordLabel(collection, item))}</strong>? ${onServer ? "Data akan dihapus dari server" : "Perubahan hanya tersimpan di browser ini"} dan tidak bisa dibatalkan.</p>\n      <div class="confirm-actions">\n        <button type="button" class="btn btn-secondary" data-action="close-sheet">Batal</button>\n        <button type="button" class="btn btn-danger" data-action="confirm-delete" data-collection="${esc(collection)}" data-id="${esc(id)}">${icon("trash")} Hapus</button>\n      </div>\n    </div>`);
    }
    async function confirmDelete(collection, id) {
        if (collection === "announcements" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("announcements").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteAnnouncements();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "tasks" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("tasks").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteTasks();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "attendance" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("attendance").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteAttendance();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "galleryItems" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("gallery_items").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteGallery();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "materials" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("materials").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteMaterials();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "schedule" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("schedule_entries").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteSchedule();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (collection === "kasMutations" && supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("kas_mutations").delete().eq("id", id);
            if (error) {
                showToast("Gagal menghapus di server.");
                return;
            }
            await loadRemoteKas();
            closeSheet();
            render();
            showToast("Data dihapus.");
            return;
        }
        if (!deleteRecord(collection, id)) {
            showToast("Gagal menyimpan. Penyimpanan browser penuh.");
            return;
        }
        closeSheet();
        render();
        showToast("Data dihapus.");
    }
    async function togglePaid(month, studentId) {
        if (!month || !studentId) return;
        if (supabaseClient && state.supabaseUser) {
            const existing = (remoteKasPayments || []).find(row => row.month === month && row.studentId === studentId);
            const nextPaid = !(existing && existing.paid);
            const result = existing
                ? await supabaseClient.from("kas_payments").update({ paid: nextPaid }).eq("month", month).eq("student_id", studentId)
                : await supabaseClient.from("kas_payments").insert({ month: month, student_id: studentId, paid: nextPaid });
            if (result.error) {
                showToast("Gagal menyimpan di server.");
                return;
            }
            await loadRemoteKas();
            render();
            return;
        }
        const paid = new Set(effectiveKasPaid(month));
        if (paid.has(studentId)) paid.delete(studentId); else paid.add(studentId);
        const next = cloneDelta();
        next.kasPayments = Object.assign({}, next.kasPayments || {}, {
            [month]: Array.from(paid)
        });
        if (!saveAdminDelta(next)) {
            showToast("Gagal menyimpan. Penyimpanan browser penuh.");
            return;
        }
        render();
    }
    function openResetConfirm() {
        openSheet("Reset data admin?", `<div class="confirm-panel">\n      <p>Semua tambahan, editan, dan hapusan lokal akan dibuang, lalu data kembali seperti di <code>js/data.js</code>. Password dan permintaan reset tidak terhapus.</p>\n      <div class="confirm-actions">\n        <button type="button" class="btn btn-secondary" data-action="close-sheet">Batal</button>\n        <button type="button" class="btn btn-danger" data-action="confirm-reset">${icon("trash")} Reset data</button>\n      </div>\n    </div>`);
    }
    function resetAdminData() {
        storage.remove(KEYS.adminData);
        adminDelta = emptyAdminDelta();
        closeSheet();
        render();
        showToast("Data admin dikembalikan ke data awal.");
    }
    async function handleMenfess(form) {
        const field = form.elements.text;
        if (!field) return;
        const raw = String(field.value || "").trim();
        const errorEl = $("#menfess-error");
        const setError = message => {
            state.menfessError = message;
            if (errorEl) errorEl.textContent = message;
            field.focus();
        };
        if (raw.length < 10) {
            setError("Pesan minimal 10 karakter.");
            return;
        }
        if (raw.length > 280) {
            setError("Pesan maksimal 280 karakter.");
            return;
        }
        const cleaned = maskKasar(raw);
        if (supabaseClient && state.supabaseUser) {
            const { error } = await supabaseClient.from("menfess_messages").insert({ text: cleaned });
            if (error) {
                setError("Gagal mengirim ke server.");
                return;
            }
            field.value = "";
            state.menfessError = "";
            if (errorEl) errorEl.textContent = "";
            const counter = $("#menfess-count");
            if (counter) counter.textContent = "0";
            await loadRemoteMenfess();
            const countLabel = $("#menfess-count-label");
            if (countLabel) countLabel.textContent = `${menfessAll().length} pesan`;
            showToast(cleaned !== raw ? "Terkirim. Kata kasar disamarkan otomatis." : "Menfess terkirim.");
            return;
        }
        const savedRaw = storage.json(KEYS.menfess, []);
        const saved = Array.isArray(savedRaw) ? savedRaw : [];
        saved.unshift({
            id: "mfs-" + Date.now(),
            text: cleaned,
            ts: Date.now()
        });
        storage.setJson(KEYS.menfess, saved.slice(0, 50));
        field.value = "";
        state.menfessError = "";
        if (errorEl) errorEl.textContent = "";
        const counter = $("#menfess-count");
        if (counter) counter.textContent = "0";
        const list = $("#menfess-feed-list");
        if (list) list.innerHTML = menfessListHtml();
        const countLabel = $("#menfess-count-label");
        if (countLabel) countLabel.textContent = `${menfessAll().length} pesan`;
        showToast(cleaned !== raw ? "Terkirim. Kata kasar disamarkan otomatis." : "Menfess terkirim.");
    }
    function goBack() {
        if (window.history.length > 1) window.history.back(); else window.location.hash = "#/";
    }
    function togglePasswordVisibility(button) {
        const input = document.getElementById(button.getAttribute("data-target") || "");
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
        const iconEl = button.querySelector(".icon");
        if (iconEl) iconEl.innerHTML = show ? ICONS["eye-off"] : ICONS.eye;
    }
    function onClick(event) {
        const node = event.target instanceof Element ? event.target.closest("[data-action]") : null;
        if (!node) return;
        const action = node.getAttribute("data-action");
        switch (action) {
          case "back":
            goBack();
            break;

          case "toggle-theme":
            toggleTheme();
            break;

          case "open-notif":
            openAnnouncementsSheet();
            break;

          case "open-announcement":
            openAnnouncementSheet(node.getAttribute("data-id"));
            break;

          case "close-sheet":
            closeSheet();
            break;

          case "open-forgot":
            openForgotPasswordSheet();
            break;

          case "toggle-password":
            togglePasswordVisibility(node);
            break;

          case "tab":
            switchTab(node.getAttribute("data-group"), node.getAttribute("data-value"));
            break;

          case "day":
            state.akademikDay = Number(node.getAttribute("data-day")) || 1;
            render();
            break;

          case "task-filter":
            state.taskFilter = node.getAttribute("data-value") || "semua";
            render();
            break;

          case "toggle-task":
            toggleTask(node.getAttribute("data-id"));
            break;

          case "open-task":
            openTaskSheet(node.getAttribute("data-id"));
            break;

          case "open-member":
            openMemberSheet(node.getAttribute("data-id"));
            break;

          case "open-account-settings":
            openAccountSettingsSheet();
            break;

          case "pick-photo":
            {
                const photoInput = $("#photo-file");
                if (photoInput) photoInput.click();
                break;
            }

          case "remove-photo":
            if (saveAccountProfile({
                photo: ""
            })) {
                closeSheet();
                render();
                showToast("Foto profil dihapus.");
            } else {
                showToast("Gagal menyimpan. Penyimpanan browser penuh.");
            }
            break;

          case "clear-member-search":
            state.memberQuery = "";
            render();
            break;

          case "gallery-filter":
            state.galleryAlbum = node.getAttribute("data-value") || "Semua";
            render();
            break;

          case "open-gallery":
            openGallerySheet(node.getAttribute("data-id"));
            break;

          case "materi-filter":
            state.materiMapel = node.getAttribute("data-value") || "semua";
            render();
            break;

          case "finance-filter":
            state.kasCategory = normaliseFinanceCategory(node.getAttribute("data-value"));
            render();
            break;

          case "admin-finance-filter":
            state.adminKasCategory = normaliseFinanceCategory(node.getAttribute("data-value"));
            render();
            break;

          case "open-info":
            openInfoSheet();
            break;

          case "approve-reset":
          case "dismiss-reset":
          case "delete-reset":
            handleResetAction(action, node.getAttribute("data-id"));
            break;

          case "admin-add":
            openAdminForm(node.getAttribute("data-collection"), undefined, node.getAttribute("data-kind") || "", node.getAttribute("data-category") || "");
            break;

          case "admin-edit":
            openAdminForm(node.getAttribute("data-collection"), node.getAttribute("data-id"));
            break;

          case "admin-delete":
            openDeleteConfirm(node.getAttribute("data-collection"), node.getAttribute("data-id"));
            break;

          case "confirm-delete":
            confirmDelete(node.getAttribute("data-collection"), node.getAttribute("data-id"));
            break;

          case "add-album":
            openAlbumAdminForm();
            break;

          case "toggle-paid":
            togglePaid(node.getAttribute("data-month"), node.getAttribute("data-student"));
            break;

          case "admin-reset":
            openResetConfirm();
            break;

          case "confirm-reset":
            resetAdminData();
            break;

          case "scroll-tabs":
            {
                const strip = node.parentElement ? node.parentElement.querySelector(".segmented") : null;
                const amount = (Number(node.getAttribute("data-dir")) || 1) * 180;
                if (strip) {
                    try {
                        strip.scrollBy({
                            left: amount,
                            behavior: "smooth"
                        });
                    } catch (error) {
                        strip.scrollLeft += amount;
                    }
                }
                break;
            }

          case "settings-view":
            state.adminSettingsView = node.getAttribute("data-view") || "";
            render();
            break;

          case "settings-back":
            state.adminSettingsView = "";
            render();
            break;

          case "admin-schedule-day":
            state.adminScheduleDay = Number(node.getAttribute("data-day")) || 1;
            render();
            break;

          case "edit-wali":
            openWaliAdminForm();
            break;

          case "add-role":
            openRoleAdminForm();
            break;

          case "edit-role":
            openRoleAdminForm(node.getAttribute("data-type"), node.getAttribute("data-index"));
            break;

          case "delete-role":
            deleteRole(node.getAttribute("data-type"), node.getAttribute("data-index"));
            break;

          case "add-subject":
            openSubjectAdminForm();
            break;

          case "delete-subject":
            openDeleteSubjectConfirm(node.getAttribute("data-subject"));
            break;

          case "confirm-delete-subject":
            deleteSubjectTab(node.getAttribute("data-subject"));
            break;

          case "delete-album":
            openDeleteAlbumConfirm(node.getAttribute("data-album"));
            break;

          case "confirm-delete-album":
            deleteGalleryAlbum(node.getAttribute("data-album"));
            break;

          case "reload-announcements":
            loadRemoteAnnouncements();
            break;

          case "admin-logout":
            if (supabaseClient) supabaseClient.auth.signOut().catch(() => {});
            session.clear();
            try { sessionStorage.removeItem("xpplg1:force-password"); } catch (error) {}
            state.session = false;
            state.forcePassword = false;
            state.adminError = "";
            state.supabaseUser = null;
            state.accountRole = "admin";
            state.accountNisn = "";
            remoteTaskDone = null;
            replaceHash("#/");
            render();
            showToast("Kamu sudah keluar.");
            break;

          default:
            break;
        }
    }
    function onChange(event) {
        const el = event.target;
        if (!el || !el.dataset) return;
        if (el.id === "photo-file") {
            if (el.files && el.files[0]) startPhotoCrop(el.files[0]);
            el.value = "";
            return;
        }
        const key = el.dataset.select;
        if (key === "absensi-month") {
            state.absensiMonth = el.value;
            render();
        } else if (key === "kas-month") {
            state.kasMonth = el.value;
            render();
        } else if (key === "admin-kas-month") {
            state.adminKasMonth = el.value;
            render();
        }
    }
    function onInput(event) {
        const el = event.target;
        if (!el || !el.dataset) return;
        if (el.dataset.search === "members") {
            state.memberQuery = el.value;
            const box = $("#member-results");
            if (box) box.innerHTML = memberResultsHtml();
        } else if (el.dataset.search === "kas") {
            state.kasQuery = el.value;
            const box = $("#kas-status-list");
            if (box) box.innerHTML = kasStatusHtml();
        } else if (el.id === "menfess-text") {
            const counter = $("#menfess-count");
            if (counter) counter.textContent = String(el.value.length);
            const errorEl = $("#menfess-error");
            if (errorEl && errorEl.textContent) errorEl.textContent = "";
        }
    }
    function onSubmit(event) {
        if (event.target.id === "admin-form") {
            event.preventDefault();
            handleAdminLogin(event.target);
        } else if (event.target.id === "setup-password-form") {
            event.preventDefault();
            handleSetupPassword(event.target);
        } else if (event.target.id === "forgot-form") {
            event.preventDefault();
            handleForgotPassword(event.target);
        } else if (event.target.id === "password-form") {
            event.preventDefault();
            handlePasswordChange(event.target);
        } else if (event.target.id === "admin-task-form") {
            event.preventDefault();
            handleTaskAdminForm(event.target);
        } else if (event.target.id === "admin-kas-form") {
            event.preventDefault();
            handleKasAdminForm(event.target);
        } else if (event.target.id === "admin-absensi-form") {
            event.preventDefault();
            handleAttendanceAdminForm(event.target);
        } else if (event.target.id === "admin-gallery-form") {
            event.preventDefault();
            handleGalleryAdminForm(event.target);
        } else if (event.target.id === "admin-album-form") {
            event.preventDefault();
            handleAlbumAdminForm(event.target);
        } else if (event.target.id === "admin-materi-form") {
            event.preventDefault();
            handleMaterialAdminForm(event.target);
        } else if (event.target.id === "admin-subject-form") {
            event.preventDefault();
            handleSubjectAdminForm(event.target);
        } else if (event.target.id === "admin-schedule-form") {
            event.preventDefault();
            handleScheduleAdminForm(event.target);
        } else if (event.target.id === "admin-announcement-form") {
            event.preventDefault();
            handleAnnouncementAdminForm(event.target);
        } else if (event.target.id === "instagram-form") {
            event.preventDefault();
            handleInstagramForm(event.target);
        } else if (event.target.id === "dues-form") {
            event.preventDefault();
            handleDuesForm(event.target);
        } else if (event.target.id === "wali-form") {
            event.preventDefault();
            handleWaliForm(event.target);
        } else if (event.target.id === "role-form") {
            event.preventDefault();
            handleRoleForm(event.target);
        } else if (event.target.id === "account-profile-form") {
            event.preventDefault();
            handleAccountProfileForm(event.target);
        } else if (event.target.id === "account-password-form") {
            event.preventDefault();
            handleAccountPasswordForm(event.target);
        } else if (event.target.id === "account-role-form") {
            event.preventDefault();
            handleAccountRoleForm(event.target);
        } else if (event.target.id === "menfess-form") {
            event.preventDefault();
            handleMenfess(event.target);
        }
    }
    function onKeydown(event) {
        if (!sheetRoot || sheetRoot.hidden) return;
        if (event.key === "Escape") {
            event.preventDefault();
            closeSheet();
            return;
        }
        if (event.key !== "Tab" || !sheet) return;
        const focusables = $$('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])', sheet).filter(el => el.offsetParent !== null || el === document.activeElement);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
    async function syncServerClock() {
        if (!supabaseClient) return false;
        const started = Date.now();
        try {
            const {data: data, error: error} = await supabaseClient.rpc("server_now");
            if (error || !data) return false;
            const finished = Date.now();
            const server = new Date(data).getTime();
            if (!Number.isFinite(server)) return false;
            clockOffset = server + (finished - started) / 2 - finished;
            return true;
        } catch (error) {
            return false;
        }
    }
    function init() {
        hydrateIcons(document);
        applyTheme(preferredTheme(), false);
        document.addEventListener("click", onClick);
        document.addEventListener("change", onChange);
        document.addEventListener("input", onInput);
        document.addEventListener("submit", onSubmit);
        document.addEventListener("keydown", onKeydown);
        window.addEventListener("hashchange", () => render({
            scrollTop: true
        }));
        if (supabaseClient) {
            supabaseClient.auth.getSession().then(({data: data}) => {
                if (!data || !data.session) {
                    try { sessionStorage.removeItem("xpplg1:force-password"); } catch (error) {}
                    return null;
                }
                let force = false;
                try { force = sessionStorage.getItem("xpplg1:force-password") === "1"; } catch (error) {}
                state.supabaseUser = data.session.user;
                state.forcePassword = force;
                state.session = !force;
                return loadSupabaseProfile(data.session.user).then(() => loadRemoteTaskCompletions());
            }).catch(() => {});
            syncServerClock().then(ok => {
                if (ok) render();
            });
            window.setInterval(() => {
                syncServerClock();
            }, 15 * 60 * 1e3);
            document.addEventListener("visibilitychange", () => {
                if (!document.hidden) syncServerClock();
            });
            loadRemoteAnnouncements();
            loadRemoteTasks();
            loadRemoteAttendance();
            loadRemoteGallery();
            loadRemoteMaterials();
            loadRemoteSchedule();
            loadRemoteClassData();
            loadRemoteKas();
            loadRemoteMenfess();
        }
        let lastMinute = "";
        window.setInterval(() => {
            const now = jakartaNow();
            const key = `${toISODate(now)}-${now.getHours()}-${now.getMinutes()}`;
            if (key === lastMinute) return;
            lastMinute = key;
            if (sheetRoot && !sheetRoot.hidden) return;
            const active = document.activeElement;
            if (active && active !== document.body && active !== document.documentElement) return;
            render();
        }, 3e4);
        render();
    }
    init();
})();