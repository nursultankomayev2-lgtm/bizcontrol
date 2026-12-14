const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";

const SUPABASE_KEY = "sb_publishable_Kj8SBxH4a_5Havn1E69trw_DOQvUR-F";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let operations = JSON.parse(
    localStorage.getItem("bizcontrol_operations") || "[]"
);

function formatMoney(amount) {
    return amount.toLocaleString("ru-RU") + " ₸";
}

function saveOperations() {
    localStorage.setItem(
        "bizcontrol_operations",
        JSON.stringify(operations)
    );
}

function updateDashboard() {
    const totalIncome = operations
        .filter(op => op.type === "income")
        .reduce((sum, op) => sum + op.amount, 0);

    const totalExpense = operations
        .filter(op => op.type === "expense")
        .reduce((sum, op) => sum + op.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("balance").textContent = formatMoney(balance);
    document.getElementById("income").textContent = formatMoney(totalIncome);
    document.getElementById("expense").textContent = formatMoney(totalExpense);
    document.getElementById("profit").textContent = formatMoney(balance);

    const table = document.getElementById("operations");

    if (operations.length === 0) {
        table.innerHTML = '<tr><td colspan="3">Әзірге операция жоқ</td></tr>';
        return;
    }

    table.innerHTML = operations.map(op => `
        <tr>
            <td>${escapeHTML(op.name)}</td>
            <td>${op.type === "income" ? "Кіріс" : "Шығыс"}</td>
            <td>${op.type === "income" ? "+" : "-"}${formatMoney(op.amount)}</td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function addOperation() {
    const name = prompt("Операция атауын енгіз:");
    if (!name || !name.trim()) return;

    const type = prompt("1 — Кіріс\n2 — Шығыс");
    if (type !== "1" && type !== "2") return;

    const amount = Number(prompt("Сомасын теңгемен енгіз:"));

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Соманы дұрыс енгіз!");
        return;
    }

    operations.unshift({
        name: name.trim(),
        type: type === "1" ? "income" : "expense",
        amount
    });

    saveOperations();
    updateDashboard();
}

updateDashboard();

console.log("BIZCONTROL: Supabase қосылды!");
