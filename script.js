// DOM variables
const toggle = document.getElementById("darkmode-toggle");
const navToggle = document.getElementById("navToggleBtn");
const sidebarToggle = document.getElementById("checkbox-active");
const navBar = document.getElementById("NavBar");
const root = document.documentElement;

// local storage keys for state / data
const STORAGE_KEY = "theme";
const NAV_KEY = "navState";

// system preference
const prefersDarkTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;

// function to show toast takes two arguments
function showToast(message, type = 'toast-success') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.classList.add('toast', type);
    toast.innerHTML = `<i class="material-icons-round info-icon" aria-hidden="true">info</i> ${message}`
    toastContainer.appendChild(toast);
    void toast.offsetWidth;
    toast.classList.add('slide-in');
    setTimeout(() => {
        toast.classList.remove('slide-in');
        toast.classList.add('slide-out');
        toast.addEventListener('transitionend', () => toast.remove());
    }, 3500);
}

const getValue = () => window.innerWidth < 1024 ? 30 : 70;

function destroyParticles() {
    if (window.tsParticles && tsParticles.domItem(0)) tsParticles.domItem(0).destroy();
}

function loadParticles(theme) {
    const color = theme === "light" ? "#0000ff" : "#fff";
    destroyParticles();
    tsParticles.load("tsparticles", {
        background: { color: { value: "transparent" } },
        fpsLimit: getValue(),
        interactivity: {
            events: { onHover: { enable: true, mode: "repulse" }, onClick: { enable: false } },
            modes: { repulse: { distance: 100 }, push: { quantity: 4 } }
        },
        particles: {
            color: { value: color },
            links: { enable: true, color: color, distance: 150, opacity: 0.3, width: 1 },
            move: { enable: true, speed: 0.5, outModes: { default: "bounce" } },
            number: { value: getValue() },
            opacity: { value: 0.7 },
            shape: { type: "circle" },
            size: { value: { min: 1, max: 3 } }
        }
    });
}

function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
    toggle.checked = theme === "light";
    loadParticles(theme);
}

const savedTheme = localStorage.getItem(STORAGE_KEY);
if (savedTheme) {
    setTheme(savedTheme) 
} else {
    setTheme(prefersDarkTheme ? "dark" : "light"); 
}

toggle.addEventListener("change", () => {
    setTheme(toggle.checked ? "light" : "dark");
    showToast(`Theme changed to ${toggle.checked ? "Light" : "Dark"}`);
});

sidebarToggle.addEventListener("change", () => {
    navBar.classList.toggle("active", sidebarToggle.checked);
});

const savedNavState = localStorage.getItem(NAV_KEY);
if (savedNavState === "open") {
    navBar.classList.add('checked');
    navToggle.classList.add('transformed');
}

navToggle.addEventListener('click', () => {
    navBar.classList.toggle('checked');
    navToggle.classList.toggle('transformed');
    localStorage.setItem(NAV_KEY, navBar.classList.contains('checked') ? "open" : "closed");
});

let resizeTimeout;

window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    loadParticles(root.getAttribute("data-theme"));
  }, 200);
});

const observents = document.querySelectorAll(".card, .flex-head");

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
        entry.target.classList.remove("unfade-down");
        entry.target.classList.add("fade-up-visible");
    } else {
        entry.target.classList.remove("fade-up-visible");
        entry.target.classList.add("unfade-down");
    }
  });
}, { 
  threshold: 0.2
});

observents.forEach(each => observer.observe(each));


// Form Submission Reset Function
document.getElementById("reset").addEventListener('click', () => {
   showToast("All Fields Cleared.")
});

// Form Submission Function
document.getElementById("contact-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const form = this;
    let empty = false;
    form.querySelectorAll("input:not([type=submit]):not([type=button]), textarea").forEach(field => {
        if (!field.value.trim()) empty = true;
    });
    if (empty) return showToast("Please fill all fields!", "toast-alert");
    document.body.style.cursor = 'progress';
    fetch("https://formspree.io/f/xanpoaep", {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
    }).then(res => {
        if (res.ok) {
            showToast("Message Sent Successfully");
            form.reset();
        } else showToast("Failed to send message","toast-failed");
    }).finally(() => document.body.style.cursor = '');
});
