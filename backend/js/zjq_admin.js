/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-14 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：backend/js/zjq_admin.js
说明：三级项目后台管理中心（PC 端）脚本；仪表盘、增删改查、数据库表查看三视图。
      与 frontend/ 的前端脚本分离，通过同源浏览器数据层实现与前端页面的联动。
      命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_user = window.zjq_common.zjq_guardAdmin();
    if (!zjq_user) {
        return;
    }
    document.getElementById("zjq_adminUser").textContent = "管理员：" + zjq_user.zjq_username;

    /* 后端数据库表清单：与 backend/data/ 下 5 张 JSON 表一一对应 */
    const zjq_dbTables = [
        { zjq_key: "zjq_recipes", zjq_file: "zjq_recipes.json", zjq_label: "菜谱表", zjq_store: "zjq_l3_recipes" },
        { zjq_key: "zjq_categories", zjq_file: "zjq_categories.json", zjq_label: "分类表", zjq_store: "zjq_l3_categories" },
        { zjq_key: "zjq_users", zjq_file: "zjq_users.json", zjq_label: "用户表", zjq_store: "zjq_l3_users" },
        { zjq_key: "zjq_ingredients", zjq_file: "zjq_ingredients.json", zjq_label: "食材表", zjq_store: "zjq_l3_ingredients" },
        { zjq_key: "zjq_faq", zjq_file: "zjq_faq.json", zjq_label: "问答表", zjq_store: "zjq_l3_faq" }
    ];

    /* 可增删改查的 3 个实体与表单字段 */
    const zjq_fields = {
        zjq_recipes: [
            { zjq_key: "zjq_title", zjq_label: "菜名" },
            { zjq_key: "zjq_category", zjq_label: "分类" },
            { zjq_key: "zjq_author", zjq_label: "作者" },
            { zjq_key: "zjq_done", zjq_label: "做过人数" },
            { zjq_key: "zjq_cover", zjq_label: "图片路径" },
            { zjq_key: "zjq_intro", zjq_label: "简介" }
        ],
        zjq_categories: [
            { zjq_key: "zjq_name", zjq_label: "分类名" },
            { zjq_key: "zjq_icon", zjq_label: "图标" },
            { zjq_key: "zjq_desc", zjq_label: "描述" },
            { zjq_key: "zjq_sort", zjq_label: "排序" }
        ],
        zjq_users: [
            { zjq_key: "zjq_username", zjq_label: "用户名" },
            { zjq_key: "zjq_nickname", zjq_label: "昵称" },
            { zjq_key: "zjq_email", zjq_label: "邮箱" },
            { zjq_key: "zjq_role", zjq_label: "角色" },
            { zjq_key: "zjq_password", zjq_label: "新密码（留空不改）" }
        ]
    };
    const zjq_entityLabels = { zjq_recipes: "菜谱", zjq_categories: "分类", zjq_users: "用户" };
    const zjq_state = {
        zjq_entity: "zjq_recipes", zjq_keyword: "", zjq_page: 1, zjq_pageSize: 8,
        zjq_editing: null, zjq_view: "dashboard", zjq_dbKey: null
    };

    /* ---------- 视图切换 ---------- */
    const zjq_views = {
        dashboard: { zjq_el: "zjq_pcViewDashboard", zjq_title: "仪表盘" },
        crud: { zjq_el: "zjq_pcViewCrud", zjq_title: "数据管理（增删改查）" },
        database: { zjq_el: "zjq_pcViewDatabase", zjq_title: "数据库表" }
    };
    function zjq_switchView(zjq_name) {
        const zjq_view = zjq_views[zjq_name];
        if (!zjq_view) { return; }
        zjq_state.zjq_view = zjq_name;
        Object.keys(zjq_views).forEach(function (zjq_key) {
            document.getElementById(zjq_views[zjq_key].zjq_el).classList.toggle("zjq_pcHidden", zjq_key !== zjq_name);
        });
        document.querySelectorAll("#zjq_pcNav .zjq_pcNavItem").forEach(function (zjq_node) {
            zjq_node.classList.toggle("zjq_pcActive", zjq_node.dataset.zjqView === zjq_name);
        });
        document.getElementById("zjq_pcTitle").textContent = zjq_view.zjq_title;
        if (zjq_name === "dashboard") { zjq_renderDashboard(); }
        if (zjq_name === "crud") { zjq_load(); }
        if (zjq_name === "database") { zjq_renderDbList(); }
    }
    document.getElementById("zjq_pcNav").addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest("[data-zjq-view]");
        if (!zjq_btn) { return; }
        zjq_switchView(zjq_btn.dataset.zjqView);
    });

    /* ---------- 仪表盘：统计卡 + Canvas 柱状图 + 表概览 ---------- */
    function zjq_drawChart(zjq_rows) {
        const zjq_canvas = document.getElementById("zjq_adminChart");
        const zjq_ctx = zjq_canvas.getContext("2d");
        zjq_canvas.width = zjq_canvas.clientWidth * 2;
        zjq_canvas.height = zjq_canvas.clientHeight * 2;
        zjq_ctx.scale(2, 2);
        const zjq_w = zjq_canvas.clientWidth;
        const zjq_h = zjq_canvas.clientHeight;
        zjq_ctx.clearRect(0, 0, zjq_w, zjq_h);
        const zjq_max = Math.max.apply(null, zjq_rows.map(function (zjq_row) { return zjq_row.zjq_value; }).concat([1]));
        const zjq_barW = zjq_w / Math.max(1, zjq_rows.length);
        zjq_rows.forEach(function (zjq_row, zjq_i) {
            const zjq_barH = (zjq_row.zjq_value / zjq_max) * (zjq_h - 52);
            const zjq_x = zjq_i * zjq_barW + 10;
            const zjq_y = zjq_h - 30 - zjq_barH;
            zjq_ctx.fillStyle = "#A5341F";
            zjq_ctx.fillRect(zjq_x, zjq_y, Math.max(8, zjq_barW - 24), zjq_barH);
            zjq_ctx.fillStyle = "#6B665C";
            zjq_ctx.font = "12px Microsoft YaHei";
            zjq_ctx.fillText(zjq_row.zjq_label, zjq_x, zjq_h - 10);
            zjq_ctx.fillText(String(zjq_row.zjq_value), zjq_x, zjq_y - 6);
        });
    }
    async function zjq_renderDashboard() {
        const zjq_res = await window.zjq_api.zjq_getStats();
        console.log("【统计接口数据】", zjq_res);
        if (zjq_res.code !== 0) { return; }
        const zjq_data = zjq_res.data;
        const zjq_userRes = await window.zjq_api.zjq_adminList("zjq_users", { zjq_page: 1, zjq_pageSize: 1 });
        const zjq_cards = [
            { zjq_label: "菜谱总数", zjq_value: zjq_data.zjq_recipeCount },
            { zjq_label: "分类总数", zjq_value: zjq_data.zjq_categoryCount },
            { zjq_label: "用户总数", zjq_value: zjq_userRes.code === 0 ? zjq_userRes.data.total : "—" },
            { zjq_label: "收藏总数", zjq_value: zjq_data.zjq_favoriteCount }
        ];
        document.getElementById("zjq_pcStatGrid").innerHTML = zjq_cards.map(function (zjq_card) {
            return '<div class="zjq_pcStat"><strong>' + zjq_card.zjq_value + '</strong><span>' + zjq_card.zjq_label + '</span></div>';
        }).join("");
        zjq_drawChart(zjq_data.zjq_distribution);
        document.getElementById("zjq_pcDbMini").innerHTML =
            '<p>后端数据库共 ' + zjq_dbTables.length + ' 张表，位于 backend/data/；运行时数据由浏览器共享数据层保存，' +
            '本后台与前端页面同源，增删改查后前端按 F5 即可看到。' +
            '当前菜谱 ' + zjq_data.zjq_recipeCount + ' 条、分类 ' + zjq_data.zjq_categoryCount + ' 条。</p>';
    }

    /* ---------- 数据库视图：表清单与表数据 ---------- */
    function zjq_runtimeRows(zjq_store) {
        try {
            const zjq_raw = localStorage.getItem(zjq_store);
            return zjq_raw ? JSON.parse(zjq_raw) : [];
        } catch (zjq_err) {
            return [];
        }
    }
    async function zjq_renderDbList() {
        const zjq_box = document.getElementById("zjq_pcDbList");
        const zjq_cards = [];
        for (const zjq_table of zjq_dbTables) {
            let zjq_fileRows = [];
            try {
                const zjq_res = await fetch("./data/" + zjq_table.zjq_file);
                const zjq_json = await zjq_res.json();
                zjq_fileRows = zjq_json.zjq_rows || [];
            } catch (zjq_err) {
                console.error("【数据库文件读取失败】", zjq_table.zjq_file, zjq_err);
            }
            const zjq_runtime = zjq_runtimeRows(zjq_table.zjq_store);
            const zjq_keys = Object.keys(zjq_fileRows[0] || {});
            zjq_cards.push(
                '<div class="zjq_pcDbCard' + (zjq_state.zjq_dbKey === zjq_table.zjq_key ? ' zjq_pcDbOn' : '') +
                '" data-zjq-db="' + zjq_table.zjq_key + '">' +
                '<h3>' + zjq_table.zjq_label + '</h3>' +
                '<p class="zjq_pcDbFile">backend/data/' + zjq_table.zjq_file + '</p>' +
                '<p>文件 <span class="zjq_pcCount">' + zjq_fileRows.length + '</span> 条 · 运行时 <span class="zjq_pcCount">' + zjq_runtime.length + '</span> 条</p>' +
                '<p class="zjq_pcFields">字段：' + window.zjq_common.zjq_escape(zjq_keys.join(", ")) + '</p>' +
                '</div>'
            );
        }
        zjq_box.innerHTML = zjq_cards.join("");
    }
    async function zjq_showDbTable(zjq_key) {
        const zjq_table = zjq_dbTables.find(function (zjq_item) { return zjq_item.zjq_key === zjq_key; });
        if (!zjq_table) { return; }
        zjq_state.zjq_dbKey = zjq_key;
        const zjq_rows = zjq_runtimeRows(zjq_table.zjq_store);
        const zjq_cols = Object.keys(zjq_rows[0] || {});
        document.getElementById("zjq_pcDbTitle").textContent = zjq_table.zjq_label + "（运行时 " + zjq_rows.length + " 条）";
        const zjq_head = "<tr>" + zjq_cols.map(function (zjq_col) { return "<th>" + zjq_col + "</th>"; }).join("") + "</tr>";
        const zjq_body = zjq_rows.slice(0, 20).map(function (zjq_row) {
            return "<tr>" + zjq_cols.map(function (zjq_col) {
                let zjq_value = zjq_row[zjq_col];
                if (zjq_value !== null && typeof zjq_value === "object") { zjq_value = JSON.stringify(zjq_value); }
                const zjq_text = String(zjq_value === undefined || zjq_value === null ? "" : zjq_value);
                return '<td class="zjq_pcMono">' + window.zjq_common.zjq_escape(zjq_text.slice(0, 60)) + '</td>';
            }).join("") + "</tr>";
        }).join("");
        document.getElementById("zjq_pcDbBody").innerHTML =
            '<div class="zjq_statusLine">数据来源：浏览器共享数据层 ' + zjq_table.zjq_store +
            '；原始表结构见 backend/data/' + zjq_table.zjq_file + '。新增/编辑/删除后的记录会出现在第一行。</div>' +
            '<div class="zjq_tableWrap"><table class="zjq_table"><thead>' + zjq_head + '</thead><tbody>' + zjq_body + '</tbody></table></div>' +
            (zjq_rows.length > 20 ? '<p>仅显示前 20 条记录。</p>' : '');
        zjq_renderDbList();
    }
    document.getElementById("zjq_pcDbList").addEventListener("click", function (zjq_event) {
        const zjq_card = zjq_event.target.closest("[data-zjq-db]");
        if (!zjq_card) { return; }
        zjq_showDbTable(zjq_card.dataset.zjqDb);
    });

    /* ---------- 数据增删改查 ---------- */
    const zjq_tabs = document.getElementById("zjq_adminTabs");
    zjq_tabs.innerHTML = Object.keys(zjq_fields).map(function (zjq_key) {
        return '<button class="zjq_tab' + (zjq_key === zjq_state.zjq_entity ? ' zjq_active' : '') +
               '" type="button" data-zjq-entity="' + zjq_key + '">' + zjq_entityLabels[zjq_key] + '</button>';
    }).join("");

    async function zjq_load() {
        const zjq_res = await window.zjq_api.zjq_adminList(zjq_state.zjq_entity, {
            zjq_keyword: zjq_state.zjq_keyword,
            zjq_page: zjq_state.zjq_page,
            zjq_pageSize: zjq_state.zjq_pageSize
        });
        console.log("【后台列表接口】", zjq_res);
        if (zjq_res.code !== 0) {
            document.getElementById("zjq_adminStatus").textContent = zjq_res.message;
            document.getElementById("zjq_adminStatus").className = "zjq_statusLine zjq_err";
            return;
        }
        const zjq_cols = zjq_fields[zjq_state.zjq_entity].filter(function (zjq_col) {
            return zjq_col.zjq_key !== "zjq_password";
        });
        document.getElementById("zjq_adminHead").innerHTML =
            "<tr><th>zjq_id</th>" + zjq_cols.map(function (zjq_col) { return "<th>" + zjq_col.zjq_label + "</th>"; }).join("") + "<th>操作</th></tr>";
        document.getElementById("zjq_adminBody").innerHTML = zjq_res.data.list.map(function (zjq_row) {
            return '<tr><td class="zjq_pcMono">' + zjq_row.zjq_id + '</td>' + zjq_cols.map(function (zjq_col) {
                return "<td>" + window.zjq_common.zjq_escape(zjq_row[zjq_col.zjq_key]) + "</td>";
            }).join("") +
            '<td><button class="zjq_btn zjq_ghost" type="button" data-zjq-action="edit" data-zjq-id="' + zjq_row.zjq_id +
            '">编辑</button> <button class="zjq_btn zjq_gray" type="button" data-zjq-action="delete" data-zjq-id="' + zjq_row.zjq_id +
            '">删除</button></td></tr>';
        }).join("");
        const zjq_pages = Math.max(1, Math.ceil(zjq_res.data.total / zjq_res.data.pageSize));
        const zjq_status = document.getElementById("zjq_adminStatus");
        zjq_status.textContent = "GET /api/admin/" + zjq_state.zjq_entity + "：共 " + zjq_res.data.total +
                                 " 条，第 " + zjq_res.data.page + " / " + zjq_pages + " 页。";
        zjq_status.className = "zjq_statusLine";
        document.getElementById("zjq_adminPrev").disabled = zjq_res.data.page <= 1;
        document.getElementById("zjq_adminNext").disabled = zjq_res.data.page >= zjq_pages;
    }
    function zjq_openModal(zjq_row) {
        zjq_state.zjq_editing = zjq_row || null;
        document.getElementById("zjq_modalTitle").textContent = zjq_row ? "编辑记录 #" + zjq_row.zjq_id : "新增记录";
        document.getElementById("zjq_modalFields").innerHTML = zjq_fields[zjq_state.zjq_entity].map(function (zjq_col) {
            const zjq_value = zjq_row && zjq_col.zjq_key !== "zjq_password" ? window.zjq_common.zjq_escape(zjq_row[zjq_col.zjq_key] || "") : "";
            const zjq_type = zjq_col.zjq_key === "zjq_password" ? "password" : "text";
            return '<div class="zjq_field"><label class="zjq_label">' + zjq_col.zjq_label + '</label>' +
                   '<input class="zjq_input" type="' + zjq_type + '" data-zjq-key="' + zjq_col.zjq_key + '" value="' + zjq_value + '"></div>';
        }).join("");
        document.getElementById("zjq_adminModal").classList.remove("zjq_hidden");
    }
    function zjq_closeModal() {
        document.getElementById("zjq_adminModal").classList.add("zjq_hidden");
        zjq_state.zjq_editing = null;
    }
    zjq_tabs.addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest("[data-zjq-entity]");
        if (!zjq_btn) { return; }
        document.querySelectorAll("#zjq_adminTabs .zjq_tab").forEach(function (zjq_node) { zjq_node.classList.remove("zjq_active"); });
        zjq_btn.classList.add("zjq_active");
        zjq_state.zjq_entity = zjq_btn.dataset.zjqEntity;
        zjq_state.zjq_page = 1;
        zjq_load();
    });
    let zjq_timer = null;
    document.getElementById("zjq_adminSearch").addEventListener("input", function (zjq_event) {
        window.clearTimeout(zjq_timer);
        zjq_timer = window.setTimeout(function () {
            zjq_state.zjq_keyword = zjq_event.target.value;
            zjq_state.zjq_page = 1;
            zjq_load();
        }, 250);
    });
    document.getElementById("zjq_adminAdd").addEventListener("click", function () { zjq_openModal(null); });
    document.getElementById("zjq_adminPrev").addEventListener("click", function () {
        if (zjq_state.zjq_page > 1) { zjq_state.zjq_page -= 1; zjq_load(); }
    });
    document.getElementById("zjq_adminNext").addEventListener("click", function () {
        zjq_state.zjq_page += 1;
        zjq_load();
    });
    document.getElementById("zjq_adminBody").addEventListener("click", async function (zjq_event) {
        const zjq_btn = zjq_event.target.closest("[data-zjq-action]");
        if (!zjq_btn) { return; }
        const zjq_id = Number(zjq_btn.dataset.zjqId);
        if (zjq_btn.dataset.zjqAction === "delete") {
            const zjq_res = await window.zjq_api.zjq_adminDelete(zjq_state.zjq_entity, zjq_id);
            window.zjq_common.zjq_toast(zjq_res.message);
            zjq_load();
            return;
        }
        const zjq_listRes = await window.zjq_api.zjq_adminList(zjq_state.zjq_entity, { zjq_keyword: "", zjq_page: 1, zjq_pageSize: 999 });
        const zjq_row = zjq_listRes.data.list.find(function (zjq_item) { return Number(zjq_item.zjq_id) === zjq_id; });
        zjq_openModal(zjq_row);
    });
    document.getElementById("zjq_modalCancel").addEventListener("click", zjq_closeModal);
    document.getElementById("zjq_modalSave").addEventListener("click", async function () {
        const zjq_payload = zjq_state.zjq_editing ? { zjq_id: zjq_state.zjq_editing.zjq_id } : {};
        document.querySelectorAll("#zjq_modalFields [data-zjq-key]").forEach(function (zjq_input) {
            const zjq_value = zjq_input.value.trim();
            if (zjq_value || zjq_input.dataset.zjqKey !== "zjq_password") {
                zjq_payload[zjq_input.dataset.zjqKey] = zjq_value;
            }
        });
        const zjq_res = await window.zjq_api.zjq_adminSave(zjq_state.zjq_entity, zjq_payload);
        window.zjq_common.zjq_toast(zjq_res.message);
        if (zjq_res.code === 0) {
            zjq_closeModal();
            zjq_load();
        }
    });

    /* 初始渲染 */
    zjq_renderDashboard();
    zjq_renderDbList();
    zjq_load();
});
