(function() {
    try {
        var saved = localStorage.getItem("xpplg1:theme");
        if (saved !== "light" && saved !== "dark") {
            saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.setAttribute("data-theme", saved);
    } catch (error) {}
})();

(function() {
    try {
        var loggedIn = sessionStorage.getItem("xpplg1:session") === "1";
        document.documentElement.classList.toggle("auth-in", loggedIn);
        document.documentElement.classList.toggle("auth-out", !loggedIn);
    } catch (error) {
        document.documentElement.classList.add("auth-out");
    }
})();