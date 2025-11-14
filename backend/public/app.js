const API_BASE = "http://localhost:3000";

let currentUser = null;
let currentToken = null;

// ELEMENTOS
const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");

const userInfo = document.getElementById("user-info");
const userNameSpan = document.getElementById("user-name");
const userRoleSpan = document.getElementById("user-role");
const logoutBtn = document.getElementById("logout-btn");

const alertBox = document.getElementById("alert-box");

const alunoPanel = document.getElementById("aluno-panel");
const tutorPanel = document.getElementById("tutor-panel");
const professorPanel = document.getElementById("professor-panel");

const alunoOficinasDiv = document.getElementById("aluno-oficinas");
const tutorOficinasDiv = document.getElementById("tutor-oficinas");
const profOficinasDiv = document.getElementById("prof-oficinas");

const listaOficinasDiv = document.getElementById("lista-oficinas");
const btnCarregarOficinas = document.getElementById("btn-carregar-oficinas");

// FORMULÁRIOS
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const formOficina = document.getElementById("form-oficina");

// Helpers

function showAlert(message, type) {
  if (!type) {
    type = "success";
  }
  alertBox.textContent = message;
  alertBox.classList.remove("hidden");
  alertBox.classList.remove("alert-success");
  alertBox.classList.remove("alert-error");

  if (type === "success") {
    alertBox.classList.add("alert-success");
  } else {
    alertBox.classList.add("alert-error");
  }

  setTimeout(function () {
    alertBox.classList.add("hidden");
  }, 4000);
}

function showDashboard() {
  authSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
  userInfo.classList.remove("hidden");

  userNameSpan.textContent = currentUser.nome;
  userRoleSpan.textContent = currentUser.tipo;

  alunoPanel.classList.add("hidden");
  tutorPanel.classList.add("hidden");
  professorPanel.classList.add("hidden");

  if (currentUser.tipo === "ALUNO") {
    alunoPanel.classList.remove("hidden");
  } else if (currentUser.tipo === "TUTOR") {
    tutorPanel.classList.remove("hidden");
  } else if (currentUser.tipo === "PROFESSOR") {
    professorPanel.classList.remove("hidden");
  }

  loadDashboardData();
}

function showAuth() {
  authSection.classList.remove("hidden");
  dashboardSection.classList.add("hidden");
  userInfo.classList.add("hidden");
}

// LOGIN
loginForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const senha = document.getElementById("login-senha").value;

  fetch(API_BASE + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, senha: senha })
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao fazer login.", "error");
        return;
      }

      currentToken = result.data.token;
      currentUser = result.data.usuario;

      localStorage.setItem("token", currentToken);
      localStorage.setItem("usuario", JSON.stringify(currentUser));

      showAlert("Login realizado com sucesso!", "success");
      showDashboard();
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão com o servidor.", "error");
    });
});

// REGISTRO
registerForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const nome = document.getElementById("reg-nome").value;
  const email = document.getElementById("reg-email").value;
  const senha = document.getElementById("reg-senha").value;
  const tipo = document.getElementById("reg-tipo").value;

  fetch(API_BASE + "/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: nome, email: email, senha: senha, tipo: tipo })
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao registrar usuário.", "error");
        return;
      }

      showAlert("Usuário cadastrado com sucesso! Agora faça login.", "success");
      registerForm.reset();
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão com o servidor.", "error");
    });
});

// LOGOUT
logoutBtn.addEventListener("click", function () {
  currentUser = null;
  currentToken = null;
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  showAuth();
});

// CARREGAR DASHBOARD
function loadDashboardData() {
  if (!currentToken) {
    return;
  }

  fetch(API_BASE + "/dashboard/me", {
    headers: {
      Authorization: "Bearer " + currentToken
    }
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao carregar painel.", "error");
        return;
      }

      if (result.data.tipo === "ALUNO") {
        renderAlunoDashboard(result.data);
      } else if (result.data.tipo === "TUTOR") {
        renderTutorDashboard(result.data);
      } else if (result.data.tipo === "PROFESSOR") {
        renderProfessorDashboard(result.data);
      }
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão ao carregar painel.", "error");
    });
}

function renderAlunoDashboard(data) {
  alunoOficinasDiv.innerHTML = "";
  if (!data.inscricoes || data.inscricoes.length === 0) {
    alunoOficinasDiv.innerHTML = "<p>Você ainda não está inscrito em nenhuma oficina.</p>";
    return;
  }

  data.inscricoes.forEach(function (insc) {
    const w = insc.workshop;
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' + w.titulo + "</div>" +
      '<div class="oficina-meta">Tema: ' + w.tema +
      " • Início: " + new Date(w.horario_inicio).toLocaleString() +
      "</div>";
    alunoOficinasDiv.appendChild(div);
  });
}

function renderTutorDashboard(data) {
  tutorOficinasDiv.innerHTML = "";
  if (!data.oficinas || data.oficinas.length === 0) {
    tutorOficinasDiv.innerHTML = "<p>Você ainda não está vinculado a nenhuma oficina.</p>";
    return;
  }

  data.oficinas.forEach(function (w) {
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' + w.titulo + "</div>" +
      '<div class="oficina-meta">Tema: ' +
      w.tema + " • Capacidade: " + w.capacidade + "</div>";
    tutorOficinasDiv.appendChild(div);
  });
}

function renderProfessorDashboard(data) {
  profOficinasDiv.innerHTML = "";
  if (!data.oficinas || data.oficinas.length === 0) {
    profOficinasDiv.innerHTML = "<p>Você ainda não cadastrou nenhuma oficina.</p>";
    return;
  }

  data.oficinas.forEach(function (w) {
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' + w.titulo + "</div>" +
      '<div class="oficina-meta">Tema: ' +
      w.tema + " • Capacidade: " + w.capacidade + "</div>";
    profOficinasDiv.appendChild(div);
  });
}

// LISTAR OFICINAS PARA ALUNO
btnCarregarOficinas.addEventListener("click", loadOficinasPublicas);

function loadOficinasPublicas() {
  if (!currentToken) {
    return;
  }

  listaOficinasDiv.innerHTML = "<p>Carregando oficinas...</p>";

  fetch(API_BASE + "/workshops", {
    headers: {
      Authorization: "Bearer " + currentToken
    }
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao carregar oficinas.", "error");
        return;
      }

      if (!result.data || result.data.length === 0) {
        listaOficinasDiv.innerHTML = "<p>Não há oficinas disponíveis.</p>";
        return;
      }

      listaOficinasDiv.innerHTML = "";
      result.data.forEach(function (w) {
        const div = document.createElement("div");
        div.className = "oficina-card";
        div.innerHTML =
          '<div class="oficina-title">' + w.titulo + "</div>" +
          '<div class="oficina-meta">Tema: ' + w.tema +
          " • Capacidade: " + w.capacidade + "</div>" +
          '<button class="btn btn-small" data-id="' + w.id + '">Inscrever-se</button>';
        listaOficinasDiv.appendChild(div);
      });

      const buttons = listaOficinasDiv.querySelectorAll("button");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-id");
          inscreverNaOficina(id);
        });
      });
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão ao carregar oficinas.", "error");
    });
}

function inscreverNaOficina(id) {
  fetch(API_BASE + "/workshops/" + id + "/enroll", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + currentToken
    }
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao se inscrever.", "error");
        return;
      }

      showAlert("Inscrição realizada com sucesso!", "success");
      loadDashboardData();
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão ao se inscrever.", "error");
    });
}

// CRIAR OFICINA – PROFESSOR
formOficina.addEventListener("submit", function (e) {
  e.preventDefault();
  if (!currentToken) {
    return;
  }

  const titulo = document.getElementById("of-titulo").value;
  const descricao = document.getElementById("of-descricao").value;
  const tema = document.getElementById("of-tema").value;
  const inicio = document.getElementById("of-inicio").value;
  const fim = document.getElementById("of-fim").value;
  const capacidade = parseInt(document.getElementById("of-capacidade").value, 10);
  const tutorId = parseInt(document.getElementById("of-tutor-id").value, 10);

  fetch(API_BASE + "/workshops", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + currentToken
    },
    body: JSON.stringify({
      titulo: titulo,
      descricao: descricao,
      tema: tema,
      horario_inicio: inicio,
      horario_fim: fim,
      capacidade: capacidade,
      tutor_id: tutorId
    })
  })
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        showAlert(result.data.message || "Erro ao criar oficina.", "error");
        return;
      }

      showAlert("Oficina criada com sucesso!", "success");
      formOficina.reset();
      loadDashboardData();
    })
    .catch(function (err) {
      console.error(err);
      showAlert("Erro de conexão ao criar oficina.", "error");
    });
});

// Restaurar sessão se houver
(function init() {
  const savedToken = localStorage.getItem("token");
  const savedUser = localStorage.getItem("usuario");

  if (savedToken && savedUser) {
    currentToken = savedToken;
    currentUser = JSON.parse(savedUser);
    showDashboard();
  } else {
    showAuth();
  }
})();
