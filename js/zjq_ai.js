/*
姓名：赵俊清 | 学号：24006270205 |
时间：2026-12-10 | 大模型：Tencent Hunyuan Hy（均衡）
文件名：js/zjq_ai.js
说明：三级项目源代码；命名使用 zjq_ 前缀，不使用 CDN、框架或 jQuery。
*/
document.addEventListener("DOMContentLoaded", function () {
    const zjq_box = document.getElementById("zjq_chatBox");
    const zjq_input = document.getElementById("zjq_aiInput");
    const zjq_sent = document.getElementById("zjq_aiSent");
    const zjq_received = document.getElementById("zjq_aiReceived");
    const zjq_config = JSON.parse(localStorage.getItem("zjq_l3_llm_config") || "{}");
    document.getElementById("zjq_llmEndpoint").value = zjq_config.zjq_endpoint || "";
    document.getElementById("zjq_llmKey").value = zjq_config.zjq_key || "";
    document.getElementById("zjq_llmModel").value = zjq_config.zjq_model || "deepseek-ai/DeepSeek-V4-Flash";
    document.getElementById("zjq_saveConfig").addEventListener("click", function () {
        const zjq_payload = {
            zjq_endpoint: document.getElementById("zjq_llmEndpoint").value.trim(),
            zjq_key: document.getElementById("zjq_llmKey").value.trim(),
            zjq_model: document.getElementById("zjq_llmModel").value.trim() || "deepseek-ai/DeepSeek-V4-Flash"
        };
        window.zjq_api.zjq_saveLLMConfig(zjq_payload);
        window.zjq_common.zjq_toast("配置已保存到本机，源码中没有 Key");
    });
    function zjq_addMsg(zjq_text, zjq_role) {
        const zjq_node = document.createElement("div");
        zjq_node.className = "zjq_msg " + (zjq_role === "user" ? "zjq_user" : "zjq_bot");
        zjq_node.textContent = zjq_text;
        zjq_box.appendChild(zjq_node);
        zjq_box.scrollTop = zjq_box.scrollHeight;
    }
    async function zjq_send() {
        const zjq_question = zjq_input.value.trim();
        if (!zjq_question) {
            window.zjq_common.zjq_toast("请输入问题");
            return;
        }
        zjq_addMsg(zjq_question, "user");
        zjq_input.value = "";
        zjq_sent.textContent = "正在组装请求…";
        zjq_received.textContent = "等待接收…";
        const zjq_res = await window.zjq_api.zjq_askLLM(zjq_question);
        console.log("%c【发送给大模型的数据】", "color:#A5341F;font-weight:bold", zjq_res.data.sent);
        console.log("%c【接收自大模型的数据】", "color:#2F6B4F;font-weight:bold", zjq_res.data.received);
        zjq_sent.textContent = JSON.stringify(zjq_res.data.sent, null, 2);
        zjq_received.textContent = JSON.stringify(zjq_res.data.received, null, 2);
        zjq_addMsg(zjq_res.data.answer + "\n\n【模式】" + zjq_res.data.mode, "bot");
    }
    document.getElementById("zjq_aiSend").addEventListener("click", zjq_send);
    zjq_input.addEventListener("keydown", function (zjq_event) {
        if (zjq_event.key === "Enter" && !zjq_event.shiftKey) {
            zjq_event.preventDefault();
            zjq_send();
        }
    });
    document.getElementById("zjq_aiClear").addEventListener("click", function () {
        zjq_box.innerHTML = '<div class="zjq_msg zjq_bot">对话已清空。可以问我“可乐鸡翅怎么做”。</div>';
        zjq_sent.textContent = "等待发送…";
        zjq_received.textContent = "等待接收…";
    });
    const zjq_autoQuestion = new URLSearchParams(location.search).get("zjq_question");
    if (zjq_autoQuestion) {
        zjq_input.value = zjq_autoQuestion;
        window.setTimeout(zjq_send, 300);
    }
});
