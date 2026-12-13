
document.addEventListener("DOMContentLoaded", function () {

    const logoutButton = document.getElementById("logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", function (event) {

        event.preventDefault();

        localStorage.removeItem("loggedInMember");
        localStorage.removeItem("selectedMember");
        localStorage.removeItem("selectedCharacter");
        localStorage.removeItem("selectedConversation");

        window.location.href = "index.html";

    });

});
