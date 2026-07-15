document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch("data.json");
        const data = await response.json();
        window.modelData = data;

        if (data.hero) {
            document.querySelector(".hero-eyebrow").textContent = data.hero.eyebrow;
            document.querySelector(".hero-title .line1").textContent = data.hero.title1;
            document.querySelector(".hero-title .line2").textContent = data.hero.title2;
            document.querySelector(".hero-sub").textContent = data.hero.sub;
        }

        if (data.message) {
            document.querySelector(".msg-label").textContent = data.message.label;
            document.querySelector(".msg-title").innerHTML = data.message.title;

            const msgCard = document.querySelector(".message-card");
            // Remove existing paragraphs
            msgCard.querySelectorAll(".msg-body").forEach(el => el.remove());

            // Insert new paragraphs before the signature
            const signature = msgCard.querySelector(".msg-signature");
            data.message.paragraphs.forEach(pText => {
                const p = document.createElement("p");
                p.className = "msg-body";
                p.textContent = pText;
                msgCard.insertBefore(p, signature);
            });
            signature.textContent = data.message.signature;
        }

        if (data.reasons) {
            document.querySelector("#reasons .section-eyebrow").textContent = data.reasons.eyebrow;
            document.querySelector("#reasons .section-title").textContent = data.reasons.title;

            const reasonsGrid = document.querySelector(".reasons-grid");
            reasonsGrid.innerHTML = "";
            data.reasons.items.forEach((item, index) => {
                const delayClass = index > 0 ? "delay" + index : "";
                const card = document.createElement("div");
                card.className = `reason-card glass reveal-card ${delayClass}`;
                card.innerHTML = `<div class="reason-icon">${item.icon}</div><h3>${item.title}</h3><p>${item.text}</p>`;
                reasonsGrid.appendChild(card);
            });
        }

        if (data.garden) {
            document.querySelector("#garden .section-eyebrow").textContent = data.garden.eyebrow;
            document.querySelector("#garden .section-title").innerHTML = data.garden.title;
        }

        if (data.memories) {
            document.querySelector("#memories .section-eyebrow").textContent = data.memories.eyebrow;
            document.querySelector("#memories .section-title").innerHTML = data.memories.title;

            const galleryGrid = document.querySelector(".gallery-grid");
            galleryGrid.innerHTML = "";
            data.memories.items.forEach((item, index) => {
                const card = document.createElement("div");
                card.className = `gallery-card glass gc${index + 1}`;
                const photoSrc = item.photo ? item.photo : `assets/images/img${index + 1}.jpeg`;
                card.innerHTML = `<img src="${photoSrc}" class="gallery-img" alt="Photo ${index + 1}"><div class="gallery-caption">${item.caption}</div>`;
                galleryGrid.appendChild(card);
            });
        }

        if (data.finale) {
            document.querySelector(".finale-eyebrow").textContent = data.finale.eyebrow;
            document.querySelector(".finale-title").innerHTML = data.finale.title;
            document.querySelector(".finale-body").textContent = data.finale.body;
            document.querySelector(".finale-sig").textContent = data.finale.signature;
        }

        if (data.footer?.text) {
            const footerText = document.querySelector("footer p");
            if (footerText) {
                footerText.textContent = data.footer.text;
            }
        }

        // Update AudioSystem playlist if defined
        if (data.music && window.AudioSystem && window.AudioSystem.setPlaylist) {
            window.AudioSystem.setPlaylist([{
                id: "song1",
                title: data.music.title || data.customer_name || "For You",
                artist: data.music.artist || "With Love",
                file: data.music.song || "music/song1.mp3",
                cover: data.music.cover || "assets/music-cover/song1.jpeg",
                startTime: parseInt(data.music.start_time) || 0,
                endTime: null,
                loopStart: null,
                volume: 0.75,
                loop: true,
                fadeIn: 2.5,
                fadeOut: 2.0
            }]);
        }

    } catch (e) {
        console.error("Failed to load data.json", e);
    }
});
