require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors());
app.use(express.json());
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
        db: {
            schema: "public"
        }
    }
);


app.get("/", (req, res) => {
    res.json({ message: "TuneSphere Backend Running!" });
});

app.get("/api/test-db", async (req, res) => {
    const { data, error } = await supabase
        .from("profiles")
        .select("id")
        .limit(1);

    if (error) {
        return res.status(500).json({
            message: "Supabase connection failed",
            error: error.message
        });
    }

    res.json({
        message: "Supabase connected successfully!",
        data
    });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`TuneSphere running on http://localhost:${PORT}`);
});