const btn = document.getElementById("btn");
const spinner = document.getElementById("spinner");
const table = document.getElementById("table-container");
const form = document.getElementById("form");
const API = "http://localhost:3000/users";

btn.addEventListener("click", showData);
form.addEventListener("submit", addData);

function showSpinner(show = true) {
  spinner.style.display = show ? "inline-block" : "none";
}

async function showData() {
  try {
    showSpinner(true);
    const res = await fetch(API);
    const result = await res.json();
    renderTable(result);
  } catch (err) {
    alert("Error fetching data. Check console.");
    console.error(err);
  } finally {
    showSpinner(false);
  }
}

function renderTable(items = []) {
  if (!items.length) {
    table.innerHTML = `<div class="alert alert-info">No records found.</div>`;
    return;
  }

  const rows = items.map(e => `
    <tr>
      <td>${e.id}</td>
      <td>${e.title}</td>
      <td>${e.body}</td>
      <td><button class="btn-delete" data-id="${e.id}">Delete</button></td>
    </tr>
  `).join("");

  table.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover table-styled">
        <thead>
          <tr><th>Id</th><th>Title</th><th>Body</th><th>Delete</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;

  document.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", async (ev) => {
      const id = ev.currentTarget.dataset.id;
      if (!confirm(`Delete record ${id}?`)) return;
      await deleteData(id);
      await showData();
    });
  });
}

async function addData(e) {
  e.preventDefault();

  let id = document.getElementById("id").value.trim();
  let title = document.getElementById("title").value.trim();
  let body = document.getElementById("body").value.trim();

  if (!id || !title || !body) {
    alert("⚠️ All fields are required!");
    return;
  }

  try {
    const res = await fetch(API);
    const existing = await res.json();

    let duplicate = existing.find(
      (item) => item.id == id || item.title.toLowerCase() === title.toLowerCase()
    );

    if (duplicate) {
      alert("❌ Error: ID or Title already exists!");
      return;
    }

    let newData = { id, title, body };

    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newData)
    });

    alert("✅ Data added successfully!");
    form.reset();
    await showData();
  } catch (err) {
    console.error("Error adding data:", err);
    alert("❌ Could not add data. Check console for details.");
  }
}

async function deleteData(id) {
  try {
    showSpinner(true);
    await fetch(`${API}/${id}`, { method: "DELETE" });
  } catch (err) {
    console.error("Error deleting data:", err);
    alert("❌ Could not delete data.");
  } finally {
    showSpinner(false);
  }
}
