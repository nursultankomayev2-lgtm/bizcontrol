const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";
sb_publishable_Kj8SBxH4a_5Havn1E69trw_DOQvUR-F

if (!window.supabase) {
  document.body.innerHTML = "Supabase кітапханасы жүктелмеді. index.html файлын тексер.";
  throw new Error("Supabase library not loaded");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const authHTML = `
<div id="auth-screen" style="
position:fixed;inset:0;z-index:999999;
background:#090b10;color:white;
display:flex;align-items:center;justify-content:center;
font-family:Arial;padding:20px;">
  <div style="width:100%;max-width:420px;background:#151922;padding:30px;border-radius:18px;">
    <h1 style="color:#ff7a18;text-align:center">BIZZCONTROL</h1>
    <h2 id="auth-title">Қош келдіңіз!</h2>

    <div style="display:flex;gap:10px;margin-bottom:15px">
      <button id="owner-btn" type="button">Бизнес иесі</button>
      <button id="client-btn" type="button">Клиент</button>
    </div>

    <input id="auth-name" placeholder="Атыңыз" style="display:none;width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-email" type="email" placeholder="Email" style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <input id="auth-password" type="password" placeholder="Құпия сөз" style="width:100%;padding:13px;margin:7px 0;box-sizing:border-box">

    <button id="auth-submit" type="button" style="width:100%;padding:14px;margin-top:12px;background:#ff7a18;color:white;border:0;border-radius:8px;font-weight:bold">Кіру</button>

    <p id="auth-switch" style="text-align:center;cursor:pointer">Аккаунт жоқ па? Тіркелу</p>
    <p id="auth-message" style="color:#ff8b55;overflow-wrap:anywhere"></p>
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

const ownerBtn = document.getElementById("owner-btn");
const clientBtn = document.getElementById("client-btn");

ownerBtn.style.cssText = "flex:1;padding:12px;background:#ff7a18;color:white;border:0;border-radius:7px";
clientBtn.style.cssText = "flex:1;padding:12px;background:#333;color:white;border:0;border-radius:7px";

ownerBtn.onclick = () => {
  selectedRole = "owner";
  ownerBtn.style.background = "#ff7a18";
  clientBtn.style.background = "#333";
};

clientBtn.onclick = () => {
  selectedRole = "client";
  clientBtn.style.background = "#ff7a18";
  ownerBtn.style.background = "#333";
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
    if (!email || !password) {
      throw new Error("Email мен құпия сөзді толтырыңыз.");
    }

    if (isSignup) {
      if (!name) throw new Error("Атыңызды енгізіңіз.");
      if (password.length < 6) {
        throw new Error("Құпия сөз кемінде 6 таңба болуы керек.");
      }

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { name, role: selectedRole }
        }
      });

      if (error) throw error;

      if (data.session) {
        await showDashboard(data.session.user);
      } else {
        authMessage.textContent = "Поштаңызды ашып, тіркелуді растаңыз.";
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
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

  if (role === "owner") {
    authScreen.remove();
    const app = document.querySelector(".app");
    if (app) app.style.display = "block";
  } else if (role === "client") {
    authScreen.innerHTML = `
      <div style="background:#151922;padding:30px;border-radius:18px">
        <h1>BIZZCONTROL CLIENT</h1>
        <p>${user.email}</p>
        <button id="client-logout">Шығу</button>
      </div>
    `;
    document.getElementById("client-logout").onclick = logout;
  } else {
    authMessage.textContent = "Аккаунт түрі анықталмады.";
  }
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}

async function initAuth() {
  const app = document.querySelector(".app");
  if (app) app.style.display = "none";

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    authMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    await showDashboard(data.session.user);
  }
}

initAuth();
