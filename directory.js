
document.addEventListener("DOMContentLoaded", function () {

    const characterList = document.getElementById("characterList");

    if (!characterList) return;

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    function displayCharacters() {

        const characters = JSON.parse(
            localStorage.getItem("velorielleCharacters") || "[]"
        );

        const members = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        const follows = JSON.parse(
            localStorage.getItem("velorielleFollows") || "[]"
        );

        characterList.innerHTML = "";

        // FILTER CHARACTERS BY OWNER PRIVACY

        const visibleCharacters = characters.filter(function (character) {

            const owner = members.find(function (member) {
                return String(member.id) === String(character.memberId);
            });

            // Characters without a known owner retain default visibility.
            if (!owner) return true;

            const isOwnCharacter =
                loggedInMember &&
                String(loggedInMember.id) === String(owner.id);

            if (isOwnCharacter) return true;

            const characterPrivacy =
                owner.privacySettings &&
                owner.privacySettings.characters
                    ? owner.privacySettings.characters
                    : "everyone";

            if (characterPrivacy === "nobody") {
                return false;
            }

            if (characterPrivacy === "followers") {

                return loggedInMember && follows.some(
                    function (follow) {
                        return (
                            String(follow.followerId) ===
                                String(loggedInMember.id) &&
                            String(follow.followedId) ===
                                String(owner.id)
                        );
                    }
                );
            }

            return true;
        });

        if (visibleCharacters.length === 0) {
            characterList.textContent =
                "No characters are available to view.";
            return;
        }

        visibleCharacters.forEach(function (character) {

            const card = document.createElement("div");
            card.className = "home-card";

            // CHARACTER PORTRAIT

            if (character.profilePicture) {

                const picture = document.createElement("img");

                picture.alt =
                    (character.name || "Character") + " portrait";

                picture.style.width = "140px";
                picture.style.height = "140px";
                picture.style.objectFit = "cover";
                picture.style.borderRadius = "50%";
                picture.style.border = "3px solid #D4AF65";
                picture.style.display = "block";
                picture.style.margin = "0 auto 15px";

                try {

                    const imageParts =
                        character.profilePicture.split(",");

                    const imageType = imageParts[0].match(
                        /data:(.*);base64/
                    )[1];

                    const binaryData = atob(imageParts[1]);

                    const bytes = new Uint8Array(binaryData.length);

                    for (let i = 0; i < binaryData.length; i++) {
                        bytes[i] = binaryData.charCodeAt(i);
                    }

                    const imageBlob = new Blob(
                        [bytes],
                        { type: imageType }
                    );

                    picture.src = URL.createObjectURL(imageBlob);

                } catch {

                    picture.alt = "Portrait could not be loaded.";

                }

                card.appendChild(picture);
            }

            // CHARACTER NAME

            const name = document.createElement("h3");
            name.textContent = character.name || "Unnamed Character";

            const species = document.createElement("p");
            species.textContent =
                "Species: " + (character.species || "Unknown");

            const age = document.createElement("p");
            age.textContent =
                "Age: " + (character.age || "Unknown");

            // VIEW PROFILE BUTTON

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.textContent = "View Profile";

            viewButton.addEventListener("click", function () {

                localStorage.setItem(
                    "selectedCharacter",
                    JSON.stringify(character)
                );

                window.location.href = "view-character.html";
            });

            // DELETE CHARACTER BUTTON

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete Character";

            const canDelete =
                loggedInMember &&
                String(loggedInMember.id) ===
                    String(character.memberId);

            if (canDelete) {

                deleteButton.addEventListener("click", function () {

                    const updatedCharacters = JSON.parse(
                        localStorage.getItem("velorielleCharacters") || "[]"
                    ).filter(function (item) {
                        return String(item.id) !== String(character.id);
                    });

                    localStorage.setItem(
                        "velorielleCharacters",
                        JSON.stringify(updatedCharacters)
                    );

                    displayCharacters();
                });

                card.appendChild(deleteButton);
            }

            card.appendChild(name);
            card.appendChild(species);
            card.appendChild(age);
            card.appendChild(viewButton);

            characterList.appendChild(card);
        });
    }

    displayCharacters();

});
