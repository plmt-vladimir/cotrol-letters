export function applyTheme(theme) {
    const html = document.documentElement;
    if (theme === "dark") {
      html.classList.add("theme-dark");
    } else {
      html.classList.remove("theme-dark");
    }
    localStorage.setItem("theme", theme);
  }
  
  export function loadTheme() {
    const saved = localStorage.getItem("theme") || "light";
    applyTheme(saved);
    return saved;
  }
  