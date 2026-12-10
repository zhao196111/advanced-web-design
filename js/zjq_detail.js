/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_detail.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_params = new URLSearchParams(location.search);
    const zjq_id = Number(zjq_params.get("id") || 1);
    const zjq_res = await window.zjq_api.zjq_getRecipe(zjq_id);
    const zjq_box = document.getElementById("zjq_detailBox");
    if (zjq_res.code !== 0) {
        zjq_box.innerHTML = '<div class="zjq_statusLine zjq_err">菜谱不存在，请从列表页进入。</div>';
        return;
    }
    const zjq_item = zjq_res.data;
    const zjq_esc = window.zjq_common.zjq_escape;
    zjq_box.innerHTML = '<img class="zjq_detailCover zjq_coverImg" src="' + zjq_esc(zjq_item.zjq_cover) + '" alt="' + zjq_esc(zjq_item.zjq_title) + '">' +
        '<h1 class="zjq_detailTitle">' + zjq_esc(zjq_item.zjq_title) + '</h1>' +
        '<div class="zjq_detailMeta"><span class="zjq_badge">' + zjq_esc(zjq_item.zjq_category) + '</span><span>' + zjq_esc(zjq_item.zjq_author) + '</span><span>' + zjq_item.zjq_done + ' 做过</span><span>约 ' + zjq_item.zjq_time + ' 分钟</span><span>' + zjq_esc(zjq_item.zjq_difficulty) + '</span></div>' +
        '<p class="zjq_statusLine">' + zjq_esc(zjq_item.zjq_intro) + '</p>' +
        '<div class="zjq_btnRow"><button class="zjq_btn" type="button" id="zjq_favBtn">收藏 / 取消收藏</button><a class="zjq_btn zjq_ghost" href="list.html">返回列表</a></div>' +
        '<section class="zjq_section"><div class="zjq_sectionHead"><h2 class="zjq_sectionTitle">用料</h2></div><div class="zjq_chipRow">' + zjq_item.zjq_ingredients.map(function (zjq_text) { return '<span class="zjq_chip">' + zjq_esc(zjq_text) + '</span>'; }).join("") + '</div></section>' +
        '<section class="zjq_section"><div class="zjq_sectionHead"><h2 class="zjq_sectionTitle">做法</h2></div><ol class="zjq_stepList">' + zjq_item.zjq_steps.map(function (zjq_text) { return '<li>' + zjq_esc(zjq_text) + '</li>'; }).join("") + '</ol></section>';
    document.getElementById("zjq_favBtn").addEventListener("click", async function () {
        const zjq_fav = await window.zjq_api.zjq_toggleFavorite(zjq_id);
        window.zjq_common.zjq_toast(zjq_fav.message);
    });
    const zjq_commentKey = "zjq_l3_comments_" + zjq_id;
    function zjq_renderComments() {
        const zjq_rows = JSON.parse(localStorage.getItem(zjq_commentKey) || "[]");
        document.getElementById("zjq_commentList").innerHTML = zjq_rows.map(function (zjq_row) {
            return '<div class="zjq_statusLine"><strong>' + zjq_esc(zjq_row.zjq_name) + '：</strong>' + zjq_esc(zjq_row.zjq_text) + '</div>';
        }).join("") || '<div class="zjq_statusLine">还没有留言，来写第一条吧。</div>';
    }
    document.getElementById("zjq_commentBtn").addEventListener("click", function () {
        const zjq_input = document.getElementById("zjq_commentInput");
        const zjq_text = zjq_input.value.trim();
        if (!zjq_text) {
            window.zjq_common.zjq_toast("请先输入留言内容");
            return;
        }
        const zjq_rows = JSON.parse(localStorage.getItem(zjq_commentKey) || "[]");
        zjq_rows.unshift({ zjq_name: "赵俊清", zjq_text: zjq_text, zjq_time: new Date().toLocaleString() });
        localStorage.setItem(zjq_commentKey, JSON.stringify(zjq_rows.slice(0, 8)));
        zjq_input.value = "";
        zjq_renderComments();
        window.zjq_common.zjq_toast("留言已保存到 localStorage");
    });
    zjq_renderComments();
});
