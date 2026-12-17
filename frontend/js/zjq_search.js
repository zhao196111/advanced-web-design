/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_search.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", function () {
    const zjq_input = document.getElementById("zjq_searchInput");
    const zjq_box = document.getElementById("zjq_searchResults");
    const zjq_status = document.getElementById("zjq_searchStatus");
    const zjq_recentBox = document.getElementById("zjq_recentWords");
    function zjq_recent() {
        const zjq_rows = JSON.parse(localStorage.getItem("zjq_l3_recent") || "[]");
        zjq_recentBox.innerHTML = zjq_rows.map(function (zjq_word) {
            return '<button class="zjq_chip" type="button" data-zjq-word="' + window.zjq_common.zjq_escape(zjq_word) + '">' + window.zjq_common.zjq_escape(zjq_word) + '</button>';
        }).join("");
    }
    async function zjq_run(zjq_keyword) {
        const zjq_word = String(zjq_keyword || "").trim();
        if (!zjq_word) {
            zjq_box.innerHTML = "";
            zjq_status.textContent = "输入关键词后自动调用搜索接口。";
            return;
        }
        const zjq_res = await window.zjq_api.zjq_searchRecipes(zjq_word);
        console.log("【搜索页接收的数据】", zjq_res);
        zjq_box.innerHTML = zjq_res.data.list.map(window.zjq_common.zjq_recipeCard).join("") || '<div class="zjq_statusLine">没有找到相关菜谱</div>';
        zjq_status.textContent = "GET /api/recipes/search 返回 " + zjq_res.data.total + " 条结果。";
        const zjq_rows = JSON.parse(localStorage.getItem("zjq_l3_recent") || "[]").filter(function (zjq_item) { return zjq_item !== zjq_word; });
        zjq_rows.unshift(zjq_word);
        localStorage.setItem("zjq_l3_recent", JSON.stringify(zjq_rows.slice(0, 6)));
        zjq_recent();
    }
    let zjq_timer = null;
    zjq_input.addEventListener("input", function (zjq_event) {
        window.clearTimeout(zjq_timer);
        zjq_timer = window.setTimeout(function () { zjq_run(zjq_event.target.value); }, 250);
    });
    zjq_recentBox.addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest("[data-zjq-word]");
        if (zjq_btn) {
            zjq_input.value = zjq_btn.dataset.zjqWord;
            zjq_run(zjq_input.value);
        }
    });
    zjq_recent();
    const zjq_query = new URLSearchParams(location.search).get("q");
    if (zjq_query) {
        zjq_input.value = zjq_query;
        zjq_run(zjq_query);
    }
});
