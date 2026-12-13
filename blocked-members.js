
document.addEventListener("DOMContentLoaded", function () {

    const blockedMembersList = document.getElementById(
        "blockedMembersList"
    );

    const blockedMembersMessage = document.getElementById(
        "blockedMembersMessage"
    );

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    function displayBlockedMembers() {

        blockedMembersList.innerHTML = "";

        if (!loggedInMember) {
            blockedMembersMessage.textContent =
                "Please log in to view your blocked members.";
            return;
        }

        const blocks = JSON.parse(
            localStorage.getItem("velorielleBlocks") || "[]"
        );

        const myBlocks = blocks.filter(function (block) {
            return String(block.blockerId) ===
                String(loggedInMember.id);
        });

        if (myBlocks.length === 0) {
            blockedMembersMessage.textContent =
                "You haven't blocked any members.";
            return;
        }

        blockedMembersMessage.textContent = "";

        myBlocks.forEach(function (block) {

            const card = document.createElement("div");
            card.className = "home-card";

            const username = document.createElement("h3");
            username.textContent = block.blockedUsername;

            const date = document.createElement("p");
            date.textContent = "Blocked on: " + block.date;

            const unblockButton = document.createElement("button");
            unblockButton.textContent = "Unblock Member";
            unblockButton.type = "button";

            unblockButton.addEventListener("click", function () {

                const updatedBlocks = JSON.parse(
                    localStorage.getItem("velorielleBlocks") || "[]"
                );

                const remainingBlocks = updatedBlocks.filter(
                    function (item) {
                        return String(item.id) !== String(block.id);
                    }
                );

                localStorage.setItem(
                    "velorielleBlocks",
                    JSON.stringify(remainingBlocks)
                );

                displayBlockedMembers();

                blockedMembersMessage.textContent =
                    "Member successfully unblocked.";
            });

            card.appendChild(username);
            card.appendChild(date);
            card.appendChild(unblockButton);

            blockedMembersList.appendChild(card);
        });
    }

    displayBlockedMembers();

});
