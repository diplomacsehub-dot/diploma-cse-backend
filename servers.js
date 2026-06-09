const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const cors = require("cors");
const bcrypt = require("bcryptjs");
const User = require("./models/users");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.URL)
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch((err) => {
    console.log(err);
});

app.get("/", (req, res) => {
    res.send("Diploma CSE Hub Backend Running");
});

app.post("/register", async (req, res) => {
    try {

        const { email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.json({
            message: "Account Created Successfully"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server Error"
        });

    }
});
app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(400).json({
                message: "Wrong Password"
            });
        }

        res.json({
            message: "Login Successful",
            isAdmin: user.isAdmin
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });
    }

});
app.listen(5000, () => {
    console.log("Server started on port 5000");
});