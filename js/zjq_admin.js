/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_admin.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_user = window.zjq_common.zjq_guardAdmin();
    if (!zjq_user) {
        return;
    }
    document.getElementById("zjq_adminUser").textContent = "管理员：" + zjq_user.zjq_username;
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
    const zjq_state = { zjq_entity: "zjq_recipes", zjq_keyword: "", zjq_page: 1, zjq_pageSize: 5, zjq_editing: null };
    const zjq_tabs = document.getElementById("zjq_adminTabs");
    zjq_tabs.innerHTML = Object.keys(zjq_fields).map(function (zjq_key) {
        const zjq_label = { zjq_recipes: "菜谱", zjq_categories: "分类", zjq_users: "用户" }[zjq_key];
        return '<button class="zjq_tab' + (zjq_key === zjq_state.zjq_entity ? ' zjq_active' : '') + '" type="button" data-zjq-entity="' + zjq_key + '">' + zjq_label + '</button>';
    }).join("");
    async function zjq_drawChart() {
        const zjq_res = await window.zjq_api.zjq_getStats();
        console.log("【统计接口数据】", zjq_res);
        const zjq_canvas = document.getElementById("zjq_adminChart");
        const zjq_ctx = zjq_canvas.getContext("2d");
        zjq_canvas.width = zjq_canvas.clientWidth * 2;
        zjq_canvas.height = zjq_canvas.clientHeight * 2;
        zjq_ctx.scale(2, 2);
        const zjq_w = zjq_canvas.clientWidth;
        const zjq_h = zjq_canvas.clientHeight;
        zjq_ctx.clearRect(0, 0, zjq_w, zjq_h);
        const zjq_rows = zjq_res.data.zjq_distribution;
        const zjq_max = Math.max.apply(null, zjq_rows.map(function (zjq_row) { return zjq_row.zjq_value; }).concat([1]));
        const zjq_barW = zjq_w / zjq_rows.length;
        zjq_rows.forEach(function (zjq_row, zjq_i) {
            const zjq_barH = (zjq_row.zjq_value / zjq_max) * (zjq_h - 42);
            const zjq_x = zjq_i * zjq_barW + 8;
            const zjq_y = zjq_h - 24 - zjq_barH;
            zjq_ctx.fillStyle = "#e84c1b";
            zjq_ctx.fillRect(zjq_x, zjq_y, zjq_barW - 16, zjq_barH);
            zjq_ctx.fillStyle = "#666";
            zjq_ctx.font = "11px Microsoft YaHei";
            zjq_ctx.fillText(zjq_row.zjq_label, zjq_x, zjq_h - 8);
            zjq_ctx.fillText(String(zjq_row.zjq_value), zjq_x, zjq_y - 4);
        });
    }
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
        const zjq_cols = zjq_fields[zjq_state.zjq_entity].slice(0, 4);
        document.getElementById("zjq_adminHead").innerHTML = "<tr>" + zjq_cols.map(function (zjq_col) { return "<th>" + zjq_col.zjq_label + "</th>"; }).join("") + "<th>操作</th></tr>";
        document.getElementById("zjq_adminBody").innerHTML = zjq_res.data.list.map(function (zjq_row) {
            return "<tr>" + zjq_cols.map(function (zjq_col) {
                return "<td>" + window.zjq_common.zjq_escape(zjq_row[zjq_col.zjq_key]) + "</td>";
            }).join("") + '<td><button class="zjq_btn zjq_ghost" type="button" data-zjq-action="edit" data-zjq-id="' + zjq_row.zjq_id + '">编辑</button> <button class="zjq_btn zjq_gray" type="button" data-zjq-action="delete" data-zjq-id="' + zjq_row.zjq_id + '">删除</button></td></tr>';
        }).join("");
        const zjq_pages = Math.max(1, Math.ceil(zjq_res.data.total / zjq_res.data.pageSize));
        const zjq_status = document.getElementById("zjq_adminStatus");
        zjq_status.textContent = "GET /api/admin/" + zjq_state.zjq_entity + "：共 " + zjq_res.data.total + " 条，第 " + zjq_res.data.page + " / " + zjq_pages + " 页。";
        zjq_status.className = "zjq_statusLine";
        document.getElementById("zjq_adminPrev").disabled = zjq_res.data.page <= 1;
        document.getElementById("zjq_adminNext").disabled = zjq_res.data.page >= zjq_pages;
        zjq_drawChart();
    }
    function zjq_openModal(zjq_row) {
        zjq_state.zjq_editing = zjq_row || null;
        document.getElementById("zjq_modalTitle").textContent = zjq_row ? "编辑记录 #" + zjq_row.zjq_id : "新增记录";
        document.getElementById("zjq_modalFields").innerHTML = zjq_fields[zjq_state.zjq_entity].map(function (zjq_col) {
            const zjq_value = zjq_row && zjq_col.zjq_key !== "zjq_password" ? window.zjq_common.zjq_escape(zjq_row[zjq_col.zjq_key] || "") : "";
            const zjq_type = zjq_col.zjq_key === "zjq_password" ? "password" : "text";
            return '<div class="zjq_field"><label class="zjq_label">' + zjq_col.zjq_label + '</label><input class="zjq_input" type="' + zjq_type + '" data-zjq-key="' + zjq_col.zjq_key + '" value="' + zjq_value + '"></div>';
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
    zjq_load();
});
