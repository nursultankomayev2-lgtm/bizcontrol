const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";

const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";


const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// AUTH SCREEN
const authHTML = `
<div id="auth-screen" style="
position:fixed;inset:0;z-index:99999;
background:#090b10;color:white;
display:flex;align-items:center;justify-content:center;
font-family:Arial,sans-serif;padding:20px;">
  <div style="
  width:100%;max-width:420px;
  background:#151922;padding:30px;
  border-radius:18px;">
    <h1 style="color:#ff7a18;text-align:center">
      BIZZCONTROL
    </h1>
    <h2 id="auth-title">Қош келдіңіз!</h2>

    <div style="display:flex;gap:10px;margin-bottom:20px">
      <button id="owner-btn">Бизнес иесі</button>
      <button id="client-btn">Клиент</button>
    </div>

    <input id="auth-name" placeholder="Атыңыз"
      style="display:none;width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-email" type="email" placeholder="Email"
      style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-password" type="password" placeholder="Құпия сөз"
      style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <button id="auth-submit" style="
    width:100%;padding:14px;margin-top:12px;
    background:#ff7a18;color:white;border:0;
    border-radius:8px;font-weight:bold">
      Кіру
    </button>

    <p id="auth-switch" style="text-align:center;cursor:pointer">
      Аккаунт жоқ па? Тіркелу
    </p>
    <p id="auth-message" style="color:#ff8b55"></p>
  </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", authHTML);

let selectedRole = "owner";
let isSignup = false;

const authScreen = document.getElementById("auth-screen");
const authMessage = document.getElementById("auth-message");
const authName = document.getElementById("auth-name");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const authSwitch = document.getElementById("auth-switch");

document.getElementById("owner-btn").onclick = () => {
  selectedRole = "owner";
  document.getElementById("owner-btn").style.background = "#ff7a18";
  document.getElementById("client-btn").style.background = "#333";
};

document.getElementById("client-btn").onclick = () => {
  selectedRole = "client";
  document.getElementById("client-btn").style.background = "#ff7a18";
  document.getElementById("owner-btn").style.background = "#333";
};

authSwitch.onclick = () => {
  isSignup = !isSignup;
  authName.style.display = isSignup ? "block" : "none";
  authTitle.textContent = isSignup ? "Тіркелу" : "Қош келдіңіз!";
  authSubmit.textContent = isSignup ? "Тіркелу" : "Кіру";
  authSwitch.textContent = isSignup
    ? "Аккаунтыңыз бар ма? Кіру"
    : "Аккаунт жоқ па? Тіркелу";
  authMessage.textContent = "";
};

authSubmit.onclick = async () => {
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const name = authName.value.trim();

  authMessage.textContent = "Күте тұрыңыз...";

  try {
    if (isSignup) {
      if (!name) {
        authMessage.textContent = "Атыңызды енгізіңіз";
        return;
      }

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: selectedRole
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        await showDashboard(data.session.user);
      } else {
        authMessage.textContent =
          "Поштаңызды тексеріп, тіркелуді растаңыз.";
      }
    } else {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      await showDashboard(data.user);
    }
  } catch (error) {
    authMessage.textContent = error.message;
  }
};

async function showDashboard(user) {
  const role = user.user_metadata?.role;

  authScreen.remove();

  if (role === "owner") {
    const app = document.querySelector(".app");
    if (app) app.style.display = "block";
  } else {
    document.body.insertAdjacentHTML("beforeend", `
      <div id="client-dashboard" style="
      position:fixed;inset:0;background:#090b10;
      color:white;padding:30px;font-family:Arial">
        <h1>BIZZCONTROL CLIENT</h1>
        <h2>Қош келдіңіз!</h2>
        <p>${user.email}</p>
        <button id="client-logout">Шығу</button>
      </div>
    `);

    document.getElementById("client-logout").onclick = logout;
  }
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}

async function initAuth() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    await showDashboard(data.session.user);
  } else {
    const app = document.querySelector(".app");
    if (app) app.style.display = "none";
  }
}

initAuth();

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// AUTH SCREEN
const authHTML = `
<div id="auth-screen" style="
position:fixed;inset:0;z-index:99999;
background:#090b10;color:white;
display:flex;align-items:center;justify-content:center;
font-family:Arial,sans-serif;padding:20px;">
  <div style="
  width:100%;max-width:420px;
  background:#151922;padding:30px;
  border-radius:18px;">
    <h1 style="color:#ff7a18;text-align:center">
      BIZZCONTROL
    </h1>
    <h2 id="auth-title">Қош келдіңіз!</h2>

    <div style="display:flex;gap:10px;margin-bottom:20px">
      <button id="owner-btn">Бизнес иесі</button>
      <button id="client-btn">Клиент</button>
    </div>

    <input id="auth-name" placeholder="Атыңыз"
      style="display:none;width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-email" type="email" placeholder="Email"
      style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-password" type="password" placeholder="Құпия сөз"
      style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <button id="auth-submit" style="
    width:100%;padding:14px;margin-top:12px;
    background:#ff7a18;color:white;border:0;
    border-radius:8px;font-weight:bold">
      Кіру
    </button>

    <p id="auth-switch" style="text-align:center;cursor:pointer">
      Аккаунт жоқ па? Тіркелу
    </p>
    <p id="auth-message" style="color:#ff8b55"></p>
  </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", authHTML);

let selectedRole = "owner";
let isSignup = false;

const authScreen = document.getElementById("auth-screen");
const authMessage = document.getElementById("auth-message");
const authName = document.getElementById("auth-name");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const authSwitch = document.getElementById("auth-switch");

document.getElementById("owner-btn").onclick = () => {
  selectedRole = "owner";
  document.getElementById("owner-btn").style.background = "#ff7a18";
  document.getElementById("client-btn").style.background = "#333";
};

document.getElementById("client-btn").onclick = () => {
  selectedRole = "client";
  document.getElementById("client-btn").style.background = "#ff7a18";
  document.getElementById("owner-btn").style.background = "#333";
};

authSwitch.onclick = () => {
  isSignup = !isSignup;
  authName.style.display = isSignup ? "block" : "none";
  authTitle.textContent = isSignup ? "Тіркелу" : "Қош келдіңіз!";
  authSubmit.textContent = isSignup ? "Тіркелу" : "Кіру";
  authSwitch.textContent = isSignup
    ? "Аккаунтыңыз бар ма? Кіру"
    : "Аккаунт жоқ па? Тіркелу";
  authMessage.textContent = "";
};

authSubmit.onclick = async () => {
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const name = authName.value.trim();

  authMessage.textContent = "Күте тұрыңыз...";

  try {
    if (isSignup) {
      if (!name) {
        authMessage.textContent = "Атыңызды енгізіңіз";
        return;
      }

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: selectedRole
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        await showDashboard(data.session.user);
      } else {
        authMessage.textContent =
          "Поштаңызды тексеріп, тіркелуді растаңыз.";
      }
    } else {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      await showDashboard(data.user);
    }
  } catch (error) {
    authMessage.textContent = error.message;
  }
};

async function showDashboard(user) {
  const role = user.user_metadata?.role;

  authScreen.remove();

  if (role === "owner") {
    const app = document.querySelector(".app");
    if (app) app.style.display = "block";
  } else {
    document.body.insertAdjacentHTML("beforeend", `
      <div id="client-dashboard" style="
      position:fixed;inset:0;background:#090b10;
      color:white;padding:30px;font-family:Arial">
        <h1>BIZZCONTROL CLIENT</h1>
        <h2>Қош келдіңіз!</h2>
        <p>${user.email}</p>
        <button id="client-logout">Шығу</button>
      </div>
    `);

    document.getElementById("client-logout").onclick = logout;
  }
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}

async function initAuth() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    await showDashboard(data.session.user);
  } else {
    const app = document.querySelector(".app");
    if (app) app.style.display = "none";
  }
}

initAuth();
