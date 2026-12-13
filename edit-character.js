
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("editCharacterForm");

    const pictureInput = document.getElementById("characterPicture");
    const picturePreview = document.getElementById("characterPicturePreview");
    const pictureMessage = document.getElementById("characterPictureMessage");

    const character = JSON.parse(
        localStorage.getItem("selectedCharacter") || "null"
    );

    if (!character) {
        form.innerHTML = "<p>No character selected.</p>";
        return;
    }

    // Keep the existing portrait unless a new one is selected
    let selectedImage = character.profilePicture || null;
    let imageReady = true;
    let previewURL = null;

    // Display the existing portrait
    function displayPicture(imageData) {

        if (!imageData) {
            picturePreview.style.display = "none";
            return;
        }

        try {

            const imageParts = imageData.split(",");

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

            const imageURL = URL.createObjectURL(imageBlob);

            picturePreview.onload = function () {
                picturePreview.style.display = "block";
            };

            picturePreview.src = imageURL;

        } catch (error) {

            picturePreview.style.display = "none";
            pictureMessage.textContent = "Current picture could not be displayed.";

        }
    }

    displayPicture(selectedImage);

    // Load existing character information
    const fields = [
        "name", "alias", "species", "age", "pronouns",
        "occupation", "appearance", "personality",
        "abilities", "history", "relationships", "trivia"
    ];

    fields.forEach(function (field) {

        document.getElementById(field).value =
            character[field] || "";

    });

    // Preview a newly selected picture
    pictureInput.addEventListener("change", function () {

        const file = pictureInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/") ||
            !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {

            pictureMessage.textContent =
                "Please select a PNG, JPG, or WEBP image.";

            pictureInput.value = "";
            return;
        }

        if (file.size > 1024 * 1024) {

            pictureMessage.textContent =
                "Your image must be smaller than 1 MB.";

            pictureInput.value = "";
            return;
        }

        imageReady = false;

        const reader = new FileReader();

        reader.onload = function () {

            selectedImage = reader.result;
            imageReady = true;

            displayPicture(selectedImage);

            pictureMessage.textContent =
                "New character picture ready!";

        };

        reader.onerror = function () {

            imageReady = true;

            pictureMessage.textContent =
                "Image could not be processed.";

        };

        reader.readAsDataURL(file);

    });

    // Save edited information
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!imageReady) {

            pictureMessage.textContent =
                "Please wait for your picture to finish loading.";

            return;
        }

        const updatedCharacter = {
            ...character,
            profilePicture: selectedImage
        };

        fields.forEach(function (field) {

            updatedCharacter[field] =
                document.getElementById(field).value.trim();

        });

        const characters = JSON.parse(
            localStorage.getItem("velorielleCharacters") || "[]"
        );

        const updatedCharacters = characters.map(function (item) {

            return String(item.id) === String(character.id)
                ? updatedCharacter
                : item;

        });

        localStorage.setItem(
            "velorielleCharacters",
            JSON.stringify(updatedCharacters)
        );

        localStorage.setItem(
            "selectedCharacter",
            JSON.stringify(updatedCharacter)
        );

        window.location.href = "view-character.html";

    });

});
