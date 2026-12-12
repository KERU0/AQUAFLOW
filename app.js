const db = {
    customers: [
        { CustomerID: 1, CustomerName: "Juan Dela Cruz", ContactNumber: "0917-123-4567", Address: "Purok 3, Brgy. Poblacion", CustomerType: "Residential", Status: "Active" },
        { CustomerID: 2, CustomerName: "Maria Santos", ContactNumber: "0918-987-6543", Address: "Blk 4 Lot 12, Villa Verde", CustomerType: "Residential", Status: "Active" },
        { CustomerID: 3, CustomerName: "Golden Spoon Eatery", ContactNumber: "0922-555-8899", Address: "Main Highway, Brgy. Centro", CustomerType: "Commercial", Status: "Active" }
    ],
    products: [
        { ProductID: 1, ProductName: "Purified Drinking Water (Refill)", ContainerType: "Refill Only", Price: 25.00, Status: "Available" },
        { ProductID: 2, ProductName: "Alkaline Water (Refill)", ContainerType: "Refill Only", Price: 35.00, Status: "Available" },
        { ProductID: 3, ProductName: "Purified Water w/ Slim Container", ContainerType: "5-Gallon Slim", Price: 180.00, Status: "Available" },
        { ProductID: 4, ProductName: "Purified Water w/ Round Container", ContainerType: "5-Gallon Round", Price: 180.00, Status: "Available" }
    ],
    employees: [
        { EmployeeID: 1, EmployeeName: "Roberto Reyes", Position: "Owner/Manager", ContactNumber: "0917-000-1111", Status: "Active" },
        { EmployeeID: 2, EmployeeName: "Carla Mendoza", Position: "Cashier", ContactNumber: "0919-222-3333", Status: "Active" },
        { EmployeeID: 3, EmployeeName: "Mark Villanueva", Position: "Delivery Staff", ContactNumber: "0920-444-5555", Status: "Active" },
        { EmployeeID: 4, EmployeeName: "Elena Gomez", Position: "Staff", ContactNumber: "0921-666-7777", Status: "Active" }
    ],
    paymentMethods: [
        { PaymentMethodID: 1, MethodName: "Cash" },
        { PaymentMethodID: 2, MethodName: "GCash" },
        { PaymentMethodID: 3, MethodName: "Maya" },
        { PaymentMethodID: 4, MethodName: "Bank Transfer" }
    ],
    orders: [
        { OrderID: 1001, CustomerID: 1, EmployeeID: 4, OrderDate: "2026-12-12", DeliveryAddress: "Purok 3, Brgy. Poblacion", TotalAmount: 75.00, OrderStatus: "Completed" },
        { OrderID: 1002, CustomerID: 3, EmployeeID: 4, OrderDate: "2026-12-12", DeliveryAddress: "Main Highway, Brgy. Centro", TotalAmount: 250.00, OrderStatus: "Pending" }
    ],
    orderDetails: [
        { OrderDetailID: 1, OrderID: 1001, ProductID: 1, Quantity: 3, UnitPrice: 25.00, Subtotal: 75.00 },
        { OrderDetailID: 2, OrderID: 1002, ProductID: 1, Quantity: 10, UnitPrice: 25.00, Subtotal: 250.00 }
    ],
    deliveries: [
        { DeliveryID: 501, OrderID: 1001, EmployeeID: 3, DeliveryDate: "2026-12-12", DeliveryStatus: "Delivered", Remarks: "Left at front gate" },
        { DeliveryID: 502, OrderID: 1002, EmployeeID: 3, DeliveryDate: "Pending", DeliveryStatus: "Pending", Remarks: "Deliver before lunch" }
    ],
    payments: [
        { PaymentID: 901, OrderID: 1001, PaymentMethodID: 1, PaymentDate: "2026-12-12", AmountPaid: 75.00, PaymentStatus: "Paid" },
        { PaymentID: 902, OrderID: 1002, PaymentMethodID: 2, PaymentDate: "2026-12-12", AmountPaid: 0.00, PaymentStatus: "Unpaid" }
    ]
};

let currentCart = [];
const todayStr = "2026-12-12";

const pageHints = {
    dashboard: "Overview of sales, deliveries, unpaid balances, and containers.",
    orders: "Record customer orders, line items, riders, and payments.",
    deliveries: "Track pending and completed deliveries by rider.",
    payments: "Monitor paid and unpaid orders and record settlements.",
    customers: "Manage customer records, contact numbers, and addresses.",
    products: "Manage water products, container types, and prices.",
    employees: "Manage station staff, delivery riders, cashiers, and managers.",
    reports: "Generate sales, delivery, payment, and best-selling reports."
};

function openAppAt(target) {
    document.getElementById("frontpage").classList.add("hidden");
    document.getElementById("appWorkspace").classList.remove("hidden");
    navigateTo(target);
}

function showFrontPage() {
    document.getElementById("appWorkspace").classList.add("hidden");
    document.getElementById("frontpage").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function navigateTo(target) {
    const btn = document.querySelector(`.nav-btn[data-target="${target}"]`);
    const section = document.getElementById(target);
    if (!btn || !section) return;

    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".view-section").forEach(s => s.classList.remove("active"));

    btn.classList.add("active");
    section.classList.add("active");
    document.getElementById("pageTitle").textContent = btn.textContent.trim();
    document.getElementById("pageHint").textContent = pageHints[target] || "";
    refreshAllViews();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("currentDate").textContent = `Date: ${todayStr}`;

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            navigateTo(btn.getAttribute("data-target"));
        });
    });

    document.getElementById("orderForm").addEventListener("submit", handleCreateOrder);
    document.getElementById("customerForm").addEventListener("submit", handleAddCustomer);
    document.getElementById("productForm").addEventListener("submit", handleAddProduct);
    document.getElementById("employeeForm").addEventListener("submit", handleAddEmployee);

    refreshAllViews();
});

function refreshAllViews() {
    populateDropdowns();
    renderDashboard();
    renderOrders();
    renderDeliveries();
    renderPayments();
    renderCustomers();
    renderProducts();
    renderEmployees();
    generateSelectedReport();
}

function applyRolePermissions() {
    const role = document.getElementById("userRole").value;
    const roleTabs = {
        "Owner/Manager": ["dashboard", "orders", "deliveries", "payments", "customers", "products", "employees", "reports"],
        "Staff": ["dashboard", "orders", "deliveries", "customers"],
        "Delivery Staff": ["dashboard", "deliveries"],
        "Cashier": ["dashboard", "payments", "reports"]
    };

    const allowed = roleTabs[role];
    document.querySelectorAll(".nav-btn").forEach(btn => {
        const target = btn.getAttribute("data-target");
        btn.classList.toggle("hidden-role", !allowed.includes(target));
    });

    const activeTab = document.querySelector(".nav-btn.active")?.getAttribute("data-target");
    if (!allowed.includes(activeTab)) {
        navigateTo("dashboard");
    }
}

const getCustomerName = id => db.customers.find(c => c.CustomerID === id)?.CustomerName || "Unknown";
const getProduct = id => db.products.find(p => p.ProductID === id);
const getEmployeeName = id => db.employees.find(e => e.EmployeeID === id)?.EmployeeName || "Unknown";
const getMethodName = id => db.paymentMethods.find(m => m.PaymentMethodID === id)?.MethodName || "Unknown";
const formatCurrency = val => `₱${Number(val).toFixed(2)}`;
const badgeClass = status => status.toLowerCase().replace(/\s+/g, "-");

function renderDashboard() {
    const dailySales = db.payments
        .filter(p => p.PaymentDate === todayStr)
        .reduce((sum, p) => sum + p.AmountPaid, 0);

    const pendingDel = db.deliveries.filter(d => d.DeliveryStatus === "Pending" || d.DeliveryStatus === "Out for Delivery").length;
    const unpaidOrders = db.payments.filter(p => p.PaymentStatus !== "Paid").length;
    const totalContainers = db.orderDetails.reduce((sum, od) => sum + od.Quantity, 0);

    document.getElementById("kpiDailySales").textContent = formatCurrency(dailySales);
    document.getElementById("kpiPendingDeliveries").textContent = pendingDel;
    document.getElementById("kpiUnpaidOrders").textContent = unpaidOrders;
    document.getElementById("kpiContainersSold").textContent = totalContainers;

    document.getElementById("recentActivityTable").innerHTML = db.orders.map(o => {
        const del = db.deliveries.find(d => d.OrderID === o.OrderID);
        const pay = db.payments.find(p => p.OrderID === o.OrderID);
        return `
            <tr>
                <td>#${o.OrderID}</td>
                <td>${getCustomerName(o.CustomerID)}</td>
                <td>${formatCurrency(o.TotalAmount)}</td>
                <td><span class="badge ${badgeClass(o.OrderStatus)}">${o.OrderStatus}</span></td>
                <td><span class="badge ${badgeClass(del.DeliveryStatus)}">${del.DeliveryStatus}</span></td>
                <td><span class="badge ${badgeClass(pay.PaymentStatus)}">${pay.PaymentStatus}</span></td>
            </tr>
        `;
    }).join("");
}

function populateDropdowns() {
    const custSelect = document.getElementById("orderCustomer");
    const prevCust = custSelect.value;
    custSelect.innerHTML = db.customers.map(c => `<option value="${c.CustomerID}">${c.CustomerName}</option>`).join("");
    if (prevCust) custSelect.value = prevCust;
    autoFillAddress();

    document.getElementById("orderProduct").innerHTML = db.products
        .filter(p => p.Status === "Available")
        .map(p => `<option value="${p.ProductID}">${p.ProductName} (${formatCurrency(p.Price)})</option>`).join("");

    document.getElementById("orderEmployee").innerHTML = db.employees
        .map(e => `<option value="${e.EmployeeID}">${e.EmployeeName} (${e.Position})</option>`).join("");

    const riders = db.employees.filter(e => e.Position === "Delivery Staff");
    document.getElementById("orderDeliveryRider").innerHTML = (riders.length ? riders : db.employees)
        .map(e => `<option value="${e.EmployeeID}">${e.EmployeeName}</option>`).join("");

    document.getElementById("orderPaymentMethod").innerHTML = db.paymentMethods
        .map(m => `<option value="${m.PaymentMethodID}">${m.MethodName}</option>`).join("");
}

function autoFillAddress() {
    const custId = Number(document.getElementById("orderCustomer").value);
    const cust = db.customers.find(c => c.CustomerID === custId);
    if (cust) document.getElementById("orderAddress").value = cust.Address;
}

function addCartItem() {
    const prodId = Number(document.getElementById("orderProduct").value);
    const qty = Number(document.getElementById("orderQty").value);
    const prod = getProduct(prodId);
    if (!prod || qty < 1) return;

    const existing = currentCart.find(item => item.ProductID === prodId);
    if (existing) {
        existing.Quantity += qty;
        existing.Subtotal = existing.Quantity * existing.UnitPrice;
    } else {
        currentCart.push({
            ProductID: prod.ProductID,
            ProductName: prod.ProductName,
            UnitPrice: prod.Price,
            Quantity: qty,
            Subtotal: prod.Price * qty
        });
    }
    renderCart();
}

function removeCartItem(index) {
    currentCart.splice(index, 1);
    renderCart();
}

function renderCart() {
    const tbody = document.getElementById("cartTableBody");
    tbody.innerHTML = currentCart.map((item, idx) => `
        <tr>
            <td>${item.ProductName}</td>
            <td>${formatCurrency(item.UnitPrice)}</td>
            <td>${item.Quantity}</td>
            <td>${formatCurrency(item.Subtotal)}</td>
            <td><button type="button" class="btn small" onclick="removeCartItem(${idx})">✕</button></td>
        </tr>
    `).join("");

    const total = currentCart.reduce((sum, i) => sum + i.Subtotal, 0);
    document.getElementById("cartTotal").textContent = formatCurrency(total);
}

function handleCreateOrder(e) {
    e.preventDefault();
    if (currentCart.length === 0) {
        alert("Please add at least one water product to the order.");
        return;
    }

    const newOrderId = db.orders.length ? Math.max(...db.orders.map(o => o.OrderID)) + 1 : 1001;
    const totalAmount = currentCart.reduce((sum, i) => sum + i.Subtotal, 0);
    const isPaidNow = document.getElementById("orderInitialPayment").value === "Paid";

    db.orders.push({
        OrderID: newOrderId,
        CustomerID: Number(document.getElementById("orderCustomer").value),
        EmployeeID: Number(document.getElementById("orderEmployee").value),
        OrderDate: todayStr,
        DeliveryAddress: document.getElementById("orderAddress").value,
        TotalAmount: totalAmount,
        OrderStatus: "Pending"
    });

    currentCart.forEach(item => {
        db.orderDetails.push({
            OrderDetailID: db.orderDetails.length + 1,
            OrderID: newOrderId,
            ProductID: item.ProductID,
            Quantity: item.Quantity,
            UnitPrice: item.UnitPrice,
            Subtotal: item.Subtotal
        });
    });

    db.deliveries.push({
        DeliveryID: db.deliveries.length ? Math.max(...db.deliveries.map(d => d.DeliveryID)) + 1 : 501,
        OrderID: newOrderId,
        EmployeeID: Number(document.getElementById("orderDeliveryRider").value),
        DeliveryDate: "Pending",
        DeliveryStatus: "Pending",
        Remarks: document.getElementById("orderRemarks").value || "Standard delivery"
    });

    db.payments.push({
        PaymentID: db.payments.length ? Math.max(...db.payments.map(p => p.PaymentID)) + 1 : 901,
        OrderID: newOrderId,
        PaymentMethodID: Number(document.getElementById("orderPaymentMethod").value),
        PaymentDate: todayStr,
        AmountPaid: isPaidNow ? totalAmount : 0.00,
        PaymentStatus: isPaidNow ? "Paid" : "Unpaid"
    });

    currentCart = [];
    renderCart();
    document.getElementById("orderRemarks").value = "";
    refreshAllViews();
    alert(`Order #${newOrderId} recorded!`);
}

function renderOrders() {
    document.getElementById("ordersTableBody").innerHTML = db.orders.map(o => {
        const items = db.orderDetails
            .filter(od => od.OrderID === o.OrderID)
            .map(od => `${od.Quantity}x ${getProduct(od.ProductID)?.ProductName}`)
            .join(", ");
        return `
            <tr>
                <td>#${o.OrderID}</td>
                <td>${o.OrderDate}</td>
                <td>${getCustomerName(o.CustomerID)}</td>
                <td>${items}</td>
                <td>${formatCurrency(o.TotalAmount)}</td>
                <td><span class="badge ${badgeClass(o.OrderStatus)}">${o.OrderStatus}</span></td>
            </tr>
        `;
    }).join("");
}

function renderDeliveries() {
    document.getElementById("deliveriesTableBody").innerHTML = db.deliveries.map(d => {
        const order = db.orders.find(o => o.OrderID === d.OrderID);
        return `
            <tr>
                <td>#${d.DeliveryID}</td>
                <td>#${d.OrderID}</td>
                <td><strong>${getCustomerName(order.CustomerID)}</strong><br><small style="color: var(--swatch-muted-text);">${order.DeliveryAddress}</small></td>
                <td>${getEmployeeName(d.EmployeeID)}</td>
                <td>${d.DeliveryDate}</td>
                <td>${d.Remarks}</td>
                <td><span class="badge ${badgeClass(d.DeliveryStatus)}">${d.DeliveryStatus}</span></td>
                <td>
                    ${d.DeliveryStatus !== "Delivered" && d.DeliveryStatus !== "Cancelled" ? `
                        <button class="btn primary small" onclick="updateDeliveryStatus(${d.DeliveryID}, 'Delivered')">Delivered</button>
                        <button class="btn secondary small" style="margin-bottom:0;" onclick="updateDeliveryStatus(${d.DeliveryID}, 'Cancelled')">Cancel</button>
                    ` : "—"}
                </td>
            </tr>
        `;
    }).join("");
}

function updateDeliveryStatus(deliveryId, newStatus) {
    const del = db.deliveries.find(d => d.DeliveryID === deliveryId);
    if (!del) return;
    del.DeliveryStatus = newStatus;
    del.DeliveryDate = newStatus === "Delivered" ? todayStr : "Cancelled";

    const order = db.orders.find(o => o.OrderID === del.OrderID);
    if (order) {
        order.OrderStatus = newStatus === "Delivered" ? "Completed" : "Cancelled";
    }
    refreshAllViews();
}

function renderPayments() {
    document.getElementById("paymentsTableBody").innerHTML = db.payments.map(p => {
        const order = db.orders.find(o => o.OrderID === p.OrderID);
        return `
            <tr>
                <td>#${p.PaymentID}</td>
                <td>#${p.OrderID}</td>
                <td>${getCustomerName(order.CustomerID)}</td>
                <td>${getMethodName(p.PaymentMethodID)}</td>
                <td>${formatCurrency(order.TotalAmount)}</td>
                <td>${formatCurrency(p.AmountPaid)}</td>
                <td><span class="badge ${badgeClass(p.PaymentStatus)}">${p.PaymentStatus}</span></td>
                <td>
                    ${p.PaymentStatus !== "Paid" ? `
                        <button class="btn primary small" onclick="recordFullPayment(${p.PaymentID})">Mark Paid</button>
                    ` : "Settled"}
                </td>
            </tr>
        `;
    }).join("");
}

function recordFullPayment(paymentId) {
    const pay = db.payments.find(p => p.PaymentID === paymentId);
    const order = db.orders.find(o => o.OrderID === pay.OrderID);
    if (!pay || !order) return;

    pay.AmountPaid = order.TotalAmount;
    pay.PaymentStatus = "Paid";
    pay.PaymentDate = todayStr;
    refreshAllViews();
}

function handleAddCustomer(e) {
    e.preventDefault();
    db.customers.push({
        CustomerID: db.customers.length + 1,
        CustomerName: document.getElementById("custName").value,
        ContactNumber: document.getElementById("custContact").value,
        Address: document.getElementById("custAddress").value,
        CustomerType: document.getElementById("custType").value,
        Status: "Active"
    });
    e.target.reset();
    refreshAllViews();
}

function renderCustomers() {
    document.getElementById("customersTableBody").innerHTML = db.customers.map(c => `
        <tr>
            <td>${c.CustomerID}</td>
            <td>${c.CustomerName}</td>
            <td>${c.ContactNumber}</td>
            <td>${c.Address}</td>
            <td>${c.CustomerType}</td>
            <td><span class="badge active">${c.Status}</span></td>
        </tr>
    `).join("");
}

function handleAddProduct(e) {
    e.preventDefault();
    db.products.push({
        ProductID: db.products.length + 1,
        ProductName: document.getElementById("prodName").value,
        ContainerType: document.getElementById("prodContainer").value,
        Price: Number(document.getElementById("prodPrice").value),
        Status: "Available"
    });
    e.target.reset();
    refreshAllViews();
}

function renderProducts() {
    document.getElementById("productsTableBody").innerHTML = db.products.map(p => `
        <tr>
            <td>${p.ProductID}</td>
            <td>${p.ProductName}</td>
            <td>${p.ContainerType}</td>
            <td>${formatCurrency(p.Price)}</td>
            <td><span class="badge available">${p.Status}</span></td>
        </tr>
    `).join("");
}

function handleAddEmployee(e) {
    e.preventDefault();
    db.employees.push({
        EmployeeID: db.employees.length + 1,
        EmployeeName: document.getElementById("empName").value,
        Position: document.getElementById("empPosition").value,
        ContactNumber: document.getElementById("empContact").value,
        Status: "Active"
    });
    e.target.reset();
    refreshAllViews();
}

function renderEmployees() {
    document.getElementById("employeesTableBody").innerHTML = db.employees.map(emp => `
        <tr>
            <td>${emp.EmployeeID}</td>
            <td>${emp.EmployeeName}</td>
            <td>${emp.Position}</td>
            <td>${emp.ContactNumber}</td>
            <td><span class="badge active">${emp.Status}</span></td>
        </tr>
    `).join("");
}

function generateSelectedReport() {
    const type = document.getElementById("reportSelector").value;
    const container = document.getElementById("reportOutput");

    if (type === "dailySales") {
        const paidToday = db.payments.filter(p => p.PaymentDate === todayStr && p.AmountPaid > 0);
        const total = paidToday.reduce((s, p) => s + p.AmountPaid, 0);
        container.innerHTML = `
            <div class="report-summary-box"><strong>Daily Sales Report (${todayStr})</strong> — Total Collected Revenue: <strong>${formatCurrency(total)}</strong></div>
            <table class="data-table">
                <thead><tr><th>Payment ID</th><th>Order ID</th><th>Customer</th><th>Method</th><th>Amount Paid</th></tr></thead>
                <tbody>${paidToday.map(p => {
                    const ord = db.orders.find(o => o.OrderID === p.OrderID);
                    return `<tr><td>#${p.PaymentID}</td><td>#${p.OrderID}</td><td>${getCustomerName(ord.CustomerID)}</td><td>${getMethodName(p.PaymentMethodID)}</td><td>${formatCurrency(p.AmountPaid)}</td></tr>`;
                }).join("")}</tbody>
            </table>`;
    } else if (type === "monthlySales") {
        const totalMonthly = db.payments.reduce((s, p) => s + p.AmountPaid, 0);
        container.innerHTML = `
            <div class="report-summary-box"><strong>Monthly Sales Report (December 2026)</strong> — Total Collected: <strong>${formatCurrency(totalMonthly)}</strong></div>
            <table class="data-table">
                <thead><tr><th>Month</th><th>Total Orders</th><th>Collected Revenue</th></tr></thead>
                <tbody><tr><td>2026-12</td><td>${db.orders.length}</td><td>${formatCurrency(totalMonthly)}</td></tr></tbody>
            </table>`;
    } else if (type === "customerHistory") {
        container.innerHTML = `
            <div class="report-summary-box"><strong>Customer Order History</strong></div>
            <table class="data-table">
                <thead><tr><th>Customer</th><th>Order ID</th><th>Date</th><th>Total Amount</th><th>Order Status</th></tr></thead>
                <tbody>${db.orders.map(o => `<tr><td>${getCustomerName(o.CustomerID)}</td><td>#${o.OrderID}</td><td>${o.OrderDate}</td><td>${formatCurrency(o.TotalAmount)}</td><td>${o.OrderStatus}</td></tr>`).join("")}</tbody>
            </table>`;
    } else if (type === "pendingDelivery" || type === "completedDelivery") {
        const targetStatus = type === "pendingDelivery" ? "Pending" : "Delivered";
        const list = db.deliveries.filter(d => d.DeliveryStatus === targetStatus);
        container.innerHTML = `
            <div class="report-summary-box"><strong>${targetStatus} Delivery Report</strong> (${list.length} records)</div>
            <table class="data-table">
                <thead><tr><th>Delivery ID</th><th>Order ID</th><th>Customer</th><th>Address</th><th>Rider</th><th>Status</th></tr></thead>
                <tbody>${list.map(d => {
                    const ord = db.orders.find(o => o.OrderID === d.OrderID);
                    return `<tr><td>#${d.DeliveryID}</td><td>#${d.OrderID}</td><td>${getCustomerName(ord.CustomerID)}</td><td>${ord.DeliveryAddress}</td><td>${getEmployeeName(d.EmployeeID)}</td><td>${d.DeliveryStatus}</td></tr>`;
                }).join("")}</tbody>
            </table>`;
    } else if (type === "paymentReport") {
        container.innerHTML = `
            <div class="report-summary-box"><strong>Complete Payment Ledger Report</strong></div>
            <table class="data-table">
                <thead><tr><th>Payment ID</th><th>Order ID</th><th>Customer</th><th>Method</th><th>Amount Paid</th><th>Status</th></tr></thead>
                <tbody>${db.payments.map(p => {
                    const ord = db.orders.find(o => o.OrderID === p.OrderID);
                    return `<tr><td>#${p.PaymentID}</td><td>#${p.OrderID}</td><td>${getCustomerName(ord.CustomerID)}</td><td>${getMethodName(p.PaymentMethodID)}</td><td>${formatCurrency(p.AmountPaid)}</td><td>${p.PaymentStatus}</td></tr>`;
                }).join("")}</tbody>
            </table>`;
    } else if (type === "bestSelling") {
        const summary = {};
        db.orderDetails.forEach(od => {
            if (!summary[od.ProductID]) summary[od.ProductID] = { qty: 0, sales: 0 };
            summary[od.ProductID].qty += od.Quantity;
            summary[od.ProductID].sales += od.Subtotal;
        });
        const sorted = Object.entries(summary).sort((a, b) => b[1].qty - a[1].qty);
        container.innerHTML = `
            <div class="report-summary-box"><strong>Best-Selling Water Product Report</strong></div>
            <table class="data-table">
                <thead><tr><th>Product Name</th><th>Container Type</th><th>Containers Sold</th><th>Total Revenue</th></tr></thead>
                <tbody>${sorted.map(([prodId, data]) => {
                    const prod = getProduct(Number(prodId));
                    return `<tr><td>${prod.ProductName}</td><td>${prod.ContainerType}</td><td>${data.qty}</td><td>${formatCurrency(data.sales)}</td></tr>`;
                }).join("")}</tbody>
            </table>`;
    }
}