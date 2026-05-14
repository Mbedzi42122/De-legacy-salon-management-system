const hero = document.querySelector(".hero");
const dots = document.querySelectorAll(".dot");

const backgrounds = [
    "img/Background1.png",
    "img/Background2.png",
    "img/Background3.png"
];

let index = 0;

function changeBackground() {
    index++;
    if (index >= backgrounds.length) {
        index = 0;
    }
    hero.style.backgroundImage = `url(${backgrounds[index]})`;
    dots.forEach(dot => dot.classList.remove("active"));
    dots[index].classList.add("active");
}

setInterval(changeBackground, 20000);


// ── Login modal ───────────────────────────────────────────
const loginBtn = document.getElementById("loginBtn");
const modal    = document.getElementById("loginModal");

function openLogin() {
    document.getElementById("loginModal").style.display = "block";
}

loginBtn.addEventListener("click", function (e) {
    e.preventDefault();
    modal.style.display = "block";
});

window.addEventListener("click", function (e) {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});


// ── Register modal ────────────────────────────────────────
const signupModal = document.getElementById("signupModal");
const openSignup  = document.getElementById("openSignup");
const backToLogin = document.getElementById("backToLogin");

openSignup.addEventListener("click", function (e) {
    e.preventDefault();
    modal.style.display       = "none";
    signupModal.style.display = "block";
});

backToLogin.addEventListener("click", function (e) {
    e.preventDefault();
    signupModal.style.display = "none";
    modal.style.display       = "block";
});

window.addEventListener("click", function (e) {
    if (e.target === signupModal) {
        signupModal.style.display = "none";
    }
});


// ── Register form client-side validation ─────────────────
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (e) {

    const nameInput     = registerForm.querySelector('[name="name"]');
    const passwordInput = registerForm.querySelector('[name="password"]');
    const confirmInput  = registerForm.querySelector('[name="confirm_password"]');

    const name     = nameInput.value.trim();
    const password = passwordInput.value;
    const confirm  = confirmInput.value;

    // Remove any previous JS error message
    const existing = registerForm.querySelector(".js-error");
    if (existing) existing.remove();

    // Letters and spaces only (no digits or special characters)
    const nameRegex = /^[A-Za-z\s]+$/;

    let msg = "";

    if (!nameRegex.test(name)) {
        msg = "Name must contain letters only — no numbers or special characters.";
    } else if (password.length < 8) {
        msg = "Password must be at least 8 characters long.";
    } else if (password !== confirm) {
        msg = "Passwords do not match.";
    }

    if (msg) {
        e.preventDefault(); // block submission

        const p = document.createElement("p");
        p.className   = "js-error";
        p.style.color      = "red";
        p.style.fontSize   = "14px";
        p.style.marginBottom = "8px";
        p.textContent = msg;

        // Insert at the top of the form
        registerForm.insertBefore(p, registerForm.firstChild);
    }
});