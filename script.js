const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";
const SUPABASE_KEY = "sb_publishable_Kj8SBxH4a_5Havn1E69trw_DOQvUR-F";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const authScreen = document.getElementById("auth-screen");
const dashboardScreen = document.getElementById("dashboard-screen");
const authMessage = document.getElementById("auth-message");

function showAuth(type) {
    document.getElementById("login-form").classList.toggle("hidden", type !== "login");
    document.getElementById("register-form").classList.toggle("hidden", type !== "register");

    document.getElementById("login-tab").classList.toggle("active", type === "login");
    document.getElementById("register-tab").classList.toggle("active", type === "register");

    authMessage.textContent = "";
}

function showMessage(message) {
    authMessage.textContent = message;
}

function formatMoney(amount) {
    return Number(amount).toLocaleString("ru-RU") + " ₸";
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

// ТІРКЕЛУ
document.getElementById("register-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const businessName = document.getElementById("business-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    showMessage("Аккаунт жасалып жатыр...");

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: {
                business_name: businessName
            }
        }
    });

    if (error) {
        showMessage("Қате: " + error.message);
        return;
    }

    if (data.session) {
        await openDashboard(data.user);
    } else {
        showMessage("Тіркелу сәтті! Email поштаңа растау хаты жіберілді. Поштаңды тексер.");
    }
});

// АККАУНТҚА КІРУ
document.getElementById("login-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    showMessage("Аккаунтқа кіріп жатырмыз...");

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        showMessage("Кіру қатесі: " + error.message);
        return;
    }

    await openDashboard(data.user);
});

// DASHBOARD АШУ
async function openDashboard(user) {
    authScreen.classList.add("hidden");
    dashboardScreen.classList.remove("hidden");

    const businessName = user.user_metadata?.business_name || user.email;
    document.getElementById("welcome-text").textContent =
        "Қош келдіңіз, " + businessName;

    await loadOperations();
}

// ОПЕРАЦИЯЛАРДЫ БАЗАДАН АЛУ
async function loadOperations() {
    const table = document.getElementById("operations");
    table.innerHTML = '<tr><td colspan="3">Жүктелуде...</td></tr>';

    const { data, error } = await supabaseClient
        .from("operations")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        table.innerHTML = '<tr><td colspan="3">Деректерді жүктеу қатесі</td></tr>';
        document.getElementById("dashboard-message").textContent = error.message;
        return;
    }

    const operations = data || [];

    const totalIncome = operations
        .filter(op => op.type === "income")
        .reduce((sum, op) => sum + Number(op.amount), 0);

    const totalExpense = operations
        .filter(op => op.type === "expense")
        .reduce((sum, op) => sum + Number(op.amount), 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("balance").textContent = formatMoney(balance);
    document.getElementById("income").textContent = formatMoney(totalIncome);
    document.getElementById("expense").textContent = formatMoney(totalExpense);
    document.getElementById("profit").textContent = formatMoney(balance);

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

// ЖАҢА ОПЕРАЦИЯ ҚОСУ
async function addOperation() {
    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Алдымен аккаунтқа кіріңіз.");
        return;
    }

    const name = prompt("Операция атауын енгіз:");
    if (!name || !name.trim()) return;

    const type = prompt("1 — Кіріс\n2 — Шығыс");
    if (type !== "1" && type !== "2") return;

    const amount = Number(prompt("Сомасын теңгемен енгіз:"));

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Соманы дұрыс енгіз!");
        return;
    }

    const { error } = await supabaseClient
        .from("operations")
        .insert({
            user_id: userData.user.id,
            name: name.trim(),
            type: type === "1" ? "income" : "expense",
            amount: amount
        });

    if (error) {
        alert("Сақтау қатесі: " + error.message);
        return;
    }

    await loadOperations();
}

// АККАУНТТАН ШЫҒУ
document.getElementById("logout-button").addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Шығу қатесі: " + error.message);
        return;
    }

    dashboardScreen.classList.add("hidden");
    authScreen.classList.remove("hidden");
    document.getElementById("login-form").reset();
    document.getElementById("register-form").reset();
    showAuth("login");
});

// БЕТ АШЫЛҒАНДА СЕССИЯНЫ ТЕКСЕРУ
async function startApp() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        showMessage("Қате: " + error.message);
        return;
    }

    if (data.session) {
        await openDashboard(data.session.user);
    } else {
        authScreen.classList.remove("hidden");
        dashboardScreen.classList.add("hidden");
    }
}

supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
        dashboardScreen.classList.add("hidden");
        authScreen.classList.remove("hidden");
    }
});

startApp();
