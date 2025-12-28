const API = "https://script.google.com/macros/s/AKfycbys4yTe_d5AWLqWZLrQf7cdOob9PrWsIgximvq7yege67BJ1EU2mzZOxzvhKO4w2yTZ6g/exec";
let cart = [];
let total = 0;

/* LOGIN */
function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "login",
      username,
      password,
      role
    })
  })
  .then(res => res.text())
  .then(res => {
    res = res.trim();

    if (res !== "fail") {
      sessionStorage.setItem("role", role);
      sessionStorage.setItem("user", username);
      sessionStorage.setItem("vendor", res);

      window.location.href =
        role === "consumer" ? "consumer.html" : "vendor.html";
    } else {
      alert("Invalid login");
    }
  })
  .catch(err => alert("Fetch error: " + err));
}
/* SESSION CHECKS */
function checkConsumer() {
  if (sessionStorage.getItem("role") !== "consumer") {
    location.href = "login.html";
  }
}

function checkVendor() {
  if (sessionStorage.getItem("role") !== "vendor") {
    location.href = "login.html";
  }
}

/* VENDOR ADD ITEM */
function addItem() {
  fetch(API, {
    method: "POST",
    body: JSON.stringify({
      action: "addItem",
      vendor: sessionStorage.getItem("vendor"),
      item: item.value,
      price: price.value
    })
  }).then(() => alert("Item added"));
}

/* CONSUMER LOAD ITEMS */
function loadItems() {
  fetch(API, {
    method: "POST",
    body: JSON.stringify({
      action: "getItems",
      vendor: vendor.value
    })
  })
  .then(r => r.json())
  .then(data => {
    let html = "";
    data.forEach(i => {
      html += `
        <div class="item">
          <h4>${i[1]}</h4>
          <p>₹${i[2]}</p>
          <button onclick="addToCart('${i[1]}',${i[2]})">Add</button>
        </div>`;
    });
    items.innerHTML = html;
  });
}

function addToCart(item, price) {
  cart.push(item);
  total += price;
  document.getElementById("total").innerText = total;
}

function placeOrder() {
  fetch(API, {
    method: "POST",
    body: JSON.stringify({
      action: "placeOrder",
      vendor: vendor.value,
      consumer: sessionStorage.getItem("user"),
      items: cart.join(", "),
      total: total
    })
  }).then(() => alert("Order placed"));
}

/* VENDOR LOAD ORDERS */
function loadOrders() {
  fetch(API, {
    method: "POST",
    body: JSON.stringify({
      action: "getOrders",
      vendor: sessionStorage.getItem("vendor")
    })
  })
  .then(r => r.json())
  .then(data => {
    let html = "";
    data.forEach(o => {
      html += `
        <p>
          ${o[3]} | ₹${o[4]} | ${o[5]}
          <button onclick="acceptOrder(${o[0]})">Accept</button>
        </p>`;
    });
    orders.innerHTML = html;
  });
}

function acceptOrder(id) {
  fetch(API, {
    method: "POST",
    body: JSON.stringify({
      action: "acceptOrder",
      order_id: id
    })
  }).then(() => alert("Order accepted"));
}