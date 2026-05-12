const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  window.location.href = "login.html";
}

document.getElementById("title").innerText = "Welcome " + user.name;

const content = document.getElementById("content");

// ROLE-BASED UI
if (user.role === "manager") {
  content.innerHTML = `
    <h3>Manager Panel</h3>
    <button onclick="viewReports()">View Reports</button>
  `;
}

if (user.role === "cashier") {
  content.innerHTML = `
    <h3>Cashier Panel</h3>
    <input id="liters" placeholder="Liters">
    <button onclick="processTransaction()">Process</button>
  `;
}

if (user.role === "customer") {
  content.innerHTML = `
    <h3>Customer Panel</h3>
    <input id="fuel" placeholder="Fuel ID">
    <input id="liters" placeholder="Liters">
    <button onclick="orderFuel()">Order</button>
  `;
}

// FUNCTIONS

function processTransaction() {
  const liters = document.getElementById("liters").value;

  fetch("http://localhost:3000/api/transactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": localStorage.getItem("token")
    },
    body: JSON.stringify({
      order_id: 1,
      cashier_id: user.id,
      fuel_id: 1,
      liters: liters,
      total: liters * 60
    })
  })
  .then(res => res.json())
  .then(data => alert(data.message));
}

function orderFuel() {
  alert("Order placed (backend endpoint optional)");
}

function viewReports() {
  alert("Reports feature here");
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}