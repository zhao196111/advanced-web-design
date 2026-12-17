/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_api.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
window.zjq_api = (function () {
    const zjq_version = "20261210";
    const zjq_keys = {
        zjq_recipes: "zjq_l3_recipes",
        zjq_categories: "zjq_l3_categories",
        zjq_users: "zjq_l3_users",
        zjq_ingredients: "zjq_l3_ingredients",
        zjq_faq: "zjq_l3_faq",
        zjq_favorites: "zjq_l3_favorites",
        zjq_token: "zjq_l3_token",
        zjq_user: "zjq_l3_user",
        zjq_config: "zjq_l3_llm_config"
    };
    let zjq_seedPromise = null;

    function zjq_log(zjq_label, zjq_data, zjq_isError) {
        if (zjq_isError) {
            console.error("【" + zjq_label + "】", zjq_data);
        } else {
            console.log("【" + zjq_label + "】", zjq_data);
        }
    }
    function zjq_ok(zjq_data, zjq_message) {
        const zjq_result = { code: 0, message: zjq_message || "ok", data: zjq_data };
        zjq_log("接口响应", zjq_result);
        return zjq_result;
    }
    function zjq_fail(zjq_code, zjq_message) {
        const zjq_result = { code: zjq_code, message: zjq_message, data: null };
        zjq_log("接口错误", zjq_result, true);
        return zjq_result;
    }
    function zjq_read(zjq_key, zjq_default) {
        try {
            const zjq_raw = localStorage.getItem(zjq_key);
            return zjq_raw ? JSON.parse(zjq_raw) : zjq_default;
        } catch (zjq_error) {
            zjq_log("本地数据读取失败", zjq_error, true);
            return zjq_default;
        }
    }
    function zjq_write(zjq_key, zjq_value) {
        localStorage.setItem(zjq_key, JSON.stringify(zjq_value));
    }
    async function zjq_fetchJson(zjq_file) {
        const zjq_url = "./data/" + zjq_file + ".json";
        zjq_log("fetch 请求", zjq_url);
        const zjq_res = await fetch(zjq_url);
        if (!zjq_res.ok) {
            throw new Error("无法读取 " + zjq_url + "，请用 start.bat 或 VS Code Live Server 打开项目");
        }
        const zjq_json = await zjq_res.json();
        zjq_log("fetch 接收", { url: zjq_url, rows: zjq_json.zjq_rows ? zjq_json.zjq_rows.length : 0 });
        return zjq_json.zjq_rows;
    }
    async function zjq_init() {
        if (localStorage.getItem("zjq_l3_version") === zjq_version) {
            return true;
        }
        if (!zjq_seedPromise) {
            zjq_seedPromise = (async function () {
                const zjq_files = ["zjq_recipes", "zjq_categories", "zjq_users", "zjq_ingredients", "zjq_faq"];
                for (const zjq_file of zjq_files) {
                    const zjq_rows = await zjq_fetchJson(zjq_file);
                    zjq_write(zjq_keys[zjq_file], zjq_rows);
                }
                if (!localStorage.getItem(zjq_keys.zjq_favorites)) {
                    zjq_write(zjq_keys.zjq_favorites, [1, 3, 5]);
                }
                localStorage.setItem("zjq_l3_version", zjq_version);
                return true;
            })();
        }
        return zjq_seedPromise;
    }
    async function zjq_hash(zjq_text) {
        const zjq_known = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92";
        if (zjq_text === "123456") {
            return zjq_known;
        }
        if (window.crypto && window.crypto.subtle) {
            const zjq_buf = new TextEncoder().encode(zjq_text);
            const zjq_digest = await window.crypto.subtle.digest("SHA-256", zjq_buf);
            return Array.from(new Uint8Array(zjq_digest)).map(function (zjq_b) {
                return zjq_b.toString(16).padStart(2, "0");
            }).join("");
        }
        let zjq_h = 0;
        for (let zjq_i = 0; zjq_i < zjq_text.length; zjq_i += 1) {
            zjq_h = ((zjq_h << 5) - zjq_h + zjq_text.charCodeAt(zjq_i)) | 0;
        }
        return "fallback_" + Math.abs(zjq_h).toString(16);
    }
    function zjq_publicUser(zjq_user) {
        return {
            zjq_id: zjq_user.zjq_id,
            zjq_username: zjq_user.zjq_username,
            zjq_nickname: zjq_user.zjq_nickname,
            zjq_email: zjq_user.zjq_email,
            zjq_role: zjq_user.zjq_role,
            zjq_avatar: zjq_user.zjq_avatar
        };
    }
    function zjq_currentUser() {
        return zjq_read(zjq_keys.zjq_user, null);
    }
    function zjq_requireAuth() {
        const zjq_token = localStorage.getItem(zjq_keys.zjq_token);
        const zjq_user = zjq_currentUser();
        if (!zjq_token || !zjq_user) {
            return zjq_fail(401, "未登录");
        }
        return zjq_ok(zjq_user);
    }
    function zjq_requireAdmin() {
        const zjq_auth = zjq_requireAuth();
        if (zjq_auth.code !== 0) {
            return zjq_auth;
        }
        if (zjq_auth.data.zjq_role !== "admin") {
            return zjq_fail(403, "需要管理员权限");
        }
        return zjq_auth;
    }
    async function zjq_getRecipes(zjq_params) {
        await zjq_init();
        const zjq_options = zjq_params || {};
        const zjq_rows = zjq_read(zjq_keys.zjq_recipes, []);
        const zjq_keyword = (zjq_options.zjq_keyword || "").trim().toLowerCase();
        const zjq_filtered = zjq_rows.filter(function (zjq_item) {
            const zjq_catOk = !zjq_options.zjq_categoryId || Number(zjq_item.zjq_categoryId) === Number(zjq_options.zjq_categoryId);
            const zjq_text = (zjq_item.zjq_title + " " + zjq_item.zjq_author + " " + zjq_item.zjq_category + " " + zjq_item.zjq_intro).toLowerCase();
            const zjq_wordOk = !zjq_keyword || zjq_text.indexOf(zjq_keyword) !== -1;
            return zjq_catOk && zjq_wordOk;
        });
        const zjq_page = Number(zjq_options.zjq_page || 1);
        const zjq_pageSize = Number(zjq_options.zjq_pageSize || 6);
        const zjq_start = (zjq_page - 1) * zjq_pageSize;
        return zjq_ok({
            list: zjq_filtered.slice(zjq_start, zjq_start + zjq_pageSize),
            total: zjq_filtered.length,
            page: zjq_page,
            pageSize: zjq_pageSize
        });
    }
    async function zjq_getRecipe(zjq_id) {
        await zjq_init();
        const zjq_item = zjq_read(zjq_keys.zjq_recipes, []).find(function (zjq_row) {
            return Number(zjq_row.zjq_id) === Number(zjq_id);
        });
        return zjq_item ? zjq_ok(zjq_item) : zjq_fail(404, "菜谱不存在");
    }
    async function zjq_searchRecipes(zjq_keyword) {
        return zjq_getRecipes({ zjq_keyword: zjq_keyword, zjq_page: 1, zjq_pageSize: 20 });
    }
    async function zjq_getCategories() {
        await zjq_init();
        return zjq_ok(zjq_read(zjq_keys.zjq_categories, []));
    }
    async function zjq_getIngredients() {
        await zjq_init();
        return zjq_ok(zjq_read(zjq_keys.zjq_ingredients, []));
    }
    async function zjq_getFaq() {
        await zjq_init();
        return zjq_ok(zjq_read(zjq_keys.zjq_faq, []));
    }
    async function zjq_login(zjq_username, zjq_password) {
        await zjq_init();
        const zjq_hashValue = await zjq_hash(zjq_password || "");
        const zjq_user = zjq_read(zjq_keys.zjq_users, []).find(function (zjq_row) {
            return zjq_row.zjq_username === zjq_username && zjq_row.zjq_passwordHash === zjq_hashValue;
        });
        if (!zjq_user) {
            return zjq_fail(401, "用户名或密码错误");
        }
        const zjq_token = "zjq_token_" + Date.now();
        localStorage.setItem(zjq_keys.zjq_token, zjq_token);
        zjq_write(zjq_keys.zjq_user, zjq_publicUser(zjq_user));
        return zjq_ok({ token: zjq_token, user: zjq_publicUser(zjq_user) }, "登录成功");
    }
    async function zjq_register(zjq_payload) {
        await zjq_init();
        const zjq_users = zjq_read(zjq_keys.zjq_users, []);
        if (zjq_users.some(function (zjq_row) { return zjq_row.zjq_username === zjq_payload.zjq_username; })) {
            return zjq_fail(409, "用户名已存在");
        }
        const zjq_user = {
            zjq_id: Date.now(),
            zjq_username: zjq_payload.zjq_username,
            zjq_nickname: zjq_payload.zjq_nickname || zjq_payload.zjq_username,
            zjq_email: zjq_payload.zjq_email,
            zjq_passwordHash: await zjq_hash(zjq_payload.zjq_password),
            zjq_role: "user",
            zjq_avatar: (zjq_payload.zjq_nickname || zjq_payload.zjq_username).slice(0, 1)
        };
        zjq_users.push(zjq_user);
        zjq_write(zjq_keys.zjq_users, zjq_users);
        return zjq_ok(zjq_publicUser(zjq_user), "注册成功");
    }
    function zjq_logout() {
        localStorage.removeItem(zjq_keys.zjq_token);
        localStorage.removeItem(zjq_keys.zjq_user);
        return zjq_ok(null, "已退出登录");
    }
    async function zjq_getFavorites() {
        await zjq_init();
        const zjq_ids = zjq_read(zjq_keys.zjq_favorites, []);
        const zjq_rows = zjq_read(zjq_keys.zjq_recipes, []).filter(function (zjq_item) {
            return zjq_ids.indexOf(zjq_item.zjq_id) !== -1;
        });
        return zjq_ok(zjq_rows);
    }
    async function zjq_toggleFavorite(zjq_id) {
        await zjq_init();
        const zjq_ids = zjq_read(zjq_keys.zjq_favorites, []);
        const zjq_num = Number(zjq_id);
        const zjq_index = zjq_ids.indexOf(zjq_num);
        if (zjq_index === -1) {
            zjq_ids.push(zjq_num);
        } else {
            zjq_ids.splice(zjq_index, 1);
        }
        zjq_write(zjq_keys.zjq_favorites, zjq_ids);
        return zjq_ok({ favorites: zjq_ids, active: zjq_index === -1 }, zjq_index === -1 ? "已收藏" : "已取消收藏");
    }
    async function zjq_adminList(zjq_entity, zjq_params) {
        const zjq_auth = zjq_requireAdmin();
        if (zjq_auth.code !== 0) {
            return zjq_auth;
        }
        await zjq_init();
        const zjq_options = zjq_params || {};
        const zjq_key = zjq_keys[zjq_entity];
        if (!zjq_key) {
            return zjq_fail(404, "实体不存在");
        }
        const zjq_keyword = (zjq_options.zjq_keyword || "").trim().toLowerCase();
        const zjq_all = zjq_read(zjq_key, []).filter(function (zjq_row) {
            return !zjq_keyword || JSON.stringify(zjq_row).toLowerCase().indexOf(zjq_keyword) !== -1;
        });
        const zjq_page = Number(zjq_options.zjq_page || 1);
        const zjq_pageSize = Number(zjq_options.zjq_pageSize || 5);
        const zjq_start = (zjq_page - 1) * zjq_pageSize;
        const zjq_list = zjq_all.slice(zjq_start, zjq_start + zjq_pageSize).map(function (zjq_row) {
            if (zjq_entity === "zjq_users") {
                const zjq_copy = Object.assign({}, zjq_row);
                delete zjq_copy.zjq_passwordHash;
                return zjq_copy;
            }
            return zjq_row;
        });
        return zjq_ok({ list: zjq_list, total: zjq_all.length, page: zjq_page, pageSize: zjq_pageSize });
    }
    async function zjq_adminSave(zjq_entity, zjq_payload) {
        const zjq_auth = zjq_requireAdmin();
        if (zjq_auth.code !== 0) {
            return zjq_auth;
        }
        const zjq_key = zjq_keys[zjq_entity];
        if (!zjq_key) {
            return zjq_fail(404, "实体不存在");
        }
        const zjq_rows = zjq_read(zjq_key, []);
        const zjq_id = Number(zjq_payload.zjq_id || 0);
        if (zjq_entity === "zjq_users" && zjq_payload.zjq_password) {
            zjq_payload.zjq_passwordHash = await zjq_hash(zjq_payload.zjq_password);
            delete zjq_payload.zjq_password;
        }
        if (zjq_id) {
            const zjq_index = zjq_rows.findIndex(function (zjq_row) { return Number(zjq_row.zjq_id) === zjq_id; });
            if (zjq_index === -1) {
                return zjq_fail(404, "记录不存在");
            }
            zjq_rows[zjq_index] = Object.assign({}, zjq_rows[zjq_index], zjq_payload);
        } else {
            zjq_payload.zjq_id = Date.now();
            zjq_rows.unshift(zjq_payload);
        }
        zjq_write(zjq_key, zjq_rows);
        return zjq_ok(zjq_payload, "保存成功");
    }
    async function zjq_adminDelete(zjq_entity, zjq_id) {
        const zjq_auth = zjq_requireAdmin();
        if (zjq_auth.code !== 0) {
            return zjq_auth;
        }
        const zjq_key = zjq_keys[zjq_entity];
        if (!zjq_key) {
            return zjq_fail(404, "实体不存在");
        }
        const zjq_rows = zjq_read(zjq_key, []).filter(function (zjq_row) {
            return Number(zjq_row.zjq_id) !== Number(zjq_id);
        });
        zjq_write(zjq_key, zjq_rows);
        return zjq_ok(null, "删除成功");
    }
    async function zjq_getStats() {
        const zjq_auth = zjq_requireAdmin();
        if (zjq_auth.code !== 0) {
            return zjq_auth;
        }
        await zjq_init();
        const zjq_recipes = zjq_read(zjq_keys.zjq_recipes, []);
        const zjq_categories = zjq_read(zjq_keys.zjq_categories, []);
        const zjq_users = zjq_read(zjq_keys.zjq_users, []);
        const zjq_favorites = zjq_read(zjq_keys.zjq_favorites, []);
        const zjq_distribution = zjq_categories.map(function (zjq_cat) {
            return {
                zjq_label: zjq_cat.zjq_name,
                zjq_value: zjq_recipes.filter(function (zjq_item) { return zjq_item.zjq_categoryId === zjq_cat.zjq_id; }).length
            };
        });
        return zjq_ok({
            zjq_recipeCount: zjq_recipes.length,
            zjq_categoryCount: zjq_categories.length,
            zjq_userCount: zjq_users.length,
            zjq_favoriteCount: zjq_favorites.length,
            zjq_distribution: zjq_distribution
        });
    }
    async function zjq_askLLM(zjq_question, zjq_config) {
        await zjq_init();
        const zjq_faq = zjq_read(zjq_keys.zjq_faq, []);
        const zjq_recipes = zjq_read(zjq_keys.zjq_recipes, []);
        const zjq_configValue = zjq_config || zjq_read(zjq_keys.zjq_config, {});
        const zjq_sent = {
            model: zjq_configValue.zjq_model || "local-knowledge-demo",
            messages: [
                { role: "system", content: "你是下厨房菜谱助手，优先依据本地知识库回答，中文简洁分点。" },
                { role: "user", content: zjq_question }
            ],
            knowledge_base: { faq: zjq_faq.length, recipes: zjq_recipes.length }
        };
        zjq_log("发送给大模型的数据", zjq_sent);
        let zjq_answer = "";
        let zjq_mode = "本地知识库离线演示";
        let zjq_received = null;
        if (zjq_configValue.zjq_endpoint && zjq_configValue.zjq_key) {
            try {
                const zjq_response = await fetch(zjq_configValue.zjq_endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + zjq_configValue.zjq_key
                    },
                    body: JSON.stringify(zjq_sent)
                });
                zjq_received = await zjq_response.json();
                zjq_answer = zjq_received.choices && zjq_received.choices[0]
                    ? zjq_received.choices[0].message.content
                    : "大模型已返回数据，但响应格式与预期不同，请检查控制台。";
                zjq_mode = "OpenAI 兼容真实接口";
            } catch (zjq_error) {
                zjq_received = { error: String(zjq_error) };
                zjq_answer = "真实接口调用失败，已自动切换为本地知识库回答：" + String(zjq_error);
                zjq_mode = "真实接口失败后的离线降级";
            }
        } else {
            const zjq_keyword = String(zjq_question || "").trim();
            const zjq_hitFaq = zjq_faq.find(function (zjq_item) {
                return zjq_keyword.indexOf(zjq_item.zjq_q.slice(0, 2)) !== -1 || zjq_item.zjq_q.indexOf(zjq_keyword.slice(0, 2)) !== -1;
            });
            const zjq_hitRecipe = zjq_recipes.find(function (zjq_item) {
                return zjq_item.zjq_title.indexOf(zjq_keyword.slice(0, 2)) !== -1;
            });
            zjq_answer = zjq_hitFaq
                ? zjq_hitFaq.zjq_a
                : (zjq_hitRecipe
                    ? "为你找到《" + zjq_hitRecipe.zjq_title + "》：用时约 " + zjq_hitRecipe.zjq_time + " 分钟，" + zjq_hitRecipe.zjq_intro + " 主要步骤：" + zjq_hitRecipe.zjq_steps[0]
                    : "我目前依据本地知识库回答。你可以问“可乐鸡翅怎么做”“早餐做什么快”“白菜怎么做好吃”，或在上方填写 API 地址与 Key 后调用真实大模型。");
            zjq_received = { code: 0, message: "ok", data: { answer: zjq_answer, mode: zjq_mode, hits: zjq_hitFaq ? 1 : (zjq_hitRecipe ? 1 : 0) } };
        }
        zjq_log("接收自大模型的数据", zjq_received);
        return zjq_ok({ answer: zjq_answer, mode: zjq_mode, sent: zjq_sent, received: zjq_received });
    }
    function zjq_saveLLMConfig(zjq_config) {
        zjq_write(zjq_keys.zjq_config, zjq_config);
        return zjq_ok(zjq_config, "大模型配置已保存到本机");
    }
    return {
        zjq_init: zjq_init,
        zjq_getRecipes: zjq_getRecipes,
        zjq_getRecipe: zjq_getRecipe,
        zjq_searchRecipes: zjq_searchRecipes,
        zjq_getCategories: zjq_getCategories,
        zjq_getIngredients: zjq_getIngredients,
        zjq_getFaq: zjq_getFaq,
        zjq_login: zjq_login,
        zjq_register: zjq_register,
        zjq_logout: zjq_logout,
        zjq_currentUser: zjq_currentUser,
        zjq_getFavorites: zjq_getFavorites,
        zjq_toggleFavorite: zjq_toggleFavorite,
        zjq_adminList: zjq_adminList,
        zjq_adminSave: zjq_adminSave,
        zjq_adminDelete: zjq_adminDelete,
        zjq_getStats: zjq_getStats,
        zjq_askLLM: zjq_askLLM,
        zjq_saveLLMConfig: zjq_saveLLMConfig,
        zjq_requireAuth: zjq_requireAuth,
        zjq_requireAdmin: zjq_requireAdmin
    };
})();
