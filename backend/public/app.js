const API_BASE = "http://localhost:3000";

let currentUser = null;
let currentToken = null;
let lastReports = null;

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
    body: JSON.stringify({ email: email, senha: senha }),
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
    body: JSON.stringify({
      nome: nome,
      email: email,
      senha: senha,
      tipo: tipo,
    }),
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
      Authorization: "Bearer " + currentToken,
    },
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
    alunoOficinasDiv.innerHTML =
      "<p>Você ainda não está inscrito em nenhuma oficina.</p>";
    return;
  }

  data.inscricoes.forEach(function (insc) {
    const w = insc.workshop;
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' +
      w.titulo +
      "</div>" +
      '<div class="oficina-meta">Tema: ' +
      w.tema +
      " • Início: " +
      new Date(w.horario_inicio).toLocaleString() +
      "</div>";
    alunoOficinasDiv.appendChild(div);
  });
}

function renderTutorDashboard(data) {
  tutorOficinasDiv.innerHTML = "";
  if (!data.oficinas || data.oficinas.length === 0) {
    tutorOficinasDiv.innerHTML =
      "<p>Você ainda não está vinculado a nenhuma oficina.</p>";
    return;
  }

  data.oficinas.forEach(function (w) {
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' +
      w.titulo +
      "</div>" +
      '<div class="oficina-meta">Tema: ' +
      w.tema +
      " • Capacidade: " +
      w.capacidade +
      "</div>";
    // botão Gerenciar (abre tela de detalhes)
    const btn = document.createElement("button");
    btn.textContent = "Gerenciar";
    btn.className = "btn btn-small";
    btn.addEventListener("click", function () {
      openWorkshopDetail(w.id);
    });
    div.appendChild(btn);
    tutorOficinasDiv.appendChild(div);
  });
}

// Abre a tela de detalhes da oficina para o tutor
function openWorkshopDetail(workshopId) {
  const detailPanel = document.getElementById("workshop-detail");
  const detailTitle = document.getElementById("detail-title");
  const detailMeta = document.getElementById("detail-meta");
  const detailStudents = document.getElementById("detail-students");

  detailStudents.innerHTML = "Carregando...";
  detailPanel.classList.remove("hidden");

  fetch(API_BASE + "/workshops/" + workshopId + "/students", {
    headers: { Authorization: "Bearer " + currentToken },
  })
    .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
    .then((result) => {
      if (!result.ok) {
        detailStudents.innerHTML = "<p>Erro ao carregar alunos.</p>";
        return;
      }

      const alunos = result.data;
      detailTitle.textContent = "Detalhes da oficina — ID " + workshopId;
      detailMeta.textContent = "";

      if (!alunos || alunos.length === 0) {
        detailStudents.innerHTML = "<p>Nenhum aluno inscrito.</p>";
        return;
      }

      detailStudents.innerHTML = "";

      // fetch attendance history for this workshop to show per-student counts
      fetch(API_BASE + "/workshops/" + workshopId + "/attendance", {
        headers: { Authorization: "Bearer " + currentToken },
      })
        .then((r) => r.json().then((d) => ({ ok: r.ok, data: d })))
        .then((histRes) => {
          const history = histRes.ok ? histRes.data : [];

          // compute attendance count by aluno_id
          const counts = {};
          history.forEach((h) => {
            const aid = h.enrollment.aluno.id;
            counts[aid] = (counts[aid] || 0) + (h.presente ? 1 : 0);
          });

          alunos.forEach(function (en) {
            const a = en.aluno;
            const row = document.createElement("div");
            row.className = "student-row";
            row.innerHTML =
              '<label style="flex:1"><input type="checkbox" data-aluno="' +
              a.id +
              '"> ' +
              '<span class="student-name">' +
              a.nome +
              '</span> <span class="student-email">(' +
              a.email +
              ")</span></label>" +
              '<div class="student-stats">Presenças: ' +
              (counts[a.id] || 0) +
              "</div>";
            detailStudents.appendChild(row);
          });

          // wire mark all
          const btnMarkAll = document.getElementById("btn-mark-all");
          if (btnMarkAll) {
            btnMarkAll.onclick = function () {
              const checkboxes = detailStudents.querySelectorAll(
                "input[type=checkbox]"
              );
              checkboxes.forEach((cb) => (cb.checked = true));
            };
          }
        })
        .catch((err) => {
          console.error("Erro ao buscar histórico:", err);
        });

      // botão de marcar presença
      const markBtn = document.getElementById("btn-mark-attendance");
      markBtn.onclick = function () {
        const date = document.getElementById("attendance-date").value;
        if (!date) {
          showAlert("Selecione a data do encontro.", "error");
          return;
        }

        const checked = Array.from(
          detailStudents.querySelectorAll("input[type=checkbox]:checked")
        );
        if (checked.length === 0) {
          showAlert(
            "Selecione pelo menos um aluno para marcar presença.",
            "error"
          );
          return;
        }

        // enviar presença para cada aluno selecionado
        const promises = checked.map((cb) => {
          const alunoId = cb.getAttribute("data-aluno");
          return fetch(API_BASE + "/workshops/" + workshopId + "/attendance", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + currentToken,
            },
            body: JSON.stringify({
              aluno_id: Number(alunoId),
              data_encontro: date,
              presente: true,
            }),
          }).then((r) => r.json().then((d) => ({ ok: r.ok, data: d })));
        });

        Promise.all(promises).then((results) => {
          const failed = results.filter((r) => !r.ok);
          if (failed.length > 0) {
            showAlert("Algumas marcações falharam.", "error");
          } else {
            showAlert("Presenças registradas com sucesso.", "success");
          }
        });
      };
    })
    .catch((err) => {
      console.error(err);
      detailStudents.innerHTML = "<p>Erro de conexão.</p>";
    });
}

function renderProfessorDashboard(data) {
  profOficinasDiv.innerHTML = "";
  if (!data.oficinas || data.oficinas.length === 0) {
    profOficinasDiv.innerHTML =
      "<p>Você ainda não cadastrou nenhuma oficina.</p>";
    return;
  }

  data.oficinas.forEach(function (w) {
    const div = document.createElement("div");
    div.className = "oficina-card";
    div.innerHTML =
      '<div class="oficina-title">' +
      w.titulo +
      "</div>" +
      '<div class="oficina-meta">Tema: ' +
      w.tema +
      " • Capacidade: " +
      w.capacidade +
      "</div>";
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
      Authorization: "Bearer " + currentToken,
    },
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
          '<div class="oficina-title">' +
          w.titulo +
          "</div>" +
          '<div class="oficina-meta">Tema: ' +
          w.tema +
          " • Capacidade: " +
          w.capacidade +
          "</div>" +
          '<button class="btn btn-small" data-id="' +
          w.id +
          '">Inscrever-se</button>';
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
      Authorization: "Bearer " + currentToken,
    },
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
  const capacidade = parseInt(
    document.getElementById("of-capacidade").value,
    10
  );
  const tutorId = parseInt(document.getElementById("of-tutor-id").value, 10);

  fetch(API_BASE + "/workshops", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + currentToken,
    },
    body: JSON.stringify({
      titulo: titulo,
      descricao: descricao,
      tema: tema,
      horario_inicio: inicio,
      horario_fim: fim,
      capacidade: capacidade,
      tutor_id: tutorId,
    }),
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
// REPORTS – PROFESSOR
const btnLoadReports = document.getElementById("btn-load-reports");
const btnExportCsv = document.getElementById("btn-export-csv");

if (btnLoadReports) {
  btnLoadReports.addEventListener("click", loadProfessorReports);
}
if (btnExportCsv) {
  btnExportCsv.addEventListener("click", exportReportsCSV);
  btnExportCsv.disabled = true;
}

function loadProfessorReports() {
  if (!currentToken) return;
  const reportsList = document.getElementById("reports-list");
  reportsList.innerHTML = "<p>Carregando relatórios...</p>";
  if (btnLoadReports) btnLoadReports.disabled = true;

  fetch(API_BASE + "/dashboard/reports", {
    headers: { Authorization: "Bearer " + currentToken },
  })
    .then((r) => r.json().then((d) => ({ ok: r.ok, data: d })))
    .then((res) => {
      if (btnLoadReports) btnLoadReports.disabled = false;
      if (!res.ok) {
        reportsList.innerHTML = "<p>Erro ao carregar relatórios.</p>";
        showAlert(
          res.data && res.data.message
            ? res.data.message
            : "Erro ao carregar relatórios.",
          "error"
        );
        return;
      }
      // server returns { professor_id, reports: [...] }
      const arr = Array.isArray(res.data) ? res.data : res.data.reports || [];
      lastReports = arr;
      renderReports(lastReports);
    })
    .catch((err) => {
      if (btnLoadReports) btnLoadReports.disabled = false;
      console.error(err);
      reportsList.innerHTML = "<p>Erro de conexão.</p>";
      showAlert("Erro de conexão ao carregar relatórios.", "error");
    });
}

function renderReports(data) {
  const reportsList = document.getElementById("reports-list");
  if (!data || (Array.isArray(data) && data.length === 0)) {
    reportsList.innerHTML = "<p>Nenhum relatório disponível.</p>";
    if (btnExportCsv) btnExportCsv.disabled = true;
    return;
  }

  let html =
    '<table class="reports-table"><thead><tr><th>id da oficina</th><th>titulo da ofina</th><th>alunos inscritos</th><th>total de presença</th><th>media feedback</th></tr></thead><tbody>';
  data.forEach((r) => {
    html += `<tr>`;
    html += `<td data-label="id da oficina">${r.workshop_id}</td>`;
    html += `<td data-label="titulo da ofina">${escapeHtml(
      r.titulo || ""
    )}</td>`;
    html += `<td data-label="alunos inscritos">${
      r.total_enrollments || 0
    }</td>`;
    html += `<td data-label="total de presença">${
      r.total_attendance || 0
    }</td>`;
    html += `<td data-label="media feedback">${
      r.avg_feedback !== null ? Number(r.avg_feedback).toFixed(2) : "-"
    }</td>`;
    html += `</tr>`;
  });
  html += "</tbody></table>";
  reportsList.innerHTML = html;
  if (btnExportCsv) btnExportCsv.disabled = false;
}

function exportReportsCSV() {
  if (!lastReports || lastReports.length === 0) {
    showAlert("Nenhum relatório para exportar.", "error");
    return;
  }

  const headers = [
    "id da oficina",
    "titulo da ofina",
    "alunos inscritos",
    "total de presença",
    "media feedback",
  ];
  const rows = lastReports.map((r) => [
    r.workshop_id,
    r.titulo,
    r.total_enrollments,
    r.total_attendance,
    r.avg_feedback !== null ? Number(r.avg_feedback).toFixed(2) : "",
  ]);
  const csv = [headers.join(",")]
    .concat(
      rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "relatorios_oficinas.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"'`=\/]/g, function (s) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
      "/": "&#x2F;",
      "`": "&#x60;",
      "=": "&#x3D;",
    }[s];
  });
}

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
