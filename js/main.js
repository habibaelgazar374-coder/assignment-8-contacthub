var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var photoInput = document.getElementById("photoInput");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");

var searchInput = document.getElementById("searchInput");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");

var photoPreview = document.querySelector(".contact-photo-preview");
var modalTitle = document.getElementById("addContactModalLabel");
var contactModal = document.getElementById("addContactModal");

var colors = ["bg-primary", "bg-danger", "bg-success", "bg-warning", "bg-info"];

var contactList = [];

// check data inside localStorage if we have data
// get data ---> put it inside array

if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

displayData(contactList);

var allRegex = {
  regexName: /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF ]{2,49}$/,
  regexPhone: /^(\+20|0)1[0125][0-9]{8}$/,
  regexEmail: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  regexAddress: /^.{0,100}$/,
  regexNotes: /^[\s\S]{0,300}$/,
  regexImage: /^$|\.(png|jpg|jpeg|webp|gif|svg|bmp|ico|avif)$/i,
};

// check all inputs
function isAllInputsValid() {
  return (
    isContactInputsValid(allRegex.regexName, fullNameInput) &&
    isContactInputsValid(allRegex.regexPhone, phoneNumberInput) &&
    isContactInputsValid(allRegex.regexEmail, emailAddressInput) &&
    isContactInputsValid(allRegex.regexAddress, addressInput) &&
    isContactInputsValid(allRegex.regexNotes, notesInput) &&
    isContactInputsValid(allRegex.regexImage, photoInput)
  );
}

function addContact() {
  if (isAllInputsValid()) {
    var contact = {
      name: fullNameInput.value,
      phone: phoneNumberInput.value,
      email: emailAddressInput.value,
      address: addressInput.value,
      group: groupInput.value,
      notes: notesInput.value,
      image: photoInput.files.length > 0 ? photoInput.files[0].name : "",
      isFavorite: isFavoriteInput.checked,
      isEmergency: isEmergencyInput.checked,
      color: colors[contactList.length % colors.length],
    };

    // add contact inside array
    contactList.push(contact);

    // save data to localStorage
    saveData();

    // display data in html
    search();

    // close the modal
    bootstrap.Modal.getOrCreateInstance(contactModal).hide();

    // reset to all inputs
    resetToAllInputs();

    showSuccess("Added!", "Contact has been added successfully.");
  } else {
    showError();
  }
}

function saveData() {
  localStorage.setItem("contactList", JSON.stringify(contactList));
}

function showSuccess(title, text) {
  Swal.fire({
    title: title,
    text: text,
    timer: 1500,
    timerProgressBar: true,
    showConfirmButton: false,
    icon: "success",
  });
}

function showError() {
  Swal.fire({
    icon: "error",
    title: "Oops...",
    text: "Please check the highlighted fields.",
  });
}

function resetToAllInputs() {
  var inputs = [
    fullNameInput,
    phoneNumberInput,
    emailAddressInput,
    addressInput,
    notesInput,
    photoInput,
  ];

  for (var i = 0; i < inputs.length; i++) {
    inputs[i].value = "";
    inputs[i].classList.remove("is-valid", "is-invalid");
    inputs[i].nextElementSibling.classList.replace("d-block", "d-none");
  }

  groupInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;
  photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
}

// when click on Add Contact button
function openAddModal() {
  resetToAllInputs();

  modalTitle.innerHTML = "Add New Contact";
  updateBtn.classList.add("d-none");
  saveBtn.classList.remove("d-none");
}

function previewPhoto() {
  if (
    isContactInputsValid(allRegex.regexImage, photoInput) &&
    photoInput.files.length > 0
  ) {
    photoPreview.innerHTML = `<img src="./images/${photoInput.files[0].name}" alt="..." />`;
  }
}

// first letter from the first two words
function getInitials(name) {
  var words = name.trim().split(/\s+/);
  var initials = words[0].charAt(0);

  if (words.length > 1) {
    initials += words[1].charAt(0);
  }

  return initials.toUpperCase();
}

function getAvatar(contact) {
  if (contact.image !== "") {
    return `<img src="./images/${contact.image}" alt="..." />`;
  }

  return getInitials(contact.name);
}

function displayData(contacts) {
  displaySidebar();

  if (contacts.length === 0) {
    document.getElementById("rowData").innerHTML = `
      <div class="col-12">
        <p class="alert alert-danger text-center">No contacts found</p>
      </div>
    `;

    return; // Early Return Pattern
  }

  var cartona = "";

  for (var i = 0; i < contacts.length; i++) {
    var index = contacts.length < contactList.length ? contacts[i].oldIndex : i;

    cartona += `
      <div class="col-md-6">
        <div class="contact-card h-100">
          <div class="contact-header">
            <div class="contact-avatar ${contacts[i].color} ${contacts[i].isFavorite ? "favorite" : ""} ${contacts[i].isEmergency ? "emergency" : ""}">
              ${getAvatar(contacts[i])}
            </div>
            <div class="contact-info">
              <h4>${contacts[i].name}</h4>
            </div>
          </div>

          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${contacts[i].phone}</span>
            </div>
            <div class="contact-detail email ${contacts[i].email === "" ? "d-none" : ""}">
              <i class="fas fa-envelope"></i>
              <span>${contacts[i].email}</span>
            </div>
            <div class="contact-detail address ${contacts[i].address === "" ? "d-none" : ""}">
              <i class="fas fa-map-marker-alt"></i>
              <span>${contacts[i].address}</span>
            </div>
          </div>

          <div class="contact-tags">
            <span class="tag text-capitalize ${contacts[i].group} ${contacts[i].group === "" ? "d-none" : ""}">${contacts[i].group}</span>
            <span class="tag emergency ${contacts[i].isEmergency ? "" : "d-none"}">
              <i class="fas fa-heartbeat"></i> Emergency
            </span>
          </div>

          <div class="contact-actions">
            <a href="tel:${contacts[i].phone}" class="contact-action call text-decoration-none" title="Call">
              <i class="fas fa-phone"></i>
            </a>
            <a href="mailto:${contacts[i].email}" class="contact-action email text-decoration-none ${contacts[i].email === "" ? "d-none" : ""}" title="Email">
              <i class="fas fa-envelope"></i>
            </a>
            <button onclick="toggleFavorite(${index})" class="contact-action favorite ${contacts[i].isFavorite ? "active" : ""}" title="Favorite">
              <i class="${contacts[i].isFavorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button onclick="toggleEmergency(${index})" class="contact-action emergency ${contacts[i].isEmergency ? "active" : ""}" title="Emergency">
              <i class="${contacts[i].isEmergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button onclick="setDataToInputs(${index})" class="contact-action" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button onclick="deleteContact(${index})" class="contact-action delete" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("rowData").innerHTML = cartona;
}

// favorites list, emergency list and counters
function displaySidebar() {
  var favoritesCartona = "";
  var emergencyCartona = "";
  var favoritesCount = 0;
  var emergencyCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].isFavorite) {
      favoritesCartona += getSidebarCard(contactList[i], "favorites-call");
      favoritesCount++;
    }

    if (contactList[i].isEmergency) {
      emergencyCartona += getSidebarCard(contactList[i], "emergency-call");
      emergencyCount++;
    }
  }

  document.getElementById("favoritesList").innerHTML =
    favoritesCartona || `<p class="empty-state">No favorites yet</p>`;
  document.getElementById("emergencyList").innerHTML =
    emergencyCartona || `<p class="empty-state">No emergency contacts</p>`;

  document.getElementById("totalContacts").innerHTML = contactList.length;
  document.getElementById("contactsCount").innerHTML = contactList.length;
  document.getElementById("favoritesCount").innerHTML = favoritesCount;
  document.getElementById("emergencyCount").innerHTML = emergencyCount;
}

function getSidebarCard(contact, btnClass) {
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar ${contact.color}">
        ${getAvatar(contact)}
      </div>
      <div class="sidebar-contact-info">
        <h5>${contact.name}</h5>
        <p>${contact.phone}</p>
      </div>
      <a href="tel:${contact.phone}" class="sidebar-call-btn ${btnClass} text-decoration-none">
        <i class="fas fa-phone"></i>
      </a>
    </div>
  `;
}

function toggleFavorite(index) {
  contactList[index].isFavorite = !contactList[index].isFavorite;
  saveData();
  search();
}

function toggleEmergency(index) {
  contactList[index].isEmergency = !contactList[index].isEmergency;
  saveData();
  search();
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete this contact? This action cannot be undone.",
    icon: "warning",

    showCancelButton: true,
    confirmButtonColor: "#C62222",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);

      // save data to localStorage after delete
      saveData();

      // display data in html after delete
      search();

      showSuccess("Deleted!", "Contact has been deleted.");
    }
  });
}

// Search:

function search() {
  var searchValue = searchInput.value.toLowerCase();

  var filteredContacts = [];

  for (var i = 0; i < contactList.length; i++) {
    if (
      contactList[i].name.toLowerCase().includes(searchValue) ||
      contactList[i].phone.includes(searchValue) ||
      contactList[i].email.toLowerCase().includes(searchValue)
    ) {
      // add property to object before adding it to the array (oldIndex)
      contactList[i].oldIndex = i;

      filteredContacts.push(contactList[i]);
    }
  }

  displayData(filteredContacts);
}

var updatedIndex = 0;

function setDataToInputs(index) {
  resetToAllInputs();

  updatedIndex = index;

  fullNameInput.value = contactList[index].name;
  phoneNumberInput.value = contactList[index].phone;
  emailAddressInput.value = contactList[index].email;
  addressInput.value = contactList[index].address;
  groupInput.value = contactList[index].group;
  notesInput.value = contactList[index].notes;
  isFavoriteInput.checked = contactList[index].isFavorite;
  isEmergencyInput.checked = contactList[index].isEmergency;

  if (contactList[index].image !== "") {
    photoPreview.innerHTML = getAvatar(contactList[index]);
  }

  // hide save button and show update button
  modalTitle.innerHTML = "Edit Contact";
  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  bootstrap.Modal.getOrCreateInstance(contactModal).show();
}

function updateContact() {
  if (isAllInputsValid()) {
    contactList[updatedIndex].name = fullNameInput.value;
    contactList[updatedIndex].phone = phoneNumberInput.value;
    contactList[updatedIndex].email = emailAddressInput.value;
    contactList[updatedIndex].address = addressInput.value;
    contactList[updatedIndex].group = groupInput.value;
    contactList[updatedIndex].notes = notesInput.value;
    contactList[updatedIndex].isFavorite = isFavoriteInput.checked;
    contactList[updatedIndex].isEmergency = isEmergencyInput.checked;

    if (photoInput.files.length > 0) {
      contactList[updatedIndex].image = photoInput.files[0].name;
    }

    // save data to localStorage after update
    saveData();

    // display data in html after update
    search();

    bootstrap.Modal.getOrCreateInstance(contactModal).hide();

    resetToAllInputs();

    showSuccess("Updated!", "Contact has been updated successfully.");
  } else {
    showError();
  }
}

function isContactInputsValid(regex, contactInput) {
  // Condition --- Check regex --->
  if (regex.test(contactInput.value)) {
    contactInput.classList.remove("is-invalid");
    contactInput.classList.add("is-valid");

    contactInput.nextElementSibling.classList.replace("d-block", "d-none");

    return true;
  } else {
    contactInput.classList.add("is-invalid");
    contactInput.classList.remove("is-valid");

    contactInput.nextElementSibling.classList.replace("d-none", "d-block");

    return false;
  }
}