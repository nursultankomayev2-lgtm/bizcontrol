const SUPABASE_URL = "https://nlpqfxvrkybpsnphnnzv.supabase.co";

sb_publishable_Kj8SBxH4a_5Havn1E69trw_DOQvUR-F
const SUPABASE_KEY = "sb_publishable_СЕНІҢ_НАҚТЫ_КІЛТІҢ";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const authStyle = document.createElement("style");
authStyle.textContent = `
.auth-screen {
  position:fixed; inset:0; z-index:9999;
  background:#090b10; display:flex;
  align-items:center; justify-content:center;
  padding:20px; overflow:auto;
}
.auth-box {
  width:100%; max-width:430px;
  background:#11151e; border:1px solid #252c39;
  border-radius:20px; padding:30px;
}
.auth-logo {
  font-size:27px; font-weight:900;
  text-align:center; margin-bottom:10px;
}
.auth-logo span {color:#8b7cff}
.auth-sub {
  color:#8791a3; text-align:center;
  font-size:13px; margin-bottom:25px;
}
.auth-tabs {
  display:grid; grid-template-columns:1fr 1fr;
  gap:8px; margin-bottom:20px;
}
.auth-tab {
  padding:12px; border:1px solid #252c39;
  background:#171d28; color:#8791a3;
  border-radius:9px; cursor:pointer;
}
.auth-tab.active {
  background:#343052; color:white;
  border-color:#8b7cff;
}
.auth-box input {
  width:100%; padding:13px;
  background:#090b10; color:white;
  border:1px solid #252c39;
  border-radius:9px; margin:8px 0 15px;
  outline:none;
}
.auth-box label {font-size:12px;color:#8791a3}
.auth-submit {
  width:100%; padding:14px;
  border:0; border-radius:9px;
  background:#8b7cff; color:white;
  font-weight:bold; cursor:pointer;
}
.auth-switch {
  text-align:center; color:#8791a3;
  font-size:12px; margin-top:20px;
}
.auth-switch span {
  color:#a99cff; cursor:pointer;
}
.auth-error {
  color:#ff7777; font-size:12px;
  margin:12px 0; line-height:1.5;
}
.auth-screen[hidden] {display:none}
`;
document.head.appendChild(authStyle);

let selectedRole = "owner";
let authMode = "login";
let currentUser = null;

const authScreen = document.createElement("div");
authScreen.className = "auth-screen";
authScreen.innerHTML = `
<div class="auth-box">
  <div class="auth-logo">BIZZ<span>CONTROL</span></div>
  <div class="auth-sub">BUSINESS MANAGEMENT PLATFORM</div>

  <div class="auth-tabs">
    <button class="auth-tab active" data-role="owner">
      Business Owner
    </button>
    <button class="auth-tab" data-role="client">
      Client
    </button>
  </div>

  <h2 id="authHeading" style="margin-bottom:8px;font-size:21px">
    Қош келдіңіз!
  </h2>
  <p id="authDescription" class="auth-sub" style="text-align:left;margin-bottom:15px">
    Аккаунтыңызға кіріңіз
  </p>

  <form id="authForm">
    <div id="nameField" hidden>
      <label>Аты-жөніңіз</label>
      <input id="authName" placeholder="Атыңыз">
    </div>

    <div id="companyField" hidden>
      <label>Компания атауы</label>
      <input id="authCompany" placeholder="My Business">
    </div>

    <label>Email</label>
    <input id="authEmail" type="email"
      placeholder="example@gmail.com" required>

    <label>Құпиясөз</label>
    <input id="authPassword" type="password"
      placeholder="Кемінде 6 таңба" minlength="6" required>

    <div id="authError" class="auth-error"></div>

    <button class="auth-submit" id="authSubmit" type="submit">
      Кіру
    </button>
  </form>

  <div class="auth-switch">
    <span id="authSwitch">Аккаунтыңыз жоқ па? Тіркелу</span>
  </div>
</div>
`;
document.body.appendChild(authScreen);

const $ = id => document.getElementById(id);

function setAuthMode(mode) {
  authMode = mode;
  $("authHeading").textContent =
    mode === "login" ? "Қош келдіңіз!" : "Аккаунт ашу";

  $("authDescription").textContent =
    mode === "login"
      ? "Аккаунтыңызға кіріңіз"
      : "BIZZCONTROL жүйесіне тіркеліңіз";

  $("nameField").hidden = mode === "login";
  $("companyField").hidden =
    mode === "login" || selectedRole !== "owner";

  $("authSubmit").textContent =
    mode === "login" ? "Кіру" : "Тіркелу";

  $("authSwitch").textContent =
    mode === "login"
      ? "Аккаунтыңыз жоқ па? Тіркелу"
      : "Аккаунтыңыз бар ма? Кіру";

  $("authError").textContent = "";
}

document.querySelectorAll(".auth-tab").forEach(button => {
  button.addEventListener("click", () => {
    selectedRole = button.dataset.role;

    document.querySelectorAll(".auth-tab").forEach(b =>
      b.classList.toggle("active", b === button)
    );

    $("companyField").hidden =
      authMode === "login" || selectedRole !== "owner";
  });
});

$("authSwitch").addEventListener("click", () => {
  setAuthMode(authMode === "login" ? "signup" : "login");
});

function showOwnerDashboard() {
  authScreen.hidden = true;
  document.querySelector(".app").style.display = "flex";
}

function showClientDashboard() {
  document.querySelector(".app").style.display = "none";
  authScreen.hidden = false;

  authScreen.querySelector(".auth-box").innerHTML = `
    <div class="auth-logo">BIZZ<span>CONTROL</span></div>
    <h2 style="margin:25px 0 12px">Клиент кабинеті</h2>
    <p style="color:#8791a3;font-size:13px;margin-bottom:25px">
      Қош келдіңіз, ${escapeHTML(currentUser?.user_metadata?.full_name || currentUser?.email || "Client")}
    </p>
    <p style="color:#8791a3;font-size:13px;margin-bottom:25px">
      Қызметтер мен онлайн брондау бөлімі келесі кезеңде қосылады.
    </p>
    <button class="auth-submit" id="clientLogout">Шығу</button>
  `;

  $("clientLogout").onclick = logout;
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;
  const name = $("authName").value.trim();
  const company = $("authCompany").value.trim();

  $("authError").textContent = "";
  $("authSubmit").disabled = true;
  $("authSubmit").textContent = "Күте тұрыңыз...";

  try {
    if (authMode === "signup") {
      if (!name) throw new Error("Атыңызды енгізіңіз");

      if (selectedRole === "owner" && !company) {
        throw new Error("Компания атауын енгізіңіз");
      }

      const { data, error } =
        await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              role: selectedRole,
              company_name: company
            }
          }
        });

      if (error) throw error;

      if (!data.session) {
        $("authError").style.color = "#35d49a";
        $("authError").textContent =
          "Тіркелу сәтті! Email поштаңызды растаңыз, содан кейін кіріңіз.";
        return;
      }

      currentUser = data.user;

    } else {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;
      currentUser = data.user;
    }

    await openUserAccount();

  } catch (error) {
    $("authError").textContent = error.message;
  } finally {
    $("authSubmit").disabled = false;
    $("authSubmit").textContent =
      authMode === "login" ? "Кіру" : "Тіркелу";
  }
});

async function openUserAccount() {
  if (!currentUser) return;

  const role = currentUser.user_metadata?.role;

  if (role === "client") {
    showClientDashboard();
  } else if (role === "owner") {
    showOwnerDashboard();
  } else {
    await supabaseClient.auth.signOut();
    throw new Error("Аккаунт түрі анықталмады.");
  }
}

async function startBizzControl() {
  document.querySelector(".app").style.display = "none";
  authScreen.hidden = false;

  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    $("authError").textContent = error.message;
    return;
  }

  if (data.session) {
    currentUser = data.session.user;
    await openUserAccount();
  }
}

startBizzControl();
