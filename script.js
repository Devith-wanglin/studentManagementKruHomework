const KEY = "students";
const defaults = [
  { id: "1", name: "sok", age: 20, gender: "Male" },
  { id: "2", name: "maly", age: 25, gender: "Female" }
];
const $ = (id) => document.getElementById(id);
const form = $("studentForm"), idInput = $("studentId"), nameInput = $("studentName"),
  ageInput = $("studentAge"), genderSelect = $("studentGender"),
  submitButton = $("submitButton"), cancelButton = $("cancelButton"), tableBody = $("studentTableBody");
const inputs = [idInput, nameInput, ageInput, genderSelect];
let editingId = null;
let students = loadStudents();

function loadStudents() {
  const saved = localStorage.getItem(KEY);
  if (saved === null) {
    localStorage.setItem(KEY, JSON.stringify(defaults));
    return defaults;
  }
  try { return JSON.parse(saved); } catch { return defaults; }
}

const saveStudents = () => localStorage.setItem(KEY, JSON.stringify(students));

function renderTable() {
  tableBody.innerHTML = students.length ? "" :
    '<tr><td colspan="5" class="text-center text-muted">No students yet.</td></tr>';
  students.forEach((s) => {
    const row = tableBody.insertRow();
    [s.id, s.name, s.age, s.gender].forEach((text) => (row.insertCell().textContent = text));
    const cell = row.insertCell();
    cell.className = "actions";
    cell.append(button("bi-pencil-square", "Edit", () => startEdit(s.id)),
      button("bi-trash", "Delete", () => deleteStudent(s.id)));
  });
}

function button(icon, label, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn-success btn-sm";
  b.title = label;
  b.setAttribute("aria-label", label);
  b.innerHTML = `<i class="bi ${icon}"></i>`;
  b.addEventListener("click", onClick);
  return b;
}

function setError(input, message = "") {
  input.classList.toggle("is-invalid", message !== "");
  input.nextElementSibling.textContent = message;
}

function validateForm() {
  inputs.forEach((input) => setError(input));
  const id = idInput.value.trim(), age = ageInput.value.trim();
  const errors = [
    [idInput, !id ? "Student ID is required." :
      editingId === null && students.some((s) => s.id === id) ? "This Student ID already exists." : ""],
    [nameInput, nameInput.value.trim() ? "" : "Student Name is required."],
    [ageInput, age === "" || isNaN(age) ? "Age must be a valid number." : ""],
    [genderSelect, ["Male", "Female"].includes(genderSelect.value) ? "" : "Please select a gender."]
  ].filter(([, message]) => message);
  errors.forEach(([input, message]) => setError(input, message));
  return errors.length === 0;
}

function startEdit(id) {
  const s = students.find((item) => item.id === id);
  [idInput.value, nameInput.value, ageInput.value, genderSelect.value] = [s.id, s.name, s.age, s.gender];
  editingId = id;
  idInput.disabled = true;
  submitButton.textContent = "Update Student";
  cancelButton.classList.remove("d-none");
  nameInput.focus();
}

function deleteStudent(id) {
  if (!confirm("Delete student with ID " + id + "?")) return;
  students = students.filter((s) => s.id !== id);
  if (editingId === id) resetForm();
  saveStudents();
  renderTable();
}

function resetForm() {
  form.reset();
  inputs.forEach((input) => setError(input));
  editingId = null;
  idInput.disabled = false;
  submitButton.textContent = "Add Student";
  cancelButton.classList.add("d-none");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) return;
  const data = { name: nameInput.value.trim(), age: Number(ageInput.value.trim()), gender: genderSelect.value };
  if (editingId === null) students.push({ id: idInput.value.trim(), ...data });
  else Object.assign(students.find((s) => s.id === editingId), data);
  saveStudents();
  renderTable();
  resetForm();
});
cancelButton.addEventListener("click", resetForm);
renderTable();
