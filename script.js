
// =================================
// NOTES MANAGEMENT APPLICATION
// =================================

// Get HTML Elements
const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteDescription = document.getElementById("noteDescription");
const noteCategory = document.getElementById("noteCategory");

const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");

const totalNotes = document.getElementById("totalNotes");
const studyNotes = document.getElementById("studyNotes");
const personalNotes = document.getElementById("personalNotes");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formHeading = document.getElementById("formHeading");

const themeBtn = document.getElementById("themeBtn");

// Load notes from Local Storage
let notes = JSON.parse(localStorage.getItem("myNotes")) || [];

let editId = null;
let currentFilter = "All";


// =================================
// SAVE NOTES TO LOCAL STORAGE
// =================================

function saveToStorage() {

    localStorage.setItem("myNotes", JSON.stringify(notes));

}


// =================================
// CREATE AND UPDATE NOTES
// =================================

noteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = noteTitle.value.trim();
    const description = noteDescription.value.trim();
    const category = noteCategory.value;

    if (!title || !description) {
        alert("Please fill in all fields!");
        return;
    }

    if (editId !== null) {

        // Update existing note
        const note = notes.find(n => n.id === editId);

        if (note) {
            note.title = title;
            note.description = description;
            note.category = category;
        }

        editId = null;

        saveBtn.textContent = "+ Add Note";
        formHeading.textContent = "Create New Note";
        cancelBtn.hidden = true;

    } else {

        // Create new note
        const newNote = {

            id: Date.now(),

            title: title,

            description: description,

            category: category,

            date: new Date().toLocaleString()

        };

        notes.unshift(newNote);

    }

    saveToStorage();

    noteForm.reset();

    displayNotes();

});


// =================================
// DISPLAY NOTES
// =================================

function displayNotes() {

    notesContainer.replaceChildren();

    // Search notes
    const searchText = searchInput.value.toLowerCase().trim();

    const filteredNotes = notes.filter(note => {

        const matchesSearch =
            note.title.toLowerCase().includes(searchText) ||
            note.description.toLowerCase().includes(searchText);

        const matchesCategory =
            currentFilter === "All" ||
            note.category === currentFilter;

        return matchesSearch && matchesCategory;

    });

    if (filteredNotes.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = notes.length === 0
            ? "No notes yet. Create your first note!"
            : "No matching notes found.";

        notesContainer.appendChild(message);

    }

    filteredNotes.forEach(note => {

        const card = document.createElement("div");
        card.className = "note-card";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const category = document.createElement("span");
        category.className = "note-category";
        category.textContent = note.category;

        const description = document.createElement("p");
        description.textContent = note.description;

        const date = document.createElement("div");
        date.className = "note-date";
        date.textContent = "Created: " + note.date;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editNote(note.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteNote(note.id);
        });

        actions.append(editButton, deleteButton);

        card.append(
            title,
            category,
            description,
            date,
            actions
        );

        notesContainer.appendChild(card);

    });

    updateStatistics();

}


// =================================
// EDIT NOTES
// =================================

function editNote(id) {

    const note = notes.find(n => n.id === id);

    if (!note) return;

    noteTitle.value = note.title;

    noteDescription.value = note.description;

    noteCategory.value = note.category;

    editId = id;

    saveBtn.textContent = "Update Note";

    formHeading.textContent = "Edit Your Note";

    cancelBtn.hidden = false;

    // Scroll to form
    document.getElementById("categories").scrollIntoView({
        behavior: "smooth"
    });

}


// =================================
// CANCEL EDIT
// =================================

cancelBtn.addEventListener("click", function() {

    editId = null;

    noteForm.reset();

    saveBtn.textContent = "+ Add Note";

    formHeading.textContent = "Create New Note";

    cancelBtn.hidden = true;

});


// =================================
// DELETE NOTES
// =================================

function deleteNote(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this note?"
    );

    if (confirmDelete) {

        notes = notes.filter(note => note.id !== id);

        if (editId === id) {

            editId = null;
            noteForm.reset();

            saveBtn.textContent = "+ Add Note";
            formHeading.textContent = "Create New Note";
            cancelBtn.hidden = true;

        }

        saveToStorage();

        displayNotes();

    }

}


// =================================
// SEARCH NOTES
// =================================

searchInput.addEventListener("input", function() {

    displayNotes();

});


// =================================
// FILTER NOTES BY CATEGORY
// =================================

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        displayNotes();

    });

});


// =================================
// UPDATE DASHBOARD STATISTICS
// =================================

function updateStatistics() {

    totalNotes.textContent = notes.length;

    studyNotes.textContent = notes.filter(
        note => note.category === "Study"
    ).length;

    personalNotes.textContent = notes.filter(
        note => note.category === "Personal"
    ).length;

}


// =================================
// DARK AND LIGHT MODE
// =================================

let savedTheme = localStorage.getItem("notesTheme");

if (savedTheme === "light") {

    document.body.classList.add("light-mode");

}

function updateThemeButton() {

    themeBtn.textContent =
        document.body.classList.contains("light-mode")
        ? "🌙 Dark Mode"
        : "☀️ Light Mode";

}

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("light-mode");

    const theme = document.body.classList.contains("light-mode")
        ? "light"
        : "dark";

    localStorage.setItem("notesTheme", theme);

    updateThemeButton();

});


// =================================
// INITIALIZE APPLICATION
// =================================

updateThemeButton();

displayNotes();
