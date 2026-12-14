/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：backend/zjq_server.js
说明：三级项目后端源代码；零依赖 Node 原生后端，静态托管 frontend/ 与 backend/ 两个目录，
      读取 backend/data/ 下的数据库表并提供真实 /api/* 接口。前后端代码物理分离，同源以便共享浏览器数据。
      命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
      启动：node backend/zjq_server.js        默认端口 8205，可用 ZJQ_PORT 覆盖。
      停止：关闭本窗口或按 Ctrl+C。
*/

'use strict';

const zjq_http = require('http');
const zjq_fs = require('fs');
const zjq_path = require('path');
const zjq_os = require('os');

/* zjq_root：整个项目根（静态托管根）；zjq_backendRoot：后端代码与数据库所在目录 */
const zjq_root = zjq_path.join(__dirname, '..');
const zjq_backendRoot = __dirname;
const zjq_port = Number(process.env.ZJQ_PORT || 8205);

const zjq_mime = {
    '.html': 'text/html; charset=utf-8',
    '.htm': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.bat': 'text/plain; charset=utf-8'
};

/* 真实数据表：接口名 -> backend/data/ 下的 JSON 文件（后端数据库） */
const zjq_tables = {
    recipes: 'zjq_recipes.json',
    categories: 'zjq_categories.json',
    ingredients: 'zjq_ingredients.json',
    faq: 'zjq_faq.json',
    users: 'zjq_users.json'
};

/* 前台页面（frontend/），后台页面（backend/）分开登记 */
const zjq_pages = [
    'index.html', 'list.html', 'detail.html', 'login.html', 'register.html',
    'profile.html', 'search.html', 'ai.html', 'ingredients.html', 'favorites.html'
];
const zjq_backendPages = ['admin.html', 'api-test.html'];

function zjq_lanIps() {
    const zjq_out = [];
    const zjq_ifs = zjq_os.networkInterfaces();
    Object.keys(zjq_ifs).forEach(function (zjq_name) {
        (zjq_ifs[zjq_name] || []).forEach(function (zjq_item) {
            if (zjq_item.family === 'IPv4' && !zjq_item.internal) {
                zjq_out.push(zjq_item.address);
            }
        });
    });
    return zjq_out;
}

function zjq_sendJson(zjq_res, zjq_status, zjq_body) {
    const zjq_text = JSON.stringify(zjq_body, null, 2);
    zjq_res.writeHead(zjq_status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(zjq_text),
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Cache-Control': 'no-store'
    });
    zjq_res.end(zjq_text);
}

/* 统一响应格式：{ code, message, data } */
function zjq_ok(zjq_res, zjq_data, zjq_msg) {
    zjq_sendJson(zjq_res, 200, { code: 0, message: zjq_msg || 'ok', data: zjq_data });
}

function zjq_fail(zjq_res, zjq_status, zjq_msg) {
    zjq_sendJson(zjq_res, zjq_status, { code: 1, message: zjq_msg, data: null });
}

function zjq_readTable(zjq_key) {
    const zjq_file = zjq_tables[zjq_key];
    if (!zjq_file) return null;
    const zjq_full = zjq_path.join(zjq_backendRoot, 'data', zjq_file);
    try {
        return JSON.parse(zjq_fs.readFileSync(zjq_full, 'utf8'));
    } catch (zjq_err) {
        return null;
    }
}

/* 用户表对外隐藏密码摘要，避免敏感字段泄漏 */
function zjq_safeRows(zjq_key, zjq_rows) {
    if (zjq_key !== 'users') return zjq_rows;
    return zjq_rows.map(function (zjq_row) {
        const zjq_copy = Object.assign({}, zjq_row);
        delete zjq_copy.zjq_passwordHash;
        return zjq_copy;
    });
}

/* 支持 zjq_id / zjq_keyword / zjq_page / zjq_pageSize 四个查询参数 */
function zjq_queryTable(zjq_key, zjq_params) {
    const zjq_table = zjq_readTable(zjq_key);
    if (!zjq_table) return null;
    let zjq_rows = zjq_safeRows(zjq_key, zjq_table.zjq_rows || []);

    const zjq_id = zjq_params.get('zjq_id');
    if (zjq_id) {
        zjq_rows = zjq_rows.filter(function (zjq_row) {
            return String(zjq_row.zjq_id) === zjq_id;
        });
    }

    const zjq_keyword = (zjq_params.get('zjq_keyword') || '').trim();
    if (zjq_keyword) {
        zjq_rows = zjq_rows.filter(function (zjq_row) {
            return JSON.stringify(zjq_row).indexOf(zjq_keyword) !== -1;
        });
    }

    const zjq_total = zjq_rows.length;
    const zjq_page = Math.max(1, parseInt(zjq_params.get('zjq_page') || '1', 10) || 1);
    const zjq_pageSize = Math.min(50, Math.max(1, parseInt(zjq_params.get('zjq_pageSize') || '10', 10) || 10));
    const zjq_start = (zjq_page - 1) * zjq_pageSize;

    return {
        zjq_table: zjq_table.zjq_table,
        zjq_total: zjq_total,
        zjq_page: zjq_page,
        zjq_pageSize: zjq_pageSize,
        zjq_rows: zjq_rows.slice(zjq_start, zjq_start + zjq_pageSize)
    };
}

/* 统计接口：供后台 Canvas 柱状图使用 */
function zjq_stats() {
    const zjq_recipes = (zjq_readTable('recipes') || {}).zjq_rows || [];
    const zjq_categories = (zjq_readTable('categories') || {}).zjq_rows || [];
    const zjq_ingredients = (zjq_readTable('ingredients') || {}).zjq_rows || [];
    const zjq_faq = (zjq_readTable('faq') || {}).zjq_rows || [];
    const zjq_byCategory = zjq_categories.map(function (zjq_cat) {
        return {
            zjq_name: zjq_cat.zjq_name,
            zjq_count: zjq_recipes.filter(function (zjq_recipe) {
                return zjq_recipe.zjq_categoryId === zjq_cat.zjq_id ||
                       zjq_recipe.zjq_category === zjq_cat.zjq_name;
            }).length
        };
    });
    return {
        zjq_recipeCount: zjq_recipes.length,
        zjq_categoryCount: zjq_categories.length,
        zjq_ingredientCount: zjq_ingredients.length,
        zjq_faqCount: zjq_faq.length,
        zjq_doneTotal: zjq_recipes.reduce(function (zjq_sum, zjq_recipe) {
            return zjq_sum + (Number(zjq_recipe.zjq_done) || 0);
        }, 0),
        zjq_byCategory: zjq_byCategory
    };
}

/* 静态托管：禁止目录穿越，返回正确 MIME */
function zjq_serveStatic(zjq_res, zjq_pathname) {
    let zjq_rel;
    try {
        zjq_rel = decodeURIComponent(zjq_pathname);
    } catch (zjq_err) {
        zjq_rel = zjq_pathname;
    }
    if (zjq_rel === '/' || zjq_rel === '') zjq_rel = '/frontend/index.html';
    /* 兼容旧地址：不带 /frontend/ 或 /backend/ 前缀的资源一律映射到 frontend/ */
    if (zjq_rel.indexOf('/frontend/') !== 0 && zjq_rel.indexOf('/backend/') !== 0) {
        zjq_rel = '/frontend' + zjq_rel;
    }

    const zjq_full = zjq_path.resolve(zjq_root, '.' + zjq_rel);
    if (zjq_full !== zjq_root && !zjq_full.startsWith(zjq_root + zjq_path.sep)) {
        zjq_fail(zjq_res, 403, '禁止访问：路径越界');
        return;
    }

    zjq_fs.stat(zjq_full, function (zjq_err, zjq_stat) {
        if (zjq_err || !zjq_stat.isFile()) {
            zjq_res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            zjq_res.end('<!doctype html><meta charset="utf-8"><title>404</title>' +
                        '<h1>404 页面不存在</h1><p><a href="/frontend/index.html">返回前端首页</a></p>');
            return;
        }
        const zjq_ext = zjq_path.extname(zjq_full).toLowerCase();
        zjq_res.writeHead(200, {
            'Content-Type': zjq_mime[zjq_ext] || 'application/octet-stream',
            'Content-Length': zjq_stat.size,
            'Cache-Control': 'no-cache'
        });
        zjq_fs.createReadStream(zjq_full).pipe(zjq_res);
    });
}

const zjq_server = zjq_http.createServer(function (zjq_req, zjq_res) {
    let zjq_parsed;
    try {
        zjq_parsed = new URL(zjq_req.url, 'http://127.0.0.1');
    } catch (zjq_err) {
        zjq_fail(zjq_res, 400, '请求地址不合法');
        return;
    }
    const zjq_pathname = zjq_parsed.pathname;
    const zjq_params = zjq_parsed.searchParams;

    if (zjq_pathname.indexOf('/api') === 0) {
        console.log('[API] ' + zjq_req.method + ' ' + zjq_req.url);
    }

    if (zjq_req.method === 'OPTIONS') {
        zjq_ok(zjq_res, null, 'ok');
        return;
    }

    if (zjq_pathname === '/api' || zjq_pathname === '/api/') {
        zjq_ok(zjq_res, {
            zjq_endpoints: [
                'GET /api/health',
                'GET /api/stats',
                'GET /api/recipes',
                'GET /api/categories',
                'GET /api/ingredients',
                'GET /api/faq',
                'GET /api/users'
            ],
            zjq_query: ['zjq_id', 'zjq_keyword', 'zjq_page', 'zjq_pageSize'],
            zjq_note: '/api/users 已自动隐藏 zjq_passwordHash 字段'
        }, '接口列表');
        return;
    }

    if (zjq_pathname === '/api/health') {
        zjq_ok(zjq_res, {
            zjq_name: '下厨房三级项目后端',
            zjq_port: zjq_port,
            zjq_time: new Date().toISOString(),
            zjq_pages: zjq_pages,
            zjq_backendPages: zjq_backendPages,
            zjq_tables: Object.keys(zjq_tables),
            zjq_static: zjq_root,
            zjq_frontend: 'frontend/',
            zjq_backend: 'backend/'
        }, '后端运行正常');
        return;
    }

    if (zjq_pathname === '/api/stats') {
        zjq_ok(zjq_res, zjq_stats(), '统计成功');
        return;
    }

    if (zjq_pathname.indexOf('/api/') === 0) {
        const zjq_key = zjq_pathname.slice(5).split('/')[0];
        const zjq_data = zjq_queryTable(zjq_key, zjq_params);
        if (!zjq_data) {
            zjq_fail(zjq_res, 404, '未知接口：/api/' + zjq_key);
            return;
        }
        zjq_ok(zjq_res, zjq_data, '查询成功');
        return;
    }

    zjq_serveStatic(zjq_res, zjq_pathname);
});

zjq_server.on('error', function (zjq_err) {
    if (zjq_err.code === 'EADDRINUSE') {
        console.error('[错误] 端口 ' + zjq_port + ' 已被占用。');
        console.error('       若刚才已启动过一次，请直接刷新浏览器；');
        console.error('       或关闭原来的后端窗口、双击「停止服务.bat」后重试。');
    } else {
        console.error('[错误] 服务启动失败：' + zjq_err.message);
    }
    process.exitCode = 1;
});

zjq_server.listen(zjq_port, '0.0.0.0', function () {
    console.log('==========================================================');
    console.log('  下厨房三级项目 · 后端服务已启动（frontend/ 与 backend/ 分离）');
    console.log('  姓名：赵俊清    学号：24006270205');
    console.log('==========================================================');
    console.log('  前端首页（本机）：http://127.0.0.1:' + zjq_port + '/frontend/index.html');
    zjq_lanIps().forEach(function (zjq_ip) {
        console.log('  前端首页（局域网）：http://' + zjq_ip + ':' + zjq_port + '/frontend/index.html');
    });
    console.log('  后台管理（PC 端）：http://127.0.0.1:' + zjq_port + '/backend/admin.html?zjq_demo=1');
    console.log('  健康检查：http://127.0.0.1:' + zjq_port + '/api/health');
    console.log('  接口列表：http://127.0.0.1:' + zjq_port + '/api');
    console.log('  数据接口：/api/recipes  /api/categories  /api/ingredients');
    console.log('            /api/faq  /api/users（已脱敏）  /api/stats');
    console.log('  查询参数：zjq_id  zjq_keyword  zjq_page  zjq_pageSize');
    console.log('  前端页面：' + zjq_pages.length + ' 个   后台页面：' + zjq_backendPages.length + ' 个   数据表：' + Object.keys(zjq_tables).length + ' 张');
    console.log('  统一响应：{ code, message, data }');
    console.log('----------------------------------------------------------');
    console.log('  停止服务：关闭本窗口，或在本窗口按 Ctrl+C');
    console.log('==========================================================');
});

process.on('SIGINT', function () {
    console.log('\n正在关闭后端服务 ...');
    zjq_server.close(function () {
        process.exit(0);
    });
});
