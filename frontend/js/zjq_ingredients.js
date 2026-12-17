/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_ingredients.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_res = await window.zjq_api.zjq_getIngredients();
    console.log("【时令食材数据】", zjq_res);
    document.getElementById("zjq_ingredientStatus").textContent = "GET /api/ingredients 返回 " + zjq_res.data.length + " 条本地 JSON 数据。";
    document.getElementById("zjq_ingredientGrid").innerHTML = zjq_res.data.map(function (zjq_food) {
        return '<a class="zjq_foodItem" href="search.html"><img class="zjq_coverImg" src="' + zjq_food.zjq_img + '" alt="' + window.zjq_common.zjq_escape(zjq_food.zjq_name) + '"><span>' + window.zjq_common.zjq_escape(zjq_food.zjq_name) + '</span><small class="zjq_more">' + zjq_food.zjq_season + '</small></a>';
    }).join("");
});
