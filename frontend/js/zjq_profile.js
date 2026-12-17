/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_profile.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_user = window.zjq_common.zjq_guardLogin("profile.html");
    if (!zjq_user) {
        return;
    }
    document.getElementById("zjq_profileAvatar").textContent = zjq_user.zjq_avatar || "赵";
    document.getElementById("zjq_profileName").textContent = zjq_user.zjq_nickname || zjq_user.zjq_username;
    document.getElementById("zjq_profileEmail").textContent = zjq_user.zjq_email || "—";
    const zjq_favRes = await window.zjq_api.zjq_getFavorites();
    document.getElementById("zjq_favCount").textContent = zjq_favRes.data.length;
    document.getElementById("zjq_profileFavorites").innerHTML = zjq_favRes.data.slice(0, 4).map(window.zjq_common.zjq_recipeCard).join("") || '<div class="zjq_statusLine">暂无收藏</div>';
    document.getElementById("zjq_logoutBtn").addEventListener("click", function () {
        window.zjq_api.zjq_logout();
        location.href = "login.html";
    });
});
