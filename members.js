
document.addEventListener("DOMContentLoaded", function () {

    const memberList = document.getElementById("memberList");
    const memberSearch = document.getElementById("memberSearch");

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const isOwner = loggedInMember &&
        loggedInMember.username.toLowerCase() === 'savy "owner"';

    function displayMembers(search = "") {

        const members = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        memberList.innerHTML = "";

        const filteredMembers = members.filter(function (member) {
            return member.username.toLowerCase().includes(search.toLowerCase());
        });

        if (filteredMembers.length === 0) {
            memberList.textContent = "No members found.";
            return;
        }

        filteredMembers.forEach(function (member) {

            const card = document.createElement("div");
            card.className = "home-card";

            const username = document.createElement("h3");
            const profileLink = document.createElement("a");

            profileLink.textContent = member.username;
            profileLink.href = "member-profile.html";
            profileLink.style.color = "#D4AF65";

            profileLink.addEventListener("click", function () {
                localStorage.setItem(
                    "selectedMember",
                    JSON.stringify(member)
                );
            });

            username.appendChild(profileLink);

            const joinDate = document.createElement("p");
            joinDate.textContent = "Joined: " + member.joinDate;

            const status = document.createElement("p");
            status.textContent = "Status: " + (member.status || "Offline");
const description = document.createElement("p");
description.textContent =
    member.description || "No description added yet.";
            card.appendChild(username);
            card.appendChild(joinDate);
            card.appendChild(status);
            card.appendChild(description);
            // Only the website owner sees this button
            if (isOwner) {

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete Account";
                deleteButton.type = "button";

                deleteButton.addEventListener("click", function () {

                    const confirmation = document.createElement("p");
                    confirmation.textContent =
                        "Delete " + member.username + "'s account?";

                    const yesButton = document.createElement("button");
                    yesButton.textContent = "Yes, Delete";
                    yesButton.type = "button";

                    const cancelButton = document.createElement("button");
                    cancelButton.textContent = "Cancel";
                    cancelButton.type = "button";

                    yesButton.addEventListener("click", function () {

                        const updatedMembers = JSON.parse(
                            localStorage.getItem("velorielleMembers") || "[]"
                        ).filter(function (item) {
                            return String(item.id) !== String(member.id);
                        });

                        localStorage.setItem(
                            "velorielleMembers",
                            JSON.stringify(updatedMembers)
                        );

                        const characters = JSON.parse(
                            localStorage.getItem("velorielleCharacters") || "[]"
                        ).filter(function (character) {
                            return String(character.memberId) !== String(member.id);
                        });

                        localStorage.setItem(
                            "velorielleCharacters",
                            JSON.stringify(characters)
                        );

                        displayMembers(memberSearch.value);

                    });

                    cancelButton.addEventListener("click", function () {
                        confirmation.remove();
                        yesButton.remove();
                        cancelButton.remove();
                        deleteButton.style.display = "inline-block";
                    });

                    deleteButton.style.display = "none";

                    card.appendChild(confirmation);
                    card.appendChild(yesButton);
                    card.appendChild(cancelButton);

                });

                card.appendChild(deleteButton);
            }

            memberList.appendChild(card);

        });
    }

    memberSearch.addEventListener("input", function () {
        displayMembers(memberSearch.value);
    });

    displayMembers();

});
