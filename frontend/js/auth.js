function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: email,
      password: password
    })
  })
  .then(res => res.json())
  .then(data => {

    if (data.token) {

      // Save user info
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      console.log("Logged in user:", data.user); // 🔍 debug

      // 🔹 ROLE-BASED REDIRECT
      if (data.user.role === "manager") {
        window.location.href = "dashboard.html";
      } 
      else if (data.user.role === "cashier") {
        window.location.href = "cashier.html";
      } 
      else {
        alert("Unknown role: " + data.user.role);
      }

    } else {
      document.getElementById("error").innerText = data.message;
    }

  })
  .catch(err => {
    console.error("Fetch error:", err);
    document.getElementById("error").innerText = "Server error";
  });
}

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    document.getElementById("error").style.display = "block";
    return;
  }

  // Save token and user
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  // ✅ Redirect based on role
  if (data.user.role === "manager") {
    window.location.href = "dashboard.html";
  } else if (data.user.role === "cashier") {
    window.location.href = "cashier.html";
  } else if (data.user.role === "customer") {
    window.location.href = "customer.html";  // ← customer goes here
  }
}