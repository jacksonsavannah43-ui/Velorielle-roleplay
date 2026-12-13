
document.addEventListener("DOMContentLoaded", function () {

    const selectedMember = JSON.parse(
        localStorage.getItem("selectedMember") || "null"
    );

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const member = selectedMember
        ? members.find(function (item) {
            return String(item.id) === String(selectedMember.id);
        })
        : null;

    if (!member) {
        document.getElementById("memberUsername").textContent =
            "Member not found.";
        return;
    }

    // PROFILE VISIBILITY PRIVACY

    const profilePrivacy =
        member.privacySettings &&
        member.privacySettings.profile
            ? member.privacySettings.profile
            : "everyone";

    const isOwnProfile =
        loggedInMember &&
        String(loggedInMember.id) === String(member.id);

    const initialFollows = JSON.parse(
        localStorage.getItem("velorielleFollows") || "[]"
    );

    const isFollower = loggedInMember && initialFollows.some(
        function (follow) {
            return (
                String(follow.followerId) === String(loggedInMember.id) &&
                String(follow.followedId) === String(member.id)
            );
        }
    );

    if (
        profilePrivacy === "followers" &&
        !isOwnProfile &&
        !isFollower
    ) {
        const main = document.querySelector("main");

        if (main) {
            main.innerHTML = `
                <section class="home-card">
                    <h2>✧ Private Profile ✧</h2>
                    <p>
                        This member's profile is only visible to their followers.
                    </p>
                </section>
            `;
        }

        return;
    }

    // DISPLAY SAVED IMAGES

    function displayImage(imageData, imageElement, showImage) {

        if (!imageData) return;

        try {
            const imageParts = imageData.split(",");

            const imageType = imageParts[0]
                .match(/data:(.*);base64/)[1];

            const binaryData = atob(imageParts[1]);
            const bytes = new Uint8Array(binaryData.length);

            for (let i = 0; i < binaryData.length; i++) {
                bytes[i] = binaryData.charCodeAt(i);
            }

            const imageBlob = new Blob(
                [bytes],
                { type: imageType }
            );

            const imageURL = URL.createObjectURL(imageBlob);

            imageElement.onload = function () {
                if (showImage) {
                    imageElement.style.display = "block";
                }
            };

            imageElement.onerror = function () {
                console.error("Image could not load.");
            };

            imageElement.src = imageURL;

        } catch (error) {
            console.error("Image could not be displayed:", error);
        }
    }

    // MEMBER INFORMATION

    document.getElementById("memberUsername").textContent =
        member.username || "Unknown Member";

    document.getElementById("memberJoinDate").textContent =
        "Joined: " + (member.joinDate || "Unknown");

    // ONLINE STATUS PRIVACY

    const statusPrivacy =
        member.privacySettings &&
        member.privacySettings.onlineStatus
            ? member.privacySettings.onlineStatus
            : "visible";

    document.getElementById("memberStatus").textContent =
        statusPrivacy === "hidden"
            ? "Status: Hidden"
            : "Status: " + (member.status || "Offline");

    document.getElementById("memberDescription").textContent =
        member.description ||
        "This member has not written an introduction yet.";

    // PROFILE PICTURE

    const profilePicture = document.getElementById(
        "memberProfilePicture"
    );

    profilePicture.style.width = "150px";
    profilePicture.style.height = "150px";
    profilePicture.style.objectFit = "cover";
    profilePicture.style.borderRadius = "50%";
    profilePicture.style.border = "3px solid #D4AF65";
    profilePicture.style.margin = "0 auto 20px";
    profilePicture.style.display = "none";

    displayImage(member.profilePicture, profilePicture, true);

    // EDIT PROFILE BUTTON

    const editButton = document.getElementById("editProfileButton");

    if (editButton) {

        if (isOwnProfile) {

            editButton.style.display = "inline-block";

            editButton.onclick = function () {
                window.location.href = "edit-member-profile.html";
            };

        } else {
            editButton.style.display = "none";
        }
    }

    // NOTIFICATION HELPER

    function addNotification(memberId, title, message) {

        let notifications = JSON.parse(
            localStorage.getItem("velorielleNotifications") || "[]"
        );

        notifications.push({
            id: Date.now() + Math.random(),
            memberId: memberId,
            title: title,
            message: message,
            date: new Date().toLocaleString(),
            read: false
        });

        localStorage.setItem(
            "velorielleNotifications",
            JSON.stringify(notifications)
        );
    }

    // FOLLOW SYSTEM

    let follows = JSON.parse(
        localStorage.getItem("velorielleFollows") || "[]"
    );

    const followButton = document.getElementById(
        "followMemberButton"
    );

    const followerCount = document.getElementById(
        "followerCount"
    );

    const followMessage = document.getElementById(
        "followMessage"
    );

    function updateFollowDisplay() {

        follows = JSON.parse(
            localStorage.getItem("velorielleFollows") || "[]"
        );

        const followers = follows.filter(function (follow) {
            return String(follow.followedId) === String(member.id);
        });

        if (followerCount) {
            followerCount.textContent = followers.length;
        }

        const alreadyFollowing = loggedInMember && follows.some(
            function (follow) {
                return (
                    String(follow.followerId) ===
                        String(loggedInMember.id) &&
                    String(follow.followedId) === String(member.id)
                );
            }
        );

        const followPrivacy =
            member.privacySettings &&
            member.privacySettings.follows
                ? member.privacySettings.follows
                : "everyone";

        if (!followButton || !followMessage) return;

        if (!loggedInMember) {

            followButton.style.display = "none";
            followMessage.textContent =
                "Log in to follow members.";

        } else if (isOwnProfile) {

            followButton.style.display = "none";
            followMessage.textContent =
                "This is your own profile.";

        } else if (
            followPrivacy === "nobody" &&
            !alreadyFollowing
        ) {

            followButton.style.display = "none";
            followMessage.textContent =
                "This member is not accepting new followers.";

        } else {

            followButton.style.display = "inline-block";

            followButton.textContent = alreadyFollowing
                ? "Unfollow Member"
                : "Follow Member";

            followMessage.textContent = "";
        }
    }

    if (followButton) {

        followButton.addEventListener("click", function () {

            if (!loggedInMember) return;

            // REFRESH MEMBER PRIVACY SETTINGS

            const latestMembers = JSON.parse(
                localStorage.getItem("velorielleMembers") || "[]"
            );

            const latestMember = latestMembers.find(function (item) {
                return String(item.id) === String(member.id);
            });

            const followPrivacy =
                latestMember &&
                latestMember.privacySettings
                    ? latestMember.privacySettings.follows || "everyone"
                    : "everyone";

            const blocked = JSON.parse(
                localStorage.getItem("velorielleBlocks") || "[]"
            );

            const isBlocked = blocked.some(function (item) {
                return (
                    (String(item.blockerId) === String(loggedInMember.id) &&
                     String(item.blockedId) === String(member.id)) ||
                    (String(item.blockerId) === String(member.id) &&
                     String(item.blockedId) === String(loggedInMember.id))
                );
            });

            if (isBlocked) {
                followMessage.textContent =
                    "You cannot follow this member.";
                return;
            }

            follows = JSON.parse(
                localStorage.getItem("velorielleFollows") || "[]"
            );

            const existingFollow = follows.findIndex(function (follow) {
                return (
                    String(follow.followerId) ===
                        String(loggedInMember.id) &&
                    String(follow.followedId) === String(member.id)
                );
            });

            if (existingFollow !== -1) {

                follows.splice(existingFollow, 1);

                followMessage.textContent =
                    "You unfollowed " + member.username + ".";

            } else {

                if (followPrivacy === "nobody") {
                    followMessage.textContent =
                        "This member is not accepting new followers.";
                    return;
                }

                follows.push({
                    id: Date.now() + Math.random(),
                    followerId: loggedInMember.id,
                    followerUsername: loggedInMember.username,
                    followedId: member.id,
                    followedUsername: member.username,
                    date: new Date().toLocaleString()
                });

                addNotification(
                    member.id,
                    "New Follower!",
                    loggedInMember.username + " started following you."
                );

                followMessage.textContent =
                    "You are now following " + member.username + "!";
            }

            localStorage.setItem(
                "velorielleFollows",
                JSON.stringify(follows)
            );

            updateFollowDisplay();
        });
    }

    updateFollowDisplay();

    // BLOCK SYSTEM

    const blockButton = document.getElementById(
        "blockMemberButton"
    );

    const blockMessage = document.getElementById(
        "blockMessage"
    );

    function updateBlockDisplay() {

        if (!blockButton || !blockMessage) return;

        if (!loggedInMember) {

            blockButton.style.display = "none";
            blockMessage.textContent =
                "Log in to manage blocked members.";
            return;
        }

        if (isOwnProfile) {

            blockButton.style.display = "none";
            blockMessage.textContent = "";
            return;
        }

        blockButton.style.display = "inline-block";

        const blocks = JSON.parse(
            localStorage.getItem("velorielleBlocks") || "[]"
        );

        const alreadyBlocked = blocks.some(function (item) {
            return (
                String(item.blockerId) === String(loggedInMember.id) &&
                String(item.blockedId) === String(member.id)
            );
        });

        blockButton.textContent = alreadyBlocked
            ? "Unblock Member"
            : "Block Member";

        blockMessage.textContent = alreadyBlocked
            ? "You have blocked this member."
            : "";
    }

    if (blockButton) {

        blockButton.addEventListener("click", function () {

            if (!loggedInMember) return;

            let blocks = JSON.parse(
                localStorage.getItem("velorielleBlocks") || "[]"
            );

            const existingBlock = blocks.findIndex(function (item) {
                return (
                    String(item.blockerId) ===
                        String(loggedInMember.id) &&
                    String(item.blockedId) === String(member.id)
                );
            });

            if (existingBlock !== -1) {

                blocks.splice(existingBlock, 1);

                localStorage.setItem(
                    "velorielleBlocks",
                    JSON.stringify(blocks)
                );

                blockMessage.textContent =
                    "You have unblocked " + member.username + ".";

            } else {

                blocks.push({
                    id: Date.now() + Math.random(),
                    blockerId: loggedInMember.id,
                    blockerUsername: loggedInMember.username,
                    blockedId: member.id,
                    blockedUsername: member.username,
                    date: new Date().toLocaleString()
                });

                localStorage.setItem(
                    "velorielleBlocks",
                    JSON.stringify(blocks)
                );

                // REMOVE FOLLOW RELATIONSHIPS IN BOTH DIRECTIONS

                follows = JSON.parse(
                    localStorage.getItem("velorielleFollows") || "[]"
                );

                follows = follows.filter(function (follow) {
                    return !(
                        (
                            String(follow.followerId) ===
                                String(loggedInMember.id) &&
                            String(follow.followedId) ===
                                String(member.id)
                        ) ||
                        (
                            String(follow.followerId) ===
                                String(member.id) &&
                            String(follow.followedId) ===
                                String(loggedInMember.id)
                        )
                    );
                });

                localStorage.setItem(
                    "velorielleFollows",
                    JSON.stringify(follows)
                );

                blockMessage.textContent =
                    "You have blocked " + member.username + ".";

                followMessage.textContent =
                    "Your follow relationship has been removed.";
            }

            updateBlockDisplay();
            updateFollowDisplay();
        });
    }

    updateBlockDisplay();

    // FIND MEMBER CHARACTERS

    const characters = JSON.parse(
        localStorage.getItem("velorielleCharacters") || "[]"
    );

    const memberCharacters = characters.filter(function (character) {
        return String(character.memberId) === String(member.id);
    });

    // FAVORITE CHARACTER

    const favoriteDisplay = document.getElementById(
        "favoriteCharacterDisplay"
    );

    if (favoriteDisplay) {

        favoriteDisplay.innerHTML = "";

        const favoriteCharacter = memberCharacters.find(function (character) {
            return String(character.id) ===
                String(member.favoriteCharacterId);
        });

        if (favoriteCharacter) {

            const favoriteCard = document.createElement("div");
            favoriteCard.className = "home-card";

            const favoriteTitle = document.createElement("h3");
            favoriteTitle.textContent =
                favoriteCharacter.name || "Unnamed Character";

            favoriteCard.appendChild(favoriteTitle);

            if (favoriteCharacter.profilePicture) {

                const favoritePortrait =
                    document.createElement("img");

                favoritePortrait.alt =
                    favoriteCharacter.name + " portrait";

                favoritePortrait.style.width = "160px";
                favoritePortrait.style.height = "160px";
                favoritePortrait.style.objectFit = "cover";
                favoritePortrait.style.borderRadius = "50%";
                favoritePortrait.style.border =
                    "3px solid #D4AF65";
                favoritePortrait.style.display = "none";
                favoritePortrait.style.margin = "15px auto";

                favoriteCard.appendChild(favoritePortrait);

                displayImage(
                    favoriteCharacter.profilePicture,
                    favoritePortrait,
                    true
                );
            }

            const viewFavorite = document.createElement("button");

            viewFavorite.textContent = "View Favorite Character";

            viewFavorite.addEventListener("click", function () {

                localStorage.setItem(
                    "selectedCharacter",
                    JSON.stringify(favoriteCharacter)
                );

                window.location.href = "view-character.html";
            });

            favoriteCard.appendChild(viewFavorite);
            favoriteDisplay.appendChild(favoriteCard);

        } else {

            favoriteDisplay.textContent =
                "This member has not selected a favorite character yet.";
        }
    }

    // MEMBER CHARACTERS

    const characterList = document.getElementById(
        "memberCharacters"
    );

    if (characterList) {

        characterList.innerHTML = "";

        if (memberCharacters.length === 0) {

            characterList.textContent =
                "This member has not created any characters yet.";

        } else {

            memberCharacters.forEach(function (character) {

                const card = document.createElement("div");
                card.className = "home-card";

                if (character.profilePicture) {

                    const portrait = document.createElement("img");

                    portrait.alt =
                        (character.name || "Character") + " portrait";

                    portrait.style.width = "130px";
                    portrait.style.height = "130px";
                    portrait.style.objectFit = "cover";
                    portrait.style.borderRadius = "50%";
                    portrait.style.border =
                        "3px solid #D4AF65";
                    portrait.style.display = "none";
                    portrait.style.margin = "0 auto 15px";

                    card.appendChild(portrait);

                    displayImage(
                        character.profilePicture,
                        portrait,
                        true
                    );
                }

                const name = document.createElement("h3");

                name.textContent =
                    character.name || "Unnamed Character";

                if (
                    String(character.id) ===
                    String(member.favoriteCharacterId)
                ) {

                    const favoriteLabel = document.createElement("p");

                    favoriteLabel.textContent = "✦ Favorite Character ✦";
                    favoriteLabel.style.color = "#D4AF65";

                    card.appendChild(favoriteLabel);
                }

                const viewButton = document.createElement("button");

                viewButton.textContent = "View Character";

                viewButton.addEventListener("click", function () {

                    localStorage.setItem(
                        "selectedCharacter",
                        JSON.stringify(character)
                    );

                    window.location.href = "view-character.html";
                });

                card.appendChild(name);
                card.appendChild(viewButton);

                characterList.appendChild(card);
            });
        }
    }

});
