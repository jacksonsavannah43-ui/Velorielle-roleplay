
document.addEventListener("DOMContentLoaded", function () {

    const createButton = document.getElementById("createRoleplayButton");
    const cancelButton = document.getElementById("cancelRoleplayButton");
    const form = document.getElementById("createRoleplayForm");
    const message = document.getElementById("roleplayFormMessage");
    const roleplayList = document.getElementById("privateRoleplayList");

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    // CHECK BLOCK STATUS

    function isBlocked(memberId) {

        const blocks = JSON.parse(
            localStorage.getItem("velorielleBlocks") || "[]"
        );

        return blocks.some(function (block) {

            return (
                (
                    String(block.blockerId) === String(loggedInMember.id) &&
                    String(block.blockedId) === String(memberId)
                ) ||
                (
                    String(block.blockerId) === String(memberId) &&
                    String(block.blockedId) === String(loggedInMember.id)
                )
            );

        });
    }

    // SAVE A NOTIFICATION

    function addNotification(memberId, title, notificationMessage) {

        const notifications = JSON.parse(
            localStorage.getItem("velorielleNotifications") || "[]"
        );

        notifications.push({
            id: Date.now() + Math.random(),
            memberId: memberId,
            title: title,
            message: notificationMessage,
            date: new Date().toLocaleString(),
            read: false
        });

        localStorage.setItem(
            "velorielleNotifications",
            JSON.stringify(notifications)
        );
    }

    // OPEN CREATION FORM

    createButton.addEventListener("click", function () {

        if (!loggedInMember) {
            message.textContent = "Please log in first.";
            return;
        }

        form.style.display = "block";
        createButton.style.display = "none";
    });

    // CLOSE CREATION FORM

    cancelButton.addEventListener("click", function () {

        form.style.display = "none";
        createButton.style.display = "inline-block";
        form.reset();
        message.textContent = "";
    });

    // LOAD ROLEPLAYS

    function loadRoleplays() {

        const roleplays = JSON.parse(
            localStorage.getItem("veloriellePrivateRoleplays") || "[]"
        );

        roleplayList.innerHTML = "";

        if (!loggedInMember) {
            roleplayList.textContent =
                "Please log in to view your private roleplays.";
            return;
        }

        const memberRoleplays = roleplays.filter(function (roleplay) {

            return (
                String(roleplay.creatorId) === String(loggedInMember.id) ||
                String(roleplay.partnerId) === String(loggedInMember.id)
            );

        });

        if (memberRoleplays.length === 0) {
            roleplayList.textContent =
                "You haven't joined any private roleplays yet.";
            return;
        }

        memberRoleplays.forEach(function (roleplay) {

            const card = document.createElement("div");
            card.className = "home-card";

            const isCreator =
                String(roleplay.creatorId) === String(loggedInMember.id);

            const otherMemberId = isCreator
                ? roleplay.partnerId
                : roleplay.creatorId;

            // HIDE ROLEPLAYS BETWEEN BLOCKED MEMBERS

            if (isBlocked(otherMemberId)) {
                return;
            }

            const invitationStatus = roleplay.status || "accepted";

            const title = document.createElement("h3");
            title.textContent = roleplay.title;

            const partner = document.createElement("p");

            if (isCreator) {
                partner.textContent =
                    "Invited: " + roleplay.partnerUsername;
            } else {
                partner.textContent =
                    "Created by: " + roleplay.creatorUsername;
            }

            card.appendChild(title);
            card.appendChild(partner);

            // INVITATION STATUS

            const status = document.createElement("p");

            if (invitationStatus === "pending") {
                status.textContent = "Invitation: Pending";
            } else if (invitationStatus === "accepted") {
                status.textContent = "Invitation: Accepted";
            } else if (invitationStatus === "declined") {
                status.textContent = "Invitation: Declined";
            }

            card.appendChild(status);

            // INVITATION CONTROLS

            if (!isCreator && invitationStatus === "pending") {

                const invitationMessage = document.createElement("p");
                invitationMessage.textContent =
                    "You have received a private roleplay invitation!";

                const acceptButton = document.createElement("button");
                acceptButton.textContent = "Accept Invitation";

                acceptButton.addEventListener("click", function () {
                    updateInvitation(roleplay.id, "accepted");
                });

                const declineButton = document.createElement("button");
                declineButton.textContent = "Decline Invitation";

                declineButton.addEventListener("click", function () {
                    updateInvitation(roleplay.id, "declined");
                });

                card.appendChild(invitationMessage);
                card.appendChild(acceptButton);
                card.appendChild(declineButton);
            }

            // OPEN ACCEPTED ROLEPLAY

            if (invitationStatus === "accepted") {

                const opening = document.createElement("p");
                opening.textContent =
                    roleplay.openingPost || "No opening post.";

                const openButton = document.createElement("button");
                openButton.textContent = "Open Roleplay";

                openButton.addEventListener("click", function () {

                    localStorage.setItem(
                        "selectedPrivateRoleplay",
                        String(roleplay.id)
                    );

                    window.location.href =
                        "private-roleplay-thread.html";
                });

                card.appendChild(opening);
                card.appendChild(openButton);
            }

            // CREATOR-ONLY DELETE BUTTON

            if (isCreator) {

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete Roleplay";

                const confirmation = document.createElement("div");
                confirmation.style.display = "none";

                const warning = document.createElement("p");
                warning.textContent =
                    "Are you sure you want to delete this roleplay and all its replies?";

                const yesButton = document.createElement("button");
                yesButton.textContent = "Yes, Delete";

                const noButton = document.createElement("button");
                noButton.textContent = "Cancel";

                confirmation.appendChild(warning);
                confirmation.appendChild(yesButton);
                confirmation.appendChild(noButton);

                deleteButton.addEventListener("click", function () {
                    confirmation.style.display = "block";
                    deleteButton.style.display = "none";
                });

                noButton.addEventListener("click", function () {
                    confirmation.style.display = "none";
                    deleteButton.style.display = "inline-block";
                });

                yesButton.addEventListener("click", function () {

                    const updatedRoleplays = JSON.parse(
                        localStorage.getItem(
                            "veloriellePrivateRoleplays"
                        ) || "[]"
                    );

                    const filteredRoleplays = updatedRoleplays.filter(
                        function (item) {
                            return String(item.id) !== String(roleplay.id);
                        }
                    );

                    localStorage.setItem(
                        "veloriellePrivateRoleplays",
                        JSON.stringify(filteredRoleplays)
                    );

                    loadRoleplays();
                });

                card.appendChild(deleteButton);
                card.appendChild(confirmation);
            }

            roleplayList.appendChild(card);

        });

    }

    // ACCEPT OR DECLINE INVITATION

    function updateInvitation(roleplayId, newStatus) {

        const roleplays = JSON.parse(
            localStorage.getItem("veloriellePrivateRoleplays") || "[]"
        );

        const roleplay = roleplays.find(function (item) {
            return String(item.id) === String(roleplayId);
        });

        if (!roleplay || !loggedInMember) {
            return;
        }

        if (
            String(roleplay.partnerId) !==
            String(loggedInMember.id)
        ) {
            return;
        }

        if (roleplay.status !== "pending") {
            return;
        }

        if (isBlocked(roleplay.creatorId)) {
            loadRoleplays();
            return;
        }

        roleplay.status = newStatus;

        localStorage.setItem(
            "veloriellePrivateRoleplays",
            JSON.stringify(roleplays)
        );

        // NOTIFY THE CREATOR

        if (newStatus === "accepted") {

            addNotification(
                roleplay.creatorId,
                "Invitation Accepted!",
                loggedInMember.username +
                " accepted your private roleplay invitation: " +
                roleplay.title
            );

        } else if (newStatus === "declined") {

            addNotification(
                roleplay.creatorId,
                "Invitation Declined",
                loggedInMember.username +
                " declined your private roleplay invitation: " +
                roleplay.title
            );

        }

        loadRoleplays();
    }

    // CREATE PRIVATE ROLEPLAY

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!loggedInMember) {
            message.textContent =
                "Please log in before creating a roleplay.";
            return;
        }

        const title = document.getElementById("roleplayTitle").value.trim();

        const partnerUsername = document.getElementById(
            "roleplayPartner"
        ).value.trim();

        const openingPost = document.getElementById(
            "roleplayOpening"
        ).value.trim();

        if (!title || !partnerUsername || !openingPost) {
            message.textContent = "Please complete all fields.";
            return;
        }

        const members = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        const partner = members.find(function (member) {

            return member.username &&
                member.username.toLowerCase() ===
                partnerUsername.toLowerCase();

        });

        if (!partner) {
            message.textContent = "That member could not be found.";
            return;
        }

        if (String(partner.id) === String(loggedInMember.id)) {
            message.textContent = "You cannot invite yourself.";
            return;
        }

        // PREVENT INVITATIONS BETWEEN BLOCKED MEMBERS

        if (isBlocked(partner.id)) {
            message.textContent =
                "You cannot invite this member because one of you has blocked the other.";
            return;
        }

        const roleplays = JSON.parse(
            localStorage.getItem("veloriellePrivateRoleplays") || "[]"
        );

        const newRoleplay = {

            id: Date.now(),
            title: title,
            creatorId: loggedInMember.id,
            creatorUsername: loggedInMember.username,
            partnerId: partner.id,
            partnerUsername: partner.username,
            openingPost: openingPost,

            status: "pending",

            posts: [
                {
                    id: Date.now(),
                    authorId: loggedInMember.id,
                    author: loggedInMember.username,
                    content: openingPost,
                    date: new Date().toLocaleString(),
                    isOpeningPost: true
                }
            ],

            createdAt: new Date().toLocaleString()

        };

        roleplays.push(newRoleplay);

        localStorage.setItem(
            "veloriellePrivateRoleplays",
            JSON.stringify(roleplays)
        );

        // NOTIFY THE INVITED MEMBER

        addNotification(
            partner.id,
            "New Private Roleplay Invitation!",
            loggedInMember.username +
            " invited you to a private roleplay: " +
            title
        );

        message.textContent =
            "Your invitation has been sent!";

        form.reset();
        form.style.display = "none";
        createButton.style.display = "inline-block";

        loadRoleplays();

    });

    loadRoleplays();

});
