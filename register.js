
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("registerForm");
    const message = document.getElementById("registerMessage");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        message.textContent = "";

        if (username.length < 3) {
            message.textContent = "Your username must be at least 3 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Your passwords do not match.";
            return;
        }

        let members = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        const usernameTaken = members.some(function (member) {
            return member.username.toLowerCase() === username.toLowerCase();
        });

        if (usernameTaken) {
            message.textContent = "That username is already taken.";
            return;
        }

        const newMember = {
            id: Date.now(),
            username: username,
            email: email,
            joinDate: new Date().toLocaleDateString(),
            status: "Offline"
        };

        members.push(newMember);

        localStorage.setItem(
            "velorielleMembers",
            JSON.stringify(members)
        );

        localStorage.setItem(
            "selectedMember",
            JSON.stringify(newMember)
        );
localStorage.setItem(
    "loggedInMember",
    JSON.stringify(newMember)
);
        message.textContent = "Welcome to Velorielle, " + username + "!";

        form.reset();

        window.location.href = "members.html";

    });

});

