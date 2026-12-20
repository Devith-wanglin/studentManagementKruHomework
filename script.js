// ============================================================
// Student Management - simple JavaScript
// Data is kept in localStorage so it stays after a page refresh.
// ============================================================

// ---------- 1. Data ----------

var STORAGE_KEY = "students";

// The two sample students from the example UI.
var defaultStudents = [
  { id: "1", name: "sok", age: 20, gender: "Male" },
  { id: "2", name: "maly", age: 25, gender: "Female" }
];

var students = loadStudents();

// null  = the form is adding a new student
// value = the id of the student the form is editing
var editingId = null;

// ---------- 2. Get the HTML elements ----------

var form = document.getElementById("studentForm");
var idInput = document.getElementById("studentId");
var nameInput = document.getElementById("studentName");
var ageInput = document.getElementById("studentAge");
var genderSelect = document.getElementById("studentGender");
var submitButton = document.getElementById("submitButton");
var cancelButton = document.getElementById("cancelButton");
var tableBody = document.getElementById("studentTableBody");

// ---------- 3. Save and load (localStorage) ----------

function loadStudents() {
  var savedText = localStorage.getItem(STORAGE_KEY);

  // Nothing saved yet -> use the sample students.
  if (savedText === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStudents));
    return defaultStudents;
  }

  // If the saved text is broken, fall back to the sample students.
  try {
    return JSON.parse(savedText);
  } catch (error) {
    return defaultStudents;
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

// ---------- 4. Show the students in the table ----------

function renderTable() {
  tableBody.innerHTML = ""; // remove the old rows

  if (students.length === 0) {
    var emptyRow = document.createElement("tr");
    var emptyCell = document.createElement("td");
    emptyCell.colSpan = 5;
    emptyCell.className = "text-center text-muted";
    emptyCell.textContent = "No students yet.";
    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);
    return;
  }

  students.forEach(function (student) {
    var row = document.createElement("tr");

    addCell(row, student.id);
    addCell(row, student.name);
    addCell(row, student.age);
    addCell(row, student.gender);

    // Last cell: the Edit and Delete buttons.
    var actionCell = document.createElement("td");
    actionCell.className = "actions";
    actionCell.appendChild(createActionButton("bi-pencil-square", "Edit", student.id));
    actionCell.appendChild(createActionButton("bi-trash", "Delete", student.id));
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });
}

// Adds one <td> with text to a row.
function addCell(row, text) {
  var cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

// Creates a small green icon button.
function createActionButton(iconName, label, studentId) {
  var button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-success btn-sm";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.innerHTML = '<i class="bi ' + iconName + '"></i>';

  if (label === "Edit") {
    button.addEventListener("click", function () {
      startEdit(studentId);
    });
  } else {
    button.addEventListener("click", function () {
      deleteStudent(studentId);
    });
  }

  return button;
}

// ---------- 5. Check the form (validation) ----------

function showError(input, message) {
  input.classList.add("is-invalid");
  input.nextElementSibling.textContent = message;
}

function clearError(input) {
  input.classList.remove("is-invalid");
  input.nextElementSibling.textContent = "";
}

function isDuplicateId(id) {
  return students.some(function (student) {
    return student.id === id;
  });
}

function validateForm() {
  clearError(idInput);
  clearError(nameInput);
  clearError(ageInput);
  clearError(genderSelect);

  var isValid = true;

  // Student ID: required and must be unique.
  if (idInput.value.trim() === "") {
    showError(idInput, "Student ID is required.");
    isValid = false;
  } else if (editingId === null && isDuplicateId(idInput.value.trim())) {
    showError(idInput, "This Student ID already exists.");
    isValid = false;
  }

  // Student Name: required.
  if (nameInput.value.trim() === "") {
    showError(nameInput, "Student Name is required.");
    isValid = false;
  }

  // Age: required and must be a number.
  var ageText = ageInput.value.trim();
  if (ageText === "" || isNaN(ageText)) {
    showError(ageInput, "Age must be a valid number.");
    isValid = false;
  }

  // Gender: must be Male or Female.
  var gender = genderSelect.value;
  if (gender !== "Male" && gender !== "Female") {
    showError(genderSelect, "Please select a gender.");
    isValid = false;
  }

  return isValid;
}

// ---------- 6. Add, update and delete ----------

function addStudent() {
  var newStudent = {
    id: idInput.value.trim(),
    name: nameInput.value.trim(),
    age: Number(ageInput.value.trim()),
    gender: genderSelect.value
  };

  students.push(newStudent);
}

function updateStudent() {
  students.forEach(function (student) {
    if (student.id === editingId) {
      student.name = nameInput.value.trim();
      student.age = Number(ageInput.value.trim());
      student.gender = genderSelect.value;
    }
  });
}

// Puts the student's data into the form so it can be edited.
function startEdit(studentId) {
  var student = students.find(function (item) {
    return item.id === studentId;
  });

  idInput.value = student.id;
  nameInput.value = student.name;
  ageInput.value = student.age;
  genderSelect.value = student.gender;

  editingId = studentId;
  idInput.disabled = true; // the ID is the key, so it cannot be changed
  submitButton.textContent = "Update Student";
  cancelButton.classList.remove("d-none");

  nameInput.focus();
}

function deleteStudent(studentId) {
  var confirmed = confirm("Delete student with ID " + studentId + "?");
  if (confirmed === false) {
    return;
  }

  students = students.filter(function (student) {
    return student.id !== studentId;
  });

  // If we were editing this student, leave edit mode.
  if (editingId === studentId) {
    resetForm();
  }

  saveStudents();
  renderTable();
}

// Clears the form and returns to "Add Student" mode.
function resetForm() {
  form.reset();
  clearError(idInput);
  clearError(nameInput);
  clearError(ageInput);
  clearError(genderSelect);

  editingId = null;
  idInput.disabled = false;
  submitButton.textContent = "Add Student";
  cancelButton.classList.add("d-none");
}

// ---------- 7. Events ----------

form.addEventListener("submit", function (event) {
  event.preventDefault(); // do not reload the page

  if (validateForm() === false) {
    return;
  }

  if (editingId === null) {
    addStudent();
  } else {
    updateStudent();
  }

  saveStudents();
  renderTable();
  resetForm();
});

cancelButton.addEventListener("click", function () {
  resetForm();
});

// ---------- 8. Start ----------

renderTable();
