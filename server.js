const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { Resend } = require("resend");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 8080;
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const upload = multer({ dest: "uploads/" });

app.post("/submit", upload.single("fileupload"), async (req, res) => {
  try {
    const {
      Name,
      Email,
      MobileNumber,
      password,
      Confirmpassword,
      Age,
      gender,
      AboutYourself,
      dropdown,
      CollegeName,
      Location,
      interestedLanguage,
    } = req.body;

    const knownLanguages = req.body["knownLanguages[]"];
    const file = req.file;

    if (!file) return res.status(400).send("File upload failed");
    if (password !== Confirmpassword) return res.status(400).send("Passwords do not match");

    const emailHtml = `
      <h2>New Internship Submission</h2>
      <p><strong>Name:</strong> ${Name}</p>
      <p><strong>Email:</strong> ${Email}</p>
      <p><strong>Mobile:</strong> ${MobileNumber}</p>
      <p><strong>Age:</strong> ${Age}</p>
      <p><strong>Gender:</strong> ${gender}</p>
      <p><strong>About:</strong> ${AboutYourself}</p>
      <p><strong>Languages Known:</strong> ${Array.isArray(knownLanguages) ? knownLanguages.join(", ") : knownLanguages}</p>
      <p><strong>Interested Language:</strong> ${interestedLanguage}</p>
      <p><strong>Duration:</strong> ${dropdown}</p>
      <p><strong>College:</strong> ${CollegeName}</p>
      <p><strong>Location:</strong> ${Location}</p>
    `;

    const fileBuffer = fs.readFileSync(file.path);

    await resend.emails.send({
      from: "Internship Form <form@resend.dev>",
      to: process.env.OWNER_EMAIL,
      subject: `Internship Submission from ${Name}`,
      html: emailHtml,
      attachments: [
        {
          filename: file.originalname,
          content: fileBuffer.toString("base64"),
          contentType: file.mimetype,
        },
      ],
    });

    fs.unlinkSync(file.path); // Clean up uploaded file
    res.status(200).send("Form submitted and emailed successfully!");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});