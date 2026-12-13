
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("loginForm");
    const message = document.getElementById("loginMessage");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const username = document.getElementById("username").value.trim();

        const members = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        const member = members.find(function (item) {
            return item.username.toLowerCase() === username.toLowerCase();
        });

        if (!member) {
            message.textContent = "No account was found with that username.";
            return;
        }

        localStorage.setItem(
            "selectedMember",
            JSON.stringify(member)
        );
localStorage.setItem(
    "loggedInMember",
    JSON.stringify(member)
);
        message.textContent = "Welcome back, " + member.username + "!";

        window.location.href = "members.html";

    });

});
