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
        const zjq_user = window.zjq_api.zjq_currentUser();
        const zjq_account = zjq_user
            ? '<a class="zjq_pcUser" href="profile.html">' + zjq_escape(zjq_user.zjq_nickname || zjq_user.zjq_username) + '</a>' +
              '<a href="favorites.html">我的收藏</a>'
            : '<a href="login.html">登录</a><a href="register.html">注册</a>';
        return '<header class="zjq_header"><div class="zjq_headerInner">' +
            '<a class="zjq_logo" href="index.html" aria-label="下厨房首页"><span>下</span><span>厨</span><span>房</span></a>' +
            '<form class="zjq_pcSearch" id="zjq_pcSearchForm" role="search">' +
            '<input class="zjq_pcSearchInput" id="zjq_pcSearchInput" type="search" placeholder="搜索菜谱、食材" aria-label="搜索菜谱、食材">' +
            '<button class="zjq_pcSearchBtn" type="submit">搜菜谱</button></form>' +
            '<nav class="zjq_pcNav" aria-label="主导航">' +
            '<a class="zjq_pcNavItem" href="index.html">首页</a>' +
            '<a class="zjq_pcNavItem" href="list.html">菜谱分类</a>' +
            '<a class="zjq_pcNavItem" href="ingredients.html">菜单</a>' +
            '<a class="zjq_pcNavItem" href="ai.html">作品动态</a></nav>' +
            '<div class="zjq_pcAccount">' + zjq_account + '</div>' +
            '</div></header>';
    }
    function zjq_footerTemplate() {
        const zjq_links = [
            ['index.html', '首页'], ['list.html', '菜谱分类'], ['detail.html?id=1', '菜谱详情'],
            ['login.html', '登录'], ['register.html', '注册'], ['profile.html', '个人中心'],
            ['search.html', '搜索'], ['ai.html', 'AI 菜谱助手'], ['ingredients.html', '时令食材'],
            ['favorites.html', '我的收藏']
        ];
        return '<footer class="zjq_footer"><div class="zjq_container">' +
            '<div class="zjq_pcFootLinks">' + zjq_links.map(function (zjq_item) {
                return '<a href="' + zjq_item[0] + '">' + zjq_item[1] + '</a>';
            }).join('') + '</div>' +
            '<div>© 2026 下厨房（模仿站） · 赵俊清 24006270205 · 原生 HTML / CSS / JavaScript · PC 端</div>' +
            '</div></footer>';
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
        document.querySelectorAll(".zjq_navItem, .zjq_pcNavItem").forEach(function (zjq_link) {
            if (zjq_link.getAttribute("href") === zjq_path) {
                zjq_link.classList.add("zjq_active");
            }
        });
        const zjq_searchForm = document.getElementById("zjq_pcSearchForm");
        const zjq_searchInput = document.getElementById("zjq_pcSearchInput");
        if (zjq_searchForm && zjq_searchInput) {
            zjq_searchForm.addEventListener("submit", function (zjq_event) {
                zjq_event.preventDefault();
                const zjq_word = zjq_searchInput.value.trim();
                if (zjq_word) {
                    location.href = "search.html?q=" + encodeURIComponent(zjq_word);
                } else {
                    location.href = "search.html";
                }
            });
        }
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
            location.href = "login.html?zjq_redirect=" + encodeURIComponent(zjq_target);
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
