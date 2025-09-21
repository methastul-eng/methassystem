// script.js
import { db } from "./firebase.js";
import { ref, push, onValue, get, update } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-database.js";

const ADMIN_PASS = "mook123"; // แก้รหัสได้

// ========== Login / Logout ==========
export function login() {
  const pass = document.getElementById("admin-pass")?.value;
  if (pass === ADMIN_PASS) {
    window.location.href = "main.html"; // หลังล็อกอิน ไปหน้าหลัก
  } else {
    alert("รหัสผ่านไม่ถูกต้อง");
  }
}
export function logout() {
  window.location.href = "index.html";
}

// ========== โหลด dropdown วัตถุดิบ ==========
function loadIngredientData() {
  const typeSel = document.getElementById("drug-type"); // เปลี่ยนจาก drug-type เป็น ingredient-type ในโค้ด HTML แต่ยังคงใช้ ID เดิม
  const nameSel = document.getElementById("drug-name"); // เปลี่ยนจาก drug-name เป็น ingredient-name ในโค้ด HTML แต่ยังคงใช้ ID เดิม
  if (!typeSel || !nameSel) return;

  onValue(ref(db, "stock"), snapshot => {
    typeSel.innerHTML = "";
    snapshot.forEach(catSnap => {
      const cat = catSnap.key;
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      typeSel.appendChild(opt);
    });
    updateIngredientOptions();
    typeSel.addEventListener("change", updateIngredientOptions);
  });
}

function updateIngredientOptions() {
  const typeSel = document.getElementById("drug-type");
  const nameSel = document.getElementById("drug-name");
  if (!typeSel || !nameSel) return;

  onValue(ref(db, "stock/" + typeSel.value), snapshot => {
    nameSel.innerHTML = "";
    snapshot.forEach(drugSnap => {
      const d = drugSnap.val();
      const opt = document.createElement("option");
      opt.value = drugSnap.key;
      opt.textContent = `${d.name} (คงเหลือ ${d.stock || 0})`; // เพิ่ม || 0 เพื่อจัดการกรณี stock เป็น undefined
      nameSel.appendChild(opt);
    });
  }, { onlyOnce: true });
}

// ========== บันทึกการเบิก ==========
export async function saveRequest() {
  const username = document.getElementById("username").value?.trim();
  const type = document.getElementById("drug-type").value;
  const drugKey = document.getElementById("drug-name").value;
  const qtyInput = document.getElementById("quantity");
  const qty = parseInt(qtyInput.value, 10);
  const time = new Date().toLocaleString("th-TH", {
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    hour12: false
  });

  if (!username || isNaN(qty) || qty <= 0) {
    alert("กรุณากรอกชื่อผู้เบิกและจำนวนที่ถูกต้อง");
    return;
  }
  if (!type || !drugKey) {
    alert("กรุณาเลือกประเภทและชื่อวัตถุดิบ");
    return;
  }

  try {
    const drugRef = ref(db, `stock/${type}/${drugKey}`);
    const snap = await get(drugRef);

    if (!snap.exists()) {
      alert("ไม่พบวัตถุดิบนี้ในระบบ");
      return;
    }

    const data = snap.val();
    if (data.stock < qty) {
      alert(`สต็อก "${data.name}" ไม่พอสำหรับการเบิก! เหลือเพียง ${data.stock} หน่วย`);
      return;
    }

    // อัปเดตสต็อกใหม่
    await update(drugRef, { stock: data.stock - qty });

    // บันทึกประวัติการเบิก
    await push(ref(db, "records"), { username, type, ingredient: data.name, qty, time });

    alert("บันทึกการเบิกสำเร็จ!");
    document.getElementById("username").value = "";
    qtyInput.value = "";
    // โหลดข้อมูล dropdown ใหม่เพื่อรีเฟรชสต็อก
    loadIngredientData();
  } catch (err) {
    console.error("เกิดข้อผิดพลาดในการบันทึก:", err);
    alert("เกิดข้อผิดพลาดในการบันทึก");
  }
}

// ========== โหลดสถานะการเบิก ==========
export function loadStatus() {
  const tbody = document.querySelector("#status-table tbody");
  if (!tbody) return;
  onValue(ref(db, "records"), snapshot => {
    tbody.innerHTML = "";
    const recordsArray = [];
    snapshot.forEach(child => {
      recordsArray.push(child.val());
    });

    // เรียงข้อมูลล่าสุดขึ้นก่อน
    recordsArray.reverse();

    recordsArray.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(r.username)}</td>
        <td>${escapeHtml(r.type)}</td>
        <td>${escapeHtml(r.ingredient)}</td>
        <td>${r.qty || "-"}</td>
        <td>${escapeHtml(r.time)}</td>`;
      tbody.appendChild(tr);
    });
  });
}

// ========== โหลดสต็อก ==========
export function loadStock() {
  const tbody = document.querySelector("#stock-table tbody");
  if (!tbody) return;
  onValue(ref(db, "stock"), snapshot => {
    tbody.innerHTML = "";
    snapshot.forEach(catSnap => {
      const cat = catSnap.key;
      catSnap.forEach(drugSnap => { // เปลี่ยนจาก drugSnap เป็น itemSnap หรือ ingredientSnap ก็ได้
        const d = drugSnap.val();
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${escapeHtml(cat)}</td><td>${escapeHtml(d.name)}</td><td>${d.stock || 0}</td>`;
        tbody.appendChild(tr);
      });
    });
  });
}

// helper
function escapeHtml(s) {
  if (s === null || s === undefined) return "";
  return s.toString()
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// hook event
window.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("drug-type")) {
    loadIngredientData();
    document.getElementById("saveBtn")?.addEventListener("click", saveRequest);
  }
  if (document.querySelector("#status-table")) {
    loadStatus();
  }
  if (document.querySelector("#stock-table")) {
    loadStock();
  }
});

// expose global functions (for inline onclick)
window.login = login;
window.logout = logout;
window.saveRequest = saveRequest;