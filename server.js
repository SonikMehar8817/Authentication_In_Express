import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import path from "path";

const app = express();

import { v2 as cloudinary } from "cloudinary";
import { name } from "ejs";

cloudinary.config({
  cloud_name: "djtds3g2r",
  api_key: "878528299172465",
  api_secret: "jOJUeUac_ZbtcAKxI_7kyx5KGPw", // Click 'View API Keys' above to copy your API secret
});

app.use(express.urlencoded({ extended: true }));

mongoose
  .connect(
    "mongodb+srv://sonikmehar:vDMhWTvCjXdbLtnB@cluster0.0x8ix43.mongodb.net/",
    { dbName: "Image_Uploader" }
  )
  .then(() => console.log("MongoDb Connected"))
  .catch((err) => console.log(err));

app.get("/", (req, res) => {
  res.render("login.ejs", { url: null });
});

app.get("/register", (req, res) => {
  res.render("register.ejs", { url: null });
});

const storage = multer.diskStorage({
  // destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage: storage });

const userShema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  filename: String,
  public_id: String,
  imgUrl: String,
});

const User = mongoose.model("cloudinary", userShema);

app.post("/register", upload.single("file"), async (req, res) => {
  const file = req.file.path;

  const { name, email, password } = req.body;

  const cloudinaryRes = await cloudinary.uploader.upload(file, {
    folder: "Nodejs_Cource",
  });

  //Creating user
  const db = await User.create({
    name,
    email,
    password,
    filename: file.originalname,
    public_id: cloudinaryRes.public_id,
    imgUrl: cloudinaryRes.secure_url,
  });

  res.redirect("/");

  // res.render('register.ejs',{url:cloudinaryRes.secure_url})
  // res.json({ message: "file Uploaded" ,cloudinaryRes});
});

app.post('/login',async(req,res)=>{
      const {email,password} = req.body;
      let user = await User.findOne({email})
      if(!email) res.render('login.ejs')
      else if(user.password != password){
          res.render('login.ejs')
      }
      else{
        res.render('profile.ejs',{user})
      }
})

const port = 5000;

app.listen(port, () => console.log(`server is running on ${port}`));
