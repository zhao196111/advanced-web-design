/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_api_test.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_list = document.getElementById("zjq_testList");
    const zjq_summary = document.getElementById("zjq_testSummary");
    async function zjq_runAll() {
        zjq_list.innerHTML = "";
        zjq_summary.textContent = "正在运行…";
        let zjq_success = 0;
        const zjq_login = await window.zjq_api.zjq_login("admin", "123456");
        const zjq_tempCategory = { zjq_name: "接口测试分类", zjq_icon: "🧪", zjq_desc: "由接口测试页临时创建", zjq_sort: 99 };
        const zjq_tests = [
            { zjq_name: "POST /api/auth/login", zjq_run: async function () { return zjq_login; } },
            { zjq_name: "GET /api/recipes", zjq_run: async function () { return window.zjq_api.zjq_getRecipes({ zjq_page: 1, zjq_pageSize: 6 }); } },
            { zjq_name: "GET /api/recipes/:id", zjq_run: async function () { return window.zjq_api.zjq_getRecipe(1); } },
            { zjq_name: "GET /api/recipes/search", zjq_run: async function () { return window.zjq_api.zjq_searchRecipes("鸡翅"); } },
            { zjq_name: "GET /api/categories", zjq_run: async function () { return window.zjq_api.zjq_getCategories(); } },
            { zjq_name: "GET /api/ingredients", zjq_run: async function () { return window.zjq_api.zjq_getIngredients(); } },
            { zjq_name: "GET /api/faq", zjq_run: async function () { return window.zjq_api.zjq_getFaq(); } },
            { zjq_name: "POST /api/auth/register", zjq_run: async function () { return window.zjq_api.zjq_register({ zjq_username: "zjq_test_" + Date.now(), zjq_nickname: "接口测试用户", zjq_email: "test@xiachufang.local", zjq_password: "test123456" }); } },
            { zjq_name: "GET /api/favorites", zjq_run: async function () { return window.zjq_api.zjq_getFavorites(); } },
            { zjq_name: "POST /api/favorites/toggle", zjq_run: async function () { return window.zjq_api.zjq_toggleFavorite(2); } },
            { zjq_name: "GET /api/admin/:entity", zjq_run: async function () { return window.zjq_api.zjq_adminList("zjq_recipes", { zjq_page: 1, zjq_pageSize: 5 }); } },
            { zjq_name: "POST /api/admin/:entity", zjq_run: async function () { return window.zjq_api.zjq_adminSave("zjq_categories", Object.assign({ zjq_id: Date.now() }, zjq_tempCategory)); } },
            { zjq_name: "DELETE /api/admin/:entity/:id", zjq_run: async function () { const zjq_res = await window.zjq_api.zjq_adminList("zjq_categories", { zjq_keyword: "接口测试分类", zjq_page: 1, zjq_pageSize: 20 }); const zjq_row = zjq_res.data.list[0]; return zjq_row ? window.zjq_api.zjq_adminDelete("zjq_categories", zjq_row.zjq_id) : { code: 404, message: "临时分类未找到", data: null }; } },
            { zjq_name: "GET /api/stats", zjq_run: async function () { return window.zjq_api.zjq_getStats(); } },
            { zjq_name: "POST /api/llm/chat", zjq_run: async function () { return window.zjq_api.zjq_askLLM("可乐鸡翅怎么做"); } },
            { zjq_name: "GET /api/admin/:entity（未登录 401 拦截）", zjq_run: async function () { window.zjq_api.zjq_logout(); const zjq_res = await window.zjq_api.zjq_adminList("zjq_recipes", { zjq_page: 1, zjq_pageSize: 5 }); await window.zjq_api.zjq_login("admin", "123456"); return zjq_res; } }
        ];
        for (const zjq_test of zjq_tests) {
            const zjq_res = await zjq_test.zjq_run();
            const zjq_ok = zjq_res.code === 0 || (zjq_test.zjq_name.indexOf("401") !== -1 && zjq_res.code === 401);
            if (zjq_ok) { zjq_success += 1; }
            const zjq_card = document.createElement("div");
            zjq_card.className = "zjq_ioCard";
            zjq_card.style.marginTop = "10px";
            zjq_card.innerHTML = "<h4>" + (zjq_ok ? "✅ " : "❌ ") + zjq_test.zjq_name + " · code=" + zjq_res.code + "</h4><pre class='zjq_ioBody'>" + window.zjq_common.zjq_escape(JSON.stringify(zjq_res, null, 2)) + "</pre>";
            zjq_list.appendChild(zjq_card);
            console.log("【接口测试】", zjq_test.zjq_name, zjq_res);
        }
        zjq_summary.textContent = "完成：" + zjq_success + " / " + zjq_tests.length + " 项符合预期（含 1 项预期的 401 鉴权拦截）。";
        zjq_summary.className = "zjq_statusLine " + (zjq_success === zjq_tests.length ? "zjq_ok" : "zjq_err");
    }
    document.getElementById("zjq_runTests").addEventListener("click", zjq_runAll);
    zjq_runAll();
});
