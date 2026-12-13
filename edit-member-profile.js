
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("editMemberProfileForm");
    const message = document.getElementById("editProfileMessage");
    const pictureInput = document.getElementById("editProfilePicture");
    const preview = document.getElementById("profilePicturePreview");
    const favoriteSelect = document.getElementById("favoriteCharacter");
    const favoriteMessage = document.getElementById("favoriteCharacterMessage");

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    if (!loggedInMember) {
        message.textContent = "Please log in first.";
        form.style.display = "none";
        return;
    }

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const member = members.find(function (item) {
        return String(item.id) === String(loggedInMember.id);
    });

    if (!member) {
        message.textContent = "Member account not found.";
        form.style.display = "none";
        return;
    }

    // LOAD MEMBER INFORMATION

    document.getElementById("editUsername").value =
        member.username || "";

    document.getElementById("editEmail").value =
        member.email || "";

    document.getElementById("editDescription").value =
        member.description || "";

    let selectedImage = member.profilePicture || "";
    let imageReady = true;

    // LOAD EXISTING PROFILE PICTURE

    if (selectedImage) {

        try {

            const imageParts = selectedImage.split(",");
            const imageType = imageParts[0].match(/data:(.*);base64/)[1];
            const binaryData = atob(imageParts[1]);
            const bytes = new Uint8Array(binaryData.length);

            for (let i = 0; i < binaryData.length; i++) {
                bytes[i] = binaryData.charCodeAt(i);
            }

            const imageBlob = new Blob(
                [bytes],
                { type: imageType }
            );

            preview.src = URL.createObjectURL(imageBlob);
            preview.style.display = "block";

        } catch {

            message.textContent =
                "Your existing profile picture could not be displayed.";

        }
    }

    // LOAD MEMBER'S CHARACTERS

    const characters = JSON.parse(
        localStorage.getItem("velorielleCharacters") || "[]"
    );

    const memberCharacters = characters.filter(function (character) {
        return String(character.memberId) === String(member.id);
    });

    memberCharacters.forEach(function (character) {

        const option = document.createElement("option");

        option.value = String(character.id);
        option.textContent = character.name || "Unnamed Character";

        favoriteSelect.appendChild(option);

    });

    if (member.favoriteCharacterId) {

        favoriteSelect.value =
            String(member.favoriteCharacterId);

    }

    if (memberCharacters.length === 0) {

        favoriteMessage.textContent =
            "Create a character first to choose a favorite.";

    }

    // IMAGE SELECTION

    pictureInput.addEventListener("change", function () {

        const file = pictureInput.files[0];

        if (!file) return;

        if (
            !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        ) {

            message.textContent =
                "Please select a PNG, JPG, or WEBP image.";

            pictureInput.value = "";
            return;
        }

        if (file.size > 1024 * 1024) {

            message.textContent =
                "Your image must be smaller than 1 MB.";

            pictureInput.value = "";
            return;
        }

        imageReady = false;

        const reader = new FileReader();

        reader.onload = function () {

            selectedImage = reader.result;
            imageReady = true;

            const imageParts = selectedImage.split(",");
            const imageType = imageParts[0].match(/data:(.*);base64/)[1];
            const binaryData = atob(imageParts[1]);
            const bytes = new Uint8Array(binaryData.length);

            for (let i = 0; i < binaryData.length; i++) {
                bytes[i] = binaryData.charCodeAt(i);
            }

            const imageBlob = new Blob(
                [bytes],
                { type: imageType }
            );

            preview.src = URL.createObjectURL(imageBlob);
            preview.style.display = "block";

            message.textContent =
                "New profile picture ready!";

        };

        reader.onerror = function () {

            imageReady = true;

            message.textContent =
                "Unable to read image data.";

        };

        reader.readAsDataURL(file);

    });

    // SAVE PROFILE

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!imageReady) {

            message.textContent =
                "Please wait for your picture to finish loading.";

            return;
        }

        const username =
            document.getElementById("editUsername").value.trim();

        const email =
            document.getElementById("editEmail").value.trim();

        const description =
            document.getElementById("editDescription").value.trim();

        if (username.length < 3) {

            message.textContent =
                "Username must be at least 3 characters.";

            return;
        }

        const usernameTaken = members.some(function (item) {

            return String(item.id) !== String(member.id) &&
                item.username.toLowerCase() === username.toLowerCase();

        });

        if (usernameTaken) {

            message.textContent =
                "That username is already taken.";

            return;
        }

        // SAVE FAVORITE CHARACTER

        const favoriteCharacterId = favoriteSelect.value;

        if (
            favoriteCharacterId &&
            !memberCharacters.some(function (character) {
                return String(character.id) === favoriteCharacterId;
            })
        ) {

            message.textContent =
                "Please select one of your own characters.";

            return;
        }

        member.username = username;
        member.email = email;
        member.description = description;
        member.profilePicture = selectedImage;
        member.favoriteCharacterId = favoriteCharacterId || "";

        try {

            localStorage.setItem(
                "velorielleMembers",
                JSON.stringify(members)
            );

            localStorage.setItem(
                "loggedInMember",
                JSON.stringify(member)
            );

            localStorage.setItem(
                "selectedMember",
                JSON.stringify(member)
            );

            message.textContent =
                "Profile successfully saved!";

        } catch  {

            message.textContent =
                "Unable to save. Try a smaller image.";

        }

    });

});
