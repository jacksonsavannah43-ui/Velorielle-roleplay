
document.addEventListener("DOMContentLoaded", function () {

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const follows = JSON.parse(
        localStorage.getItem("velorielleFollows") || "[]"
    );

    const followingList = document.getElementById("followingList");
    const followersList = document.getElementById("followersList");

    if (!loggedInMember) {

        followingList.textContent =
            "Please log in to see your connections.";

        followersList.textContent =
            "Please log in to see your connections.";

        return;
    }

    // DISPLAY MEMBER CARDS

    function displayMembers(container, connections, memberField) {

        container.innerHTML = "";

        if (connections.length === 0) {

            container.textContent = "No members to display yet.";
            return;
        }

        connections.forEach(function (connection) {

            const connectedMember = members.find(function (item) {
                return String(item.id) ===
                    String(connection[memberField]);
            });

            if (!connectedMember) return;

            const card = document.createElement("div");
            card.className = "home-card";

            const username = document.createElement("h3");

            username.textContent = connectedMember.username;

            const profileButton = document.createElement("button");

            profileButton.textContent = "View Profile";

            profileButton.addEventListener("click", function () {

                localStorage.setItem(
                    "selectedMember",
                    JSON.stringify(connectedMember)
                );

                window.location.href = "member-profile.html";

            });

            card.appendChild(username);
            card.appendChild(profileButton);

            container.appendChild(card);

        });

        if (container.innerHTML === "") {
            container.textContent = "No members to display yet.";
        }
    }

    // MEMBERS YOU FOLLOW

    const following = follows.filter(function (follow) {
        return String(follow.followerId) ===
            String(loggedInMember.id);
    });

    displayMembers(
        followingList,
        following,
        "followedId"
    );

    // MEMBERS FOLLOWING YOU

    const followers = follows.filter(function (follow) {
        return String(follow.followedId) ===
            String(loggedInMember.id);
    });

    displayMembers(
        followersList,
        followers,
        "followerId"
    );

});
