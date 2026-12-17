/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_list.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_state = { zjq_categoryId: 0, zjq_keyword: "", zjq_page: 1, zjq_pageSize: 6 };
    const zjq_categoriesRes = await window.zjq_api.zjq_getCategories();
    const zjq_tabs = document.getElementById("zjq_listTabs");
    zjq_tabs.innerHTML = '<button class="zjq_tab zjq_active" type="button" data-zjq-cat="0">全部</button>' + zjq_categoriesRes.data.map(function (zjq_cat) {
        return '<button class="zjq_tab" type="button" data-zjq-cat="' + zjq_cat.zjq_id + '">' + window.zjq_common.zjq_escape(zjq_cat.zjq_name) + '</button>';
    }).join("");
    async function zjq_load() {
        const zjq_res = await window.zjq_api.zjq_getRecipes(zjq_state);
        document.getElementById("zjq_listRecipes").innerHTML = zjq_res.data.list.map(window.zjq_common.zjq_recipeCard).join("") || '<div class="zjq_statusLine">没有匹配结果</div>';
        const zjq_pages = Math.max(1, Math.ceil(zjq_res.data.total / zjq_res.data.pageSize));
        document.getElementById("zjq_listStatus").textContent = "共 " + zjq_res.data.total + " 条，当前第 " + zjq_res.data.page + " / " + zjq_pages + " 页；数据来自 GET /api/recipes。";
        document.getElementById("zjq_prevPage").disabled = zjq_res.data.page <= 1;
        document.getElementById("zjq_nextPage").disabled = zjq_res.data.page >= zjq_pages;
    }
    zjq_tabs.addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest(".zjq_tab");
        if (!zjq_btn) {
            return;
        }
        document.querySelectorAll("#zjq_listTabs .zjq_tab").forEach(function (zjq_node) { zjq_node.classList.remove("zjq_active"); });
        zjq_btn.classList.add("zjq_active");
        zjq_state.zjq_categoryId = Number(zjq_btn.dataset.zjqCat);
        zjq_state.zjq_page = 1;
        zjq_load();
    });
    let zjq_timer = null;
    document.getElementById("zjq_listSearch").addEventListener("input", function (zjq_event) {
        window.clearTimeout(zjq_timer);
        zjq_timer = window.setTimeout(function () {
            zjq_state.zjq_keyword = zjq_event.target.value;
            zjq_state.zjq_page = 1;
            zjq_load();
        }, 220);
    });
    document.getElementById("zjq_prevPage").addEventListener("click", function () {
        if (zjq_state.zjq_page > 1) { zjq_state.zjq_page -= 1; zjq_load(); }
    });
    document.getElementById("zjq_nextPage").addEventListener("click", function () {
        zjq_state.zjq_page += 1;
        zjq_load();
    });
    const zjq_catParam = Number(new URLSearchParams(location.search).get("zjq_cat"));
    if (zjq_catParam) {
        const zjq_catBtn = zjq_tabs.querySelector('[data-zjq-cat="' + zjq_catParam + '"]');
        if (zjq_catBtn) {
            document.querySelectorAll("#zjq_listTabs .zjq_tab").forEach(function (zjq_node) { zjq_node.classList.remove("zjq_active"); });
            zjq_catBtn.classList.add("zjq_active");
            zjq_state.zjq_categoryId = zjq_catParam;
        }
    }
    zjq_load();
});
