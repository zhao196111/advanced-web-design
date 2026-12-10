/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_home.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", async function () {
    const zjq_recipesRes = await window.zjq_api.zjq_getRecipes({ zjq_page: 1, zjq_pageSize: 12 });
    const zjq_categoriesRes = await window.zjq_api.zjq_getCategories();
    const zjq_foodsRes = await window.zjq_api.zjq_getIngredients();
    const zjq_recipes = zjq_recipesRes.data.list;
    const zjq_categories = zjq_categoriesRes.data;
    const zjq_foods = zjq_foodsRes.data.slice(0, 8);
    const zjq_heroSlides = document.getElementById("zjq_heroSlides");
    const zjq_heroDots = document.getElementById("zjq_heroDots");
    const zjq_heroItems = zjq_recipes.slice(0, 3);
    zjq_heroSlides.innerHTML = zjq_heroItems.map(function (zjq_item, zjq_index) {
        return '<a class="zjq_heroSlide' + (zjq_index === 0 ? ' zjq_active' : '') + '" href="detail.html?id=' + zjq_item.zjq_id + '">' +
            '<img class="zjq_coverImg" src="' + zjq_item.zjq_cover + '" alt="' + window.zjq_common.zjq_escape(zjq_item.zjq_title) + '">' +
            '<div class="zjq_heroText"><h2>' + window.zjq_common.zjq_escape(zjq_item.zjq_title) + '</h2></div></a>';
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
    const zjq_tabs = document.getElementById("zjq_homeTabs");
    const zjq_recipeBox = document.getElementById("zjq_homeRecipes");
    function zjq_renderRecipes(zjq_categoryId) {
        const zjq_list = zjq_categoryId
            ? zjq_recipes.filter(function (zjq_item) { return Number(zjq_item.zjq_categoryId) === Number(zjq_categoryId); })
            : zjq_recipes;
        zjq_recipeBox.innerHTML = zjq_list.slice(0, 6).map(window.zjq_common.zjq_recipeCard).join("") || '<div class="zjq_statusLine">该分类暂无菜谱</div>';
    }
    zjq_tabs.innerHTML = '<button class="zjq_tab zjq_active" type="button" data-zjq-cat="0">全部</button>' + zjq_categories.map(function (zjq_cat) {
        return '<button class="zjq_tab" type="button" data-zjq-cat="' + zjq_cat.zjq_id + '">' + window.zjq_common.zjq_escape(zjq_cat.zjq_name) + '</button>';
    }).join("");
    zjq_tabs.addEventListener("click", function (zjq_event) {
        const zjq_btn = zjq_event.target.closest(".zjq_tab");
        if (!zjq_btn) {
            return;
        }
        document.querySelectorAll("#zjq_homeTabs .zjq_tab").forEach(function (zjq_node) { zjq_node.classList.remove("zjq_active"); });
        zjq_btn.classList.add("zjq_active");
        zjq_renderRecipes(Number(zjq_btn.dataset.zjqCat));
    });
    zjq_renderRecipes(0);
    document.getElementById("zjq_homeFoods").innerHTML = zjq_foods.map(function (zjq_food) {
        return '<div class="zjq_foodItem"><img class="zjq_coverImg" src="' + zjq_food.zjq_img + '" alt="' + window.zjq_common.zjq_escape(zjq_food.zjq_name) + '"><span>' + window.zjq_common.zjq_escape(zjq_food.zjq_name) + '</span></div>';
    }).join("");
    const zjq_canvas = document.getElementById("zjq_heroCanvas");
    const zjq_ctx = zjq_canvas.getContext("2d");
    function zjq_resizeCanvas() {
        zjq_canvas.width = zjq_canvas.clientWidth;
        zjq_canvas.height = zjq_canvas.clientHeight;
    }
    zjq_resizeCanvas();
    window.addEventListener("resize", zjq_resizeCanvas);
    const zjq_particles = Array.from({ length: 26 }, function (zjq_item, zjq_i) {
        return { zjq_x: (zjq_i * 37) % 400, zjq_y: (zjq_i * 53) % 180, zjq_r: 1 + (zjq_i % 3), zjq_s: .2 + (zjq_i % 4) * .12 };
    });
    function zjq_drawCanvas() {
        zjq_ctx.clearRect(0, 0, zjq_canvas.width, zjq_canvas.height);
        zjq_ctx.fillStyle = "#e84c1b";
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
