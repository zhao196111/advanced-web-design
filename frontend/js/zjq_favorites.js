/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_favorites.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_res = await window.zjq_api.zjq_getFavorites();
    console.log("【收藏数据】", zjq_res);
    document.getElementById("zjq_favoriteStatus").textContent = "GET /api/favorites 返回 " + zjq_res.data.length + " 条收藏，来自 localStorage。";
    document.getElementById("zjq_favoriteGrid").innerHTML = zjq_res.data.map(window.zjq_common.zjq_recipeCard).join("") || '<div class="zjq_statusLine">暂无收藏，请到详情页点击收藏。</div>';
});
