
(function() {
    const STORAGE_KEY = "john_comments_storage_v1";

    const verses = [
        {
            text: "I can do all things through Christ who strengthens me.",
            ref: "Philippians 4:13"
        },
        {
            text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
            ref: "Jeremiah 29:11"
        },
        {
            text: "The Lord is my shepherd; I shall not want.",
            ref: "Psalm 23:1"
        },
        {
            text: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles.",
            ref: "Isaiah 40:31"
        },
        {
            text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
            ref: "Joshua 1:9"
        },
        {
            text: "The Lord is my light and my salvation—whom shall I fear?",
            ref: "Psalm 27:1"
        },
        {
            text: "Let all that you do be done in love.",
            ref: "1 Corinthians 16:14"
        }
    ];

    function getDayOfYear(date) {
        const start = new Date(date.getFullYear(), 0, 0);
        const diff = date - start;
        const oneDay = 1000 * 60 * 60 * 24;
        return Math.floor(diff / oneDay);
    }

    function setDailyVerse() {
        const today = new Date();
        const dayOfYear = getDayOfYear(today);
        const verse = verses[dayOfYear % verses.length];
        const verseText = document.getElementById("verse-text");
        const verseRef = document.getElementById("verse-ref");

        if (verseText && verseRef) {
            verseText.textContent = `“${verse.text}”`;
            verseRef.textContent = verse.ref;
        }
    }

    function loadComments() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed;
        } catch (e) {
            console.error("Error loading comments:", e);
            return [];
        }
    }

    function saveComments(comments) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
        } catch (e) {
            console.error("Error saving comments:", e);
        }
    }

    function formatDateTime(timestamp) {
        const d = new Date(timestamp);
        const options = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        };
        return d.toLocaleString(undefined, options);
    }

    function renderComments(comments, showDelete) {
        const container = document.getElementById("comments-list");
        if (!container) return;

        container.innerHTML = "";

        if (!comments.length) {
            const empty = document.createElement("p");
            empty.textContent = "No comments yet. Be the first to share how John has encouraged you!";
            empty.style.opacity = "0.85";
            empty.style.fontSize = "0.9rem";
            container.appendChild(empty);
            return;
        }

        comments.forEach(comment => {
            const card = document.createElement("div");
            card.className = "comment-card";
            card.dataset.id = comment.id;

            const header = document.createElement("div");
            header.className = "comment-header";

            const nameEl = document.createElement("div");
            nameEl.className = "comment-name";
            nameEl.textContent = comment.name || "Anonymous";

            const timeEl = document.createElement("div");
            timeEl.className = "comment-time";
            timeEl.textContent = formatDateTime(comment.timestamp);

            header.appendChild(nameEl);
            header.appendChild(timeEl);

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            if (showDelete) {
                deleteBtn.classList.add("visible");
            }
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => {
                deleteComment(comment.id);
            });

            const textEl = document.createElement("div");
            textEl.className = "comment-text";
            textEl.textContent = comment.text;

            card.appendChild(header);
            card.appendChild(deleteBtn);
            card.appendChild(textEl);

            container.appendChild(card);
        });
    }

    function deleteComment(id) {
        let comments = loadComments();
        comments = comments.filter(c => c.id !== id);
        saveComments(comments);
        const toggle = document.getElementById("toggle-delete");
        const showDelete = toggle && toggle.dataset.mode === "on";
        renderComments(comments, showDelete);
    }

    function setupForm() {
        const form = document.getElementById("comment-form");
        if (!form) return;

        form.addEventListener("submit", e => {
            e.preventDefault();
            const nameInput = document.getElementById("name");
            const commentInput = document.getElementById("comment");

            const name = nameInput.value.trim();
            const text = commentInput.value.trim();

            if (!text) return;

            const comments = loadComments();
            const newComment = {
                id: Date.now().toString() + Math.random().toString(16).slice(2),
                name: name || "Anonymous",
                text,
                timestamp: Date.now()
            };

            comments.unshift(newComment);
            saveComments(comments);

            const toggle = document.getElementById("toggle-delete");
            const showDelete = toggle && toggle.dataset.mode === "on";
            renderComments(comments, showDelete);

            commentInput.value = "";
        });
    }

    function setupToggleDelete() {
        const btn = document.getElementById("toggle-delete");
        if (!btn) return;

        btn.dataset.mode = "off";

        btn.addEventListener("click", () => {
            const comments = loadComments();
            if (btn.dataset.mode === "off") {
                btn.dataset.mode = "on";
                btn.textContent = "Hide Delete Buttons";
                renderComments(comments, true);
            } else {
                btn.dataset.mode = "off";
                btn.textContent = "Show Delete Buttons";
                renderComments(comments, false);
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        setDailyVerse();
        const comments = loadComments();
        renderComments(comments, false);
        setupForm();
        setupToggleDelete();
    });
})();
