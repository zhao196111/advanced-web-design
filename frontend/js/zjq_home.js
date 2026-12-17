/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-17 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：frontend/js/zjq_home.js
说明：三级项目源代码；PC 端首页脚本，按下厨房官网首页三栏结构渲染数据。
      命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_escape = window.zjq_common.zjq_escape;
    const zjq_recipesRes = await window.zjq_api.zjq_getRecipes({ zjq_page: 1, zjq_pageSize: 12 });
    const zjq_categoriesRes = await window.zjq_api.zjq_getCategories();
    const zjq_foodsRes = await window.zjq_api.zjq_getIngredients();
    const zjq_recipes = zjq_recipesRes.data.list;
    const zjq_categories = zjq_categoriesRes.data;
    const zjq_foods = zjq_foodsRes.data.slice(0, 8);

    /* ===== 左栏：菜谱分类 ===== */
    const zjq_catBox = document.getElementById("zjq_homeCats");
    const zjq_catNames = ["家常菜", "快手菜", "下饭菜", "早餐", "肉", "鱼", "蔬菜", "鸡蛋", "汤羹", "烘焙", "主食", "面", "素食"];
    const zjq_catIcons = ["🍲", "⚡", "🍚", "☀", "🥩", "🐟", "🥬", "🥚", "🍜", "🍰", "🍚", "🍜", "🌿"];
    const zjq_groupNames = ["孕妇", "产妇", "婴儿", "儿童"];
    const zjq_groupIcons = ["🤰", "👩", "👶", "🧒"];
    zjq_catBox.innerHTML = zjq_catNames.map(function (zjq_name, zjq_i) {
        const zjq_hit = zjq_categories.find(function (zjq_cat) { return zjq_cat.zjq_name === zjq_name; });
        const zjq_href = "list.html" + (zjq_hit ? "?zjq_cat=" + zjq_hit.zjq_id : "");
        return '<a class="zjq_pcCat" href="' + zjq_href + '"><i class="zjq_pcCatIcon">' + zjq_catIcons[zjq_i] + '</i>' +
            '<span>' + zjq_name + '</span>' + (zjq_i === 4 || zjq_i === 6 ? '<span class="zjq_pcCatArrow">›</span>' : '') + '</a>';
    }).join("") +
        '<div class="zjq_pcCatSplit"></div>' +
        zjq_groupNames.map(function (zjq_name, zjq_i) {
            return '<a class="zjq_pcCat" href="list.html"><i class="zjq_pcCatIcon">' + zjq_groupIcons[zjq_i] + '</i><span>' + zjq_name + '</span></a>';
        }).join("") +
        '<a class="zjq_pcCatAll" href="list.html">全部菜谱分类</a>';

    /* ===== 中栏：大轮播 ===== */
    const zjq_heroSlides = document.getElementById("zjq_heroSlides");
    const zjq_heroDots = document.getElementById("zjq_heroDots");
    const zjq_heroItems = zjq_recipes.slice(0, 4);
    zjq_heroSlides.innerHTML = zjq_heroItems.map(function (zjq_item, zjq_index) {
        return '<a class="zjq_heroSlide' + (zjq_index === 0 ? ' zjq_active' : '') + '" href="detail.html?id=' + zjq_item.zjq_id + '">' +
            '<img class="zjq_coverImg" src="' + zjq_item.zjq_cover + '" alt="' + zjq_escape(zjq_item.zjq_title) + '">' +
            '<div class="zjq_heroText"><h2>' + zjq_escape(zjq_item.zjq_title) + '</h2>' +
            '<p>' + Number(zjq_item.zjq_done) + ' 人做过这菜谱 &nbsp;by ' + zjq_escape(zjq_item.zjq_author) + '</p></div></a>';
    }).join("");
    zjq_heroDots.innerHTML = zjq_heroItems.map(function (zjq_item, zjq_index) {
        return '<button class="zjq_dot' + (zjq_index === 0 ? ' zjq_active' : '') + '" type="button" data-zjq-index="' + zjq_index + '" aria-label="第' + (zjq_index + 1) + '张"></button>';
    }).join("");
    let zjq_carouselIndex = 0;
    function zjq_showSlide(zjq_index) {
        zjq_carouselIndex = zjq_index;
        document.querySelectorAll(".zjq_heroSlide").forEach(function (zjq_node, zjq_i) {
            zjq_node.classList.toggle("zjq_active", zjq_i === zjq_index);
        });
        document.querySelectorAll(".zjq_dot").forEach(function (zjq_node, zjq_i) {
            zjq_node.classList.toggle("zjq_active", zjq_i === zjq_index);
        });
    }
    zjq_heroDots.addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest(".zjq_dot");
        if (zjq_btn) {
            zjq_showSlide(Number(zjq_btn.dataset.zjqIndex));
        }
    });
    window.setInterval(function () {
        zjq_showSlide((zjq_carouselIndex + 1) % zjq_heroItems.length);
    }, 3600);

    /* ===== 中栏：新秀菜谱 / 最近流行 ===== */
    function zjq_dishCard(zjq_item, zjq_box) {
        const zjq_href = "detail.html?id=" + zjq_item.zjq_id;
        return '<div class="' + (zjq_box ? 'zjq_pcDishBox' : 'zjq_pcDish') + '">' +
            '<a href="' + zjq_href + '"><img class="zjq_pcDishImg zjq_coverImg" src="' + zjq_item.zjq_cover + '" alt="' + zjq_escape(zjq_item.zjq_title) + '"></a>' +
            '<a class="zjq_pcDishName" href="' + zjq_href + '">' + zjq_escape(zjq_item.zjq_title) + '</a>' +
            '<div class="zjq_pcDishMeta"><span>' + zjq_escape(zjq_item.zjq_author) + '</span><span>' + Number(zjq_item.zjq_done) + ' 做过</span></div></div>';
    }
    document.getElementById("zjq_homeNew").innerHTML = zjq_recipes.slice(3, 6).map(function (zjq_item) {
        return zjq_dishCard(zjq_item, false);
    }).join("");
    document.getElementById("zjq_homeRecipes").innerHTML = zjq_recipes.slice(0, 2).map(function (zjq_item) {
        return zjq_dishCard(zjq_item, true);
    }).join("");

    /* ===== 右栏：登录框 ===== */
    const zjq_loginBox = document.getElementById("zjq_homeLoginBox");
    const zjq_user = window.zjq_api.zjq_currentUser();
    if (zjq_user) {
        zjq_loginBox.innerHTML = '<div style="padding:8px 0 12px;color:#666">你好，' + zjq_escape(zjq_user.zjq_nickname || zjq_user.zjq_username) + '</div>' +
            '<a class="zjq_pcLoginBtn" href="profile.html" style="line-height:32px">进入个人中心</a>' +
            '<div class="zjq_pcLoginTip"><a href="favorites.html">我的收藏</a></div>' +
            '<div class="zjq_pcReport">网上有害信息举报专区</div>';
    } else {
        zjq_loginBox.innerHTML = '<a class="zjq_pcLoginBtn" href="login.html" style="line-height:32px"><span>◉</span>QQ 登录</a>' +
            '<a class="zjq_pcLoginBtn" href="login.html" style="line-height:32px"><span>✆</span>微博登录</a>' +
            '<div class="zjq_pcLoginTip"><a href="login.html">手机/邮箱登录</a> | <a href="register.html">注册</a></div>' +
            '<div class="zjq_pcReport">网上有害信息举报专区</div>';
    }

    /* ===== 右栏：流行搜索榜 ===== */
    const zjq_rankWords = ["家常菜", "红烧肉", "可乐鸡翅", "排骨", "豆腐", "早餐", "糖醋排骨", "牛肉", "白菜", "汤"];
    document.getElementById("zjq_homeRank").innerHTML = zjq_rankWords.map(function (zjq_word, zjq_i) {
        return '<a class="zjq_pcRankItem" href="search.html?q=' + encodeURIComponent(zjq_word) + '">' +
            '<span class="zjq_pcRankNo">' + (zjq_i + 1) + '</span><span>' + zjq_word + '</span><span class="zjq_pcFlame">▴</span></a>';
    }).join("");

    /* ===== 右栏：流行菜单 ===== */
    const zjq_menuItem = zjq_recipes[8] || zjq_recipes[0];
    document.getElementById("zjq_homeMenu").innerHTML =
        '<a href="detail.html?id=' + zjq_menuItem.zjq_id + '"><img class="zjq_coverImg" src="' + zjq_menuItem.zjq_cover + '" alt="' + zjq_escape(zjq_menuItem.zjq_title) + '"></a>' +
        '<h3><a href="detail.html?id=' + zjq_menuItem.zjq_id + '">36.秘方、自制 👍</a></h3>';

    /* ===== 时令食材 ===== */
    document.getElementById("zjq_homeFoods").innerHTML = zjq_foods.map(function (zjq_food) {
        return '<div class="zjq_foodItem"><img class="zjq_coverImg" src="' + zjq_food.zjq_img + '" alt="' + zjq_escape(zjq_food.zjq_name) + '"><span>' + zjq_escape(zjq_food.zjq_name) + '</span></div>';
    }).join("");

    /* ===== Canvas 粒子动画 ===== */
    const zjq_canvas = document.getElementById("zjq_heroCanvas");
    const zjq_ctx = zjq_canvas.getContext("2d");
    function zjq_resizeCanvas() {
        zjq_canvas.width = zjq_canvas.clientWidth;
        zjq_canvas.height = zjq_canvas.clientHeight;
    }
    zjq_resizeCanvas();
    window.addEventListener("resize", zjq_resizeCanvas);
    const zjq_particles = Array.from({ length: 26 }, function (zjq_item, zjq_i) {
        return { zjq_x: (zjq_i * 71) % 540, zjq_y: (zjq_i * 53) % 260, zjq_r: 1 + (zjq_i % 3), zjq_s: .2 + (zjq_i % 4) * .12 };
    });
    function zjq_drawCanvas() {
        zjq_ctx.clearRect(0, 0, zjq_canvas.width, zjq_canvas.height);
        zjq_ctx.fillStyle = "#dd3f1f";
        zjq_particles.forEach(function (zjq_p) {
            zjq_p.zjq_y += zjq_p.zjq_s;
            if (zjq_p.zjq_y > zjq_canvas.height) {
                zjq_p.zjq_y = 0;
            }
            zjq_ctx.beginPath();
            zjq_ctx.arc(zjq_p.zjq_x, zjq_p.zjq_y, zjq_p.zjq_r, 0, Math.PI * 2);
            zjq_ctx.fill();
        });
        window.requestAnimationFrame(zjq_drawCanvas);
    }
    zjq_drawCanvas();
});
