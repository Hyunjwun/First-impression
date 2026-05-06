let usedPositions = [];

window.onload = async function () {
    await loadAllNotes();
};

// =====================
// ADD NOTE
// =====================
async function addStickyNote() {
    const text = document.getElementById("impressionInput").value.trim();
    const name = document.getElementById("nameInput").value.trim() || "anonymous";

    if (text === "") return;

    const noteData = generateSafePosition();

    // IMPORTANT: ambil data hasil insert (biar dapat ID asli Supabase)
    const { data, error } = await supabaseClient
        .from("impressions")
        .insert([{
            message: text,
            username: name,
            posx: noteData.x,
            posy: noteData.y,
            rotate: noteData.rotate,
            color: noteData.color
        }])
        .select()
        .single();

    if (!error && data) {
        createSticky(data);
    } else {
        console.log("Insert error:", error);
    }

    document.getElementById("impressionInput").value = "";
    document.getElementById("nameInput").value = "";
}

// =====================
// LOAD NOTES
// =====================
async function loadAllNotes() {
    const { data, error } = await supabaseClient
        .from("impressions")
        .select("*");

    if (data) {
        data.forEach(note => {
            createSticky(note);
            usedPositions.push({ x: note.posx, y: note.posy });
        });
    } else {
        console.log(error);
    }
}

// =====================
// SAFE POSITION
// =====================
function generateSafePosition() {
    const colors = [
        "linear-gradient(145deg,#f7ec75,#ebdb54)",
        "linear-gradient(145deg,#ffbcbc,#f39d9d)",
        "linear-gradient(145deg,#b9ddff,#9fcdf5)",
        "linear-gradient(145deg,#caf5a7,#b0e58a)",
        "linear-gradient(145deg,#ffe0a8,#f5c97b)"
    ];

    let x, y;
    let safe = false;

    while (!safe) {
        x = Math.floor(Math.random() * 60);
        y = Math.floor(Math.random() * 80);
        safe = true;

        for (let pos of usedPositions) {
            if (Math.abs(pos.x - x) < 12 && Math.abs(pos.y - y) < 12) {
                safe = false;
                break;
            }
        }
    }

    usedPositions.push({ x, y });

    return {
        x,
        y,
        rotate: Math.floor(Math.random() * 24) - 12,
        color: colors[Math.floor(Math.random() * colors.length)]
    };
}

// =====================
// CREATE STICKY NOTE
// =====================
function createSticky(note) {
    const wall = document.getElementById("wall");

    const sticky = document.createElement("div");
    sticky.className = "sticky-note";

    sticky.style.left = note.posx + "%";
    sticky.style.top = note.posy + "%";
    sticky.style.transform = `rotate(${note.rotate}deg)`;
    sticky.style.background = note.color;

    sticky.innerHTML = `
        <p>${note.message}</p>
        <span>— ${note.username}</span>
        ${isAdmin ? `<button class="deleteBtn">×</button>` : ""}
    `;

    // =====================
    // DELETE HANDLER (FIXED)
    // =====================
    const deleteBtn = sticky.querySelector(".deleteBtn");

    if (deleteBtn) {
        deleteBtn.addEventListener("click", async (e) => {
            e.stopPropagation();

            const { error } = await supabaseClient
                .from("impressions")
                .delete()
                .eq("id", note.id);

            if (!error) {
                sticky.remove();
            } else {
                console.log("Delete error:", error);
            }
        });
    }

    wall.appendChild(sticky);
}