
document.addEventListener("DOMContentLoaded", function () {

    const threadTitle = document.getElementById("threadTitle");
    const threadMembers = document.getElementById("threadMembers");
    const threadPosts = document.getElementById("threadPosts");

    const replyForm = document.getElementById("replyForm");
    const replyContent = document.getElementById("replyContent");
    const replyMessage = document.getElementById("replyMessage");

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const selectedRoleplayId = localStorage.getItem(
        "selectedPrivateRoleplay"
    );

    let roleplays = JSON.parse(
        localStorage.getItem("veloriellePrivateRoleplays") || "[]"
    );

    if (!loggedInMember) {
        threadTitle.textContent = "Please log in first.";
        replyForm.style.display = "none";
        return;
    }

    function getCurrentRoleplay() {
        return roleplays.find(function (roleplay) {
            return String(roleplay.id) === String(selectedRoleplayId);
        });
    }

    // CHECK WHETHER EITHER MEMBER HAS BLOCKED THE OTHER

    function isBlocked(roleplay) {

        if (!roleplay) {
            return false;
        }

        const otherMemberId =
            String(roleplay.creatorId) === String(loggedInMember.id)
                ? roleplay.partnerId
                : roleplay.creatorId;

        const blocks = JSON.parse(
            localStorage.getItem("velorielleBlocks") || "[]"
        );

        return blocks.some(function (block) {

            return (
                (
                    String(block.blockerId) === String(loggedInMember.id) &&
                    String(block.blockedId) === String(otherMemberId)
                ) ||
                (
                    String(block.blockerId) === String(otherMemberId) &&
                    String(block.blockedId) === String(loggedInMember.id)
                )
            );

        });
    }

    // CHECK ACCESS

    function hasAccess(roleplay) {

        if (!roleplay) {
            return false;
        }

        const isParticipant =
            String(roleplay.creatorId) === String(loggedInMember.id) ||
            String(roleplay.partnerId) === String(loggedInMember.id);

        const invitationAccepted =
            (roleplay.status || "accepted") === "accepted";

        return (
            isParticipant &&
            invitationAccepted &&
            !isBlocked(roleplay)
        );
    }

    // DISPLAY THREAD

    function displayThread() {

        const roleplay = getCurrentRoleplay();

        if (!roleplay) {
            threadTitle.textContent = "Roleplay not found.";
            threadMembers.textContent = "";
            threadPosts.innerHTML = "";
            replyForm.style.display = "none";
            return;
        }

        // BLOCK PROTECTION

        if (isBlocked(roleplay)) {

            threadTitle.textContent =
                "This roleplay is unavailable because one of the members has blocked the other.";

            threadMembers.textContent = "";
            threadPosts.innerHTML = "";
            replyForm.style.display = "none";
            replyMessage.textContent = "";

            return;
        }

        if (!hasAccess(roleplay)) {

            if (
                String(roleplay.partnerId) === String(loggedInMember.id) &&
                roleplay.status === "pending"
            ) {
                threadTitle.textContent =
                    "Please accept the invitation before opening this roleplay.";

            } else if (
                String(roleplay.partnerId) === String(loggedInMember.id) &&
                roleplay.status === "declined"
            ) {
                threadTitle.textContent =
                    "You declined this roleplay invitation.";

            } else {
                threadTitle.textContent =
                    "You do not have access to this roleplay.";
            }

            threadMembers.textContent = "";
            threadPosts.innerHTML = "";
            replyForm.style.display = "none";
            return;
        }

        replyForm.style.display = "block";

        threadTitle.textContent = roleplay.title;

        threadMembers.textContent =
            roleplay.creatorUsername + " and " +
            roleplay.partnerUsername;

        threadPosts.innerHTML = "";

        if (!Array.isArray(roleplay.posts)) {
            roleplay.posts = [];
        }

        roleplay.posts.forEach(function (post, index) {

            const card = document.createElement("div");
            card.className = "home-card";

            const author = document.createElement("h3");
            author.textContent = post.author;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = post.date;

            card.appendChild(author);
            card.appendChild(content);
            card.appendChild(date);

            const isOpeningPost =
                post.isOpeningPost === true ||
                (
                    index === 0 &&
                    post.content === roleplay.openingPost
                );

            const isOwnReply =
                String(post.authorId) === String(loggedInMember.id) ||
                (
                    !post.authorId &&
                    post.author === loggedInMember.username
                );

            // DELETE OWN REPLIES

            if (isOwnReply && !isOpeningPost) {

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete My Reply";

                deleteButton.addEventListener("click", function () {

                    const latestRoleplays = JSON.parse(
                        localStorage.getItem(
                            "veloriellePrivateRoleplays"
                        ) || "[]"
                    );

                    const latestRoleplay = latestRoleplays.find(
                        function (item) {
                            return String(item.id) ===
                                String(selectedRoleplayId);
                        }
                    );

                    if (!latestRoleplay ||
                        !Array.isArray(latestRoleplay.posts)) {
                        return;
                    }

                    if (isBlocked(latestRoleplay)) {
                        displayThread();
                        return;
                    }

                    const latestPost = latestRoleplay.posts[index];

                    if (!latestPost) {
                        return;
                    }

                    const stillOwnsReply =
                        String(latestPost.authorId) ===
                            String(loggedInMember.id) ||
                        (
                            !latestPost.authorId &&
                            latestPost.author === loggedInMember.username
                        );

                    if (!stillOwnsReply ||
                        latestPost.isOpeningPost === true) {
                        return;
                    }

                    latestRoleplay.posts.splice(index, 1);

                    localStorage.setItem(
                        "veloriellePrivateRoleplays",
                        JSON.stringify(latestRoleplays)
                    );

                    roleplays = latestRoleplays;
                    displayThread();

                });

                card.appendChild(deleteButton);
            }

            threadPosts.appendChild(card);

        });

    }

    // POST A REPLY

    replyForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const content = replyContent.value.trim();

        if (!content) {
            replyMessage.textContent =
                "Please write a reply first.";
            return;
        }

        roleplays = JSON.parse(
            localStorage.getItem(
                "veloriellePrivateRoleplays"
            ) || "[]"
        );

        const roleplay = getCurrentRoleplay();

        if (isBlocked(roleplay)) {
            replyMessage.textContent =
                "You cannot reply because one of the members has blocked the other.";
            displayThread();
            return;
        }

        if (!hasAccess(roleplay)) {
            replyMessage.textContent =
                "You cannot reply to this roleplay.";
            return;
        }

        if (!Array.isArray(roleplay.posts)) {
            roleplay.posts = [];
        }

        roleplay.posts.push({

            id: Date.now() + Math.random(),
            authorId: loggedInMember.id,
            author: loggedInMember.username,
            content: content,
            date: new Date().toLocaleString(),
            isOpeningPost: false

        });

        localStorage.setItem(
            "veloriellePrivateRoleplays",
            JSON.stringify(roleplays)
        );

        replyForm.reset();
        replyMessage.textContent = "Reply posted!";

        displayThread();

    });

    displayThread();

});
