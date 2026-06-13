const bcrypt = require("bcryptjs");

async function run() {
    try {
        const password = "admin123";

        const hash = await bcrypt.hash(password, 10);

        console.log("PASSWORD:", password);
        console.log("HASH:", hash);

    } catch (err) {
        console.log("ERROR:", err);
    }
}

run();