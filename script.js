document.addEventListener("DOMContentLoaded", function () {

    const characterForm = document.getElementById("characterForm");

    if (!characterForm) return;

    const pictureInput = document.getElementById("characterPicture");
    const picturePreview = document.getElementById("characterPicturePreview");
    const pictureMessage = document.getElementById("characterPictureMessage");
    const notifyMember = document.getElementById("notifyMember");

    let selectedImage = "";
    let imageReady = true;
    let previewURL = "";

    // LOAD MEMBERS INTO NOTIFICATION DROPDOWN

    const currentMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    members.forEach(function (member) {

        if (
            currentMember &&
            String(member.id) === String(currentMember.id)
        ) {
            return;
        }

        const option = document.createElement("option");
        option.value = member.id;
        option.textContent = member.username;

        notifyMember.appendChild(option);

    });

    // CHARACTER PICTURE PREVIEW

    pictureInput.addEventListener("change", function () {

        const file = pictureInput.files[0];

        selectedImage = "";
        imageReady = true;

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = "";
        }

        if (!file) {
            picturePreview.style.display = "none";
            pictureMessage.textContent = "";
            return;
        }

        if (![
            "image/png",
            "image/jpeg",
            "image/webp"
        ].includes(file.type)) {

            pictureMessage.textContent =
                "Please select a PNG, JPG, or WEBP image.";

            pictureInput.value = "";
            picturePreview.style.display = "none";
            return;
        }

        if (file.size > 1024 * 1024) {

            pictureMessage.textContent =
                "Please choose an image smaller than 1 MB.";

            pictureInput.value = "";
            picturePreview.style.display = "none";
            return;
        }

        imageReady = false;
        pictureMessage.textContent = "Loading portrait...";

        previewURL = URL.createObjectURL(file);

        picturePreview.onload = function () {

            const reader = new FileReader();

            reader.onload = function () {

                selectedImage = reader.result;
                imageReady = true;

                pictureMessage.textContent =
                    "Character portrait ready!";

            };

            reader.onerror = function () {

                imageReady = false;

                pictureMessage.textContent =
                    "Unable to read the selected image.";

            };

            reader.readAsDataURL(file);
        };

        picturePreview.onerror = function () {

            imageReady = false;

            pictureMessage.textContent =
                "Unable to display this portrait.";

        };

        picturePreview.src = previewURL;
        picturePreview.style.display = "block";

    });

    // SAVE CHARACTER

    characterForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!imageReady) {
            alert("Please wait for the portrait to finish loading.");
            return;
        }

        const getValue = function (id) {

            const field = document.getElementById(id);

            return field ? field.value.trim() : "";

        };

        const character = {

            id: Date.now(),

            memberId: currentMember ? currentMember.id : null,

            name: getValue("name"),
            alias: getValue("alias"),
            species: getValue("species"),
            age: getValue("age"),
            pronouns: getValue("pronouns"),
            occupation: getValue("occupation"),

            profilePicture: selectedImage,

            appearance: getValue("appearance"),
            personality: getValue("personality"),
            abilities: getValue("abilities"),
            history: getValue("history"),
            relationships: getValue("relationships"),
            trivia: getValue("trivia")

        };

        try {

            const characters = JSON.parse(
                localStorage.getItem("velorielleCharacters") || "[]"
            );

            characters.push(character);

            localStorage.setItem(
                "velorielleCharacters",
                JSON.stringify(characters)
            );

            // SEND OPTIONAL NOTIFICATION

            const selectedMemberId = notifyMember.value;

            if (selectedMemberId && currentMember) {

                const selectedRecipient = members.find(
                    function (member) {
                        return String(member.id) ===
                            String(selectedMemberId);
                    }
                );

                if (selectedRecipient) {

                    const notifications = JSON.parse(
                        localStorage.getItem("velorielleNotifications") || "[]"
                    );

                    notifications.push({

                        id: Date.now() + Math.random(),

                        memberId: selectedRecipient.id,

                        title: "Character Relationship Notification!",

                        message: currentMember.username +
                            " created a new character, " +
                            character.name +
                            ", and listed you in their relationships.",

                        date: new Date().toLocaleString(),

                        read: false

                    });

                    localStorage.setItem(
                        "velorielleNotifications",
                        JSON.stringify(notifications)
                    );
                }
            }

            alert("Character successfully created!");

            characterForm.reset();

            picturePreview.removeAttribute("src");
            picturePreview.style.display = "none";

            selectedImage = "";

            window.location.href = "character.html";

        } catch (error) {

            console.error("Character saving failed:", error);

            alert(
                "Unable to save character. The image may be too large for browser storage."
            );

        }

    });

});