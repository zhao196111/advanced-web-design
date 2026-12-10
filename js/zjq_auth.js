/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_auth.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", function () {
    const zjq_loginForm = document.getElementById("zjq_loginForm");
    const zjq_registerForm = document.getElementById("zjq_registerForm");
    const zjq_params = new URLSearchParams(location.search);
    const zjq_redirect = zjq_params.get("zjq_redirect");
    function zjq_go() {
        location.href = zjq_redirect || "profile.html";
    }
    if (zjq_loginForm) {
        zjq_loginForm.addEventListener("submit", async function (zjq_event) {
            zjq_event.preventDefault();
            const zjq_name = document.getElementById("zjq_loginName").value.trim();
            const zjq_pwd = document.getElementById("zjq_loginPwd").value;
            const zjq_status = document.getElementById("zjq_loginStatus");
            if (!/^[A-Za-z0-9_]{3,16}$/.test(zjq_name)) {
                zjq_status.textContent = "用户名格式不正确";
                zjq_status.className = "zjq_statusLine zjq_err";
                return;
            }
            if (zjq_pwd.length < 6) {
                zjq_status.textContent = "密码至少 6 位";
                zjq_status.className = "zjq_statusLine zjq_err";
                return;
            }
            const zjq_res = await window.zjq_api.zjq_login(zjq_name, zjq_pwd);
            zjq_status.textContent = zjq_res.message;
            zjq_status.className = "zjq_statusLine " + (zjq_res.code === 0 ? "zjq_ok" : "zjq_err");
            if (zjq_res.code === 0) {
                window.zjq_common.zjq_toast("登录成功");
                window.setTimeout(zjq_go, 500);
            }
        });
    }
    if (zjq_registerForm) {
        zjq_registerForm.addEventListener("submit", async function (zjq_event) {
            zjq_event.preventDefault();
            const zjq_name = document.getElementById("zjq_regName").value.trim();
            const zjq_nick = document.getElementById("zjq_regNick").value.trim();
            const zjq_email = document.getElementById("zjq_regEmail").value.trim();
            const zjq_pwd = document.getElementById("zjq_regPwd").value;
            const zjq_pwd2 = document.getElementById("zjq_regPwd2").value;
            const zjq_status = document.getElementById("zjq_registerStatus");
            let zjq_error = "";
            if (!/^[A-Za-z0-9_]{3,16}$/.test(zjq_name)) { zjq_error = "用户名需为 3—16 位字母、数字或下划线"; }
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zjq_email)) { zjq_error = "邮箱格式不正确"; }
            else if (zjq_pwd.length < 6) { zjq_error = "密码至少 6 位"; }
            else if (zjq_pwd !== zjq_pwd2) { zjq_error = "两次密码不一致"; }
            if (zjq_error) {
                zjq_status.textContent = zjq_error;
                zjq_status.className = "zjq_statusLine zjq_err";
                return;
            }
            const zjq_reg = await window.zjq_api.zjq_register({ zjq_username: zjq_name, zjq_nickname: zjq_nick || zjq_name, zjq_email: zjq_email, zjq_password: zjq_pwd });
            if (zjq_reg.code !== 0) {
                zjq_status.textContent = zjq_reg.message;
                zjq_status.className = "zjq_statusLine zjq_err";
                return;
            }
            await window.zjq_api.zjq_login(zjq_name, zjq_pwd);
            zjq_status.textContent = "注册并自动登录成功";
            zjq_status.className = "zjq_statusLine zjq_ok";
            window.setTimeout(zjq_go, 500);
        });
    }
});
