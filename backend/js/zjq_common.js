/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_common.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
window.zjq_common = (function () {
    function zjq_escape(zjq_value) {
        return String(zjq_value === undefined || zjq_value === null ? "" : zjq_value)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function zjq_demoSetup() {
        const zjq_params = new URLSearchParams(location.search);
        if (zjq_params.get("zjq_demo") !== "1") {
            return;
        }
        const zjq_host = location.hostname;
        if (zjq_host && zjq_host !== "127.0.0.1" && zjq_host !== "localhost") {
            return;
        }
        localStorage.setItem("zjq_l3_token", "zjq_demo_admin_token");
        localStorage.setItem("zjq_l3_user", JSON.stringify({
            zjq_id: 1,
            zjq_username: "admin",
            zjq_nickname: "后台管理员",
            zjq_email: "admin@xiachufang.local",
            zjq_role: "admin",
            zjq_avatar: "A"
        }));
        localStorage.setItem("zjq_l3_favorites", JSON.stringify([1, 3, 5]));
    }
    function zjq_headerTemplate() {
        return '<header class="zjq_header"><div class="zjq_headerInner">' +
            '<a class="zjq_logo" href="index.html" aria-label="下厨房首页"><span>下</span><span>厨</span><span>房</span></a>' +
            '<a class="zjq_searchLink" href="search.html"><img class="zjq_icon" src="images/zjq_icon_search.svg" alt=""><span>搜索菜谱、食材</span></a>' +
            '<a class="zjq_avatarLink" href="profile.html" aria-label="个人中心">赵</a>' +
            '</div></header>';
    }
    function zjq_footerTemplate() {
        return '<footer class="zjq_footer">下厨房移动端模仿站 · 赵俊清 24006270205 · 原生 HTML / CSS / JavaScript</footer>' +
            '<nav class="zjq_bottomNav" aria-label="底部导航">' +
            '<a class="zjq_navItem" href="index.html"><img class="zjq_icon" src="images/zjq_icon_home.svg" alt=""><span>首页</span></a>' +
            '<a class="zjq_navItem" href="list.html"><img class="zjq_icon" src="images/zjq_icon_search.svg" alt=""><span>分类</span></a>' +
            '<a class="zjq_navItem" href="ai.html"><img class="zjq_icon" src="images/zjq_icon_ai.svg" alt=""><span>AI 助手</span></a>' +
            '<a class="zjq_navItem" href="favorites.html"><img class="zjq_icon" src="images/zjq_icon_heart.svg" alt=""><span>收藏</span></a>' +
            '<a class="zjq_navItem" href="profile.html"><img class="zjq_icon" src="images/zjq_icon_user.svg" alt=""><span>我的</span></a>' +
            '</nav>';
    }
    function zjq_mount() {
        const zjq_headerSlot = document.getElementById("zjq_headerSlot");
        const zjq_footerSlot = document.getElementById("zjq_footerSlot");
        if (zjq_headerSlot) {
            zjq_headerSlot.outerHTML = zjq_headerTemplate();
        }
        if (zjq_footerSlot) {
            zjq_footerSlot.outerHTML = zjq_footerTemplate();
        }
        const zjq_path = location.pathname.split("/").pop() || "index.html";
        document.querySelectorAll(".zjq_navItem").forEach(function (zjq_link) {
            if (zjq_link.getAttribute("href") === zjq_path) {
                zjq_link.classList.add("zjq_active");
            }
        });
        const zjq_backTop = document.getElementById("zjq_backTop");
        if (zjq_backTop) {
            window.addEventListener("scroll", function () {
                zjq_backTop.classList.toggle("zjq_show", window.scrollY > 300);
            });
            zjq_backTop.addEventListener("click", function () {
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }
        document.addEventListener("error", function (zjq_event) {
            const zjq_target = zjq_event.target;
            if (zjq_target && zjq_target.classList && zjq_target.classList.contains("zjq_coverImg")) {
                zjq_target.removeAttribute("src");
                zjq_target.style.background = "linear-gradient(135deg,#ffe1c8,#fff4e5)";
            }
        }, true);
    }
    function zjq_toast(zjq_message) {
        const zjq_box = document.getElementById("zjq_toast");
        if (!zjq_box) {
            return;
        }
        zjq_box.textContent = zjq_message;
        zjq_box.classList.add("zjq_show");
        window.clearTimeout(zjq_box.zjq_timer);
        zjq_box.zjq_timer = window.setTimeout(function () {
            zjq_box.classList.remove("zjq_show");
        }, 2200);
    }
    function zjq_recipeCard(zjq_item) {
        const zjq_id = Number(zjq_item.zjq_id);
        return '<article class="zjq_recipeCard">' +
            '<a class="zjq_coverWrap" href="detail.html?id=' + zjq_id + '">' +
            '<img class="zjq_coverImg" src="' + zjq_escape(zjq_item.zjq_cover) + '" alt="' + zjq_escape(zjq_item.zjq_title) + '"></a>' +
            '<div class="zjq_cardBody"><h3 class="zjq_recipeName">' + zjq_escape(zjq_item.zjq_title) + '</h3>' +
            '<div class="zjq_recipeMeta"><span>' + zjq_escape(zjq_item.zjq_author) + '</span><span>' + Number(zjq_item.zjq_done) + ' 做过</span></div>' +
            '</div></article>';
    }
    function zjq_guardLogin(zjq_redirect) {
        const zjq_token = localStorage.getItem("zjq_l3_token");
        const zjq_user = window.zjq_api.zjq_currentUser();
        if (!zjq_token || !zjq_user) {
            const zjq_target = zjq_redirect || location.pathname.split("/").pop();
            /* 后台页位于 backend/，登录页在 frontend/，需跨目录回跳 */
            const zjq_isBackend = location.pathname.indexOf("/backend/") === 0;
            const zjq_loginPage = zjq_isBackend ? "../frontend/login.html" : "login.html";
            const zjq_back = (zjq_isBackend ? "../backend/" : "") + zjq_target;
            location.href = zjq_loginPage + "?zjq_redirect=" + encodeURIComponent(zjq_back);
            return null;
        }
        return zjq_user;
    }
    function zjq_guardAdmin() {
        const zjq_user = zjq_guardLogin("admin.html");
        if (!zjq_user) {
            return null;
        }
        if (zjq_user.zjq_role !== "admin") {
            zjq_toast("需要管理员权限");
            location.href = "profile.html";
            return null;
        }
        return zjq_user;
    }
    window.addEventListener("error", function (zjq_event) {
        const zjq_message = zjq_event.message || "资源加载错误";
        console.error("【页面 JS 错误】", zjq_message);
        document.documentElement.setAttribute("data-zjq-error", zjq_message);
    });
    window.addEventListener("unhandledrejection", function (zjq_event) {
        const zjq_message = String(zjq_event.reason || "未处理的 Promise 拒绝");
        console.error("【页面异步错误】", zjq_message);
        document.documentElement.setAttribute("data-zjq-error", zjq_message);
    });
    document.addEventListener("DOMContentLoaded", function () {
        zjq_demoSetup();
        zjq_mount();
    });
    return {
        zjq_escape: zjq_escape,
        zjq_toast: zjq_toast,
        zjq_recipeCard: zjq_recipeCard,
        zjq_guardLogin: zjq_guardLogin,
        zjq_guardAdmin: zjq_guardAdmin
    };
})();
