import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { signInSchema, signUpSchema } from "../zodSchema.js";
import bcrypt from "bcrypt";
import { Course, User } from "../db.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/index.js";

export const userRouter = Router();

// user signup
userRouter.post("/signup", async (req, res) => {
    const parsedData = signUpSchema.safeParse(req.body);

    if(!parsedData.success) {
        res.status(400).json({
            message: "Incorrect format",
            error: parsedData.error.message
        })
        return;
    }

    const { email, password } = parsedData.data;
    const hashedPassword = await bcrypt.hash(password, 5);

    try {
        await User.insertOne({
            email,
            password: hashedPassword,
        })

        res.status(201).json({
            message: "You have successfully signed up"
        })
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Error while inserting into db"
        })
    }
})

//user signin
userRouter.post("/signin",async (req, res) => {
    const { email, password } = req.body;

    if(!email || !password) {
        res.status(400).json({
            message: "Email and password is required"
        })
    }

    const parsedData = signInSchema.safeParse(req.body);

    if(!parsedData.success) {
        res.status(400).json({
            message: "incorrect format",
            error: parsedData.error.message
        })
        return;
    }

    try {
        const foundUser = await User.findOne({
            email
        })

        if(!foundUser) {
            res.status(404).json({
                message: "User does not exists"
            })
            return;
        }

        const passwordMatch = await bcrypt.compare(password, foundUser.password);

        if(!passwordMatch){
            res.status(400).json({
                message: "Incorrect credentials"
            })
            return;
        } else {
            const token = jwt.sign({
                userId: foundUser._id,
                role: "user"
            }, JWT_SECRET as string);

            res.json({
                token,
                message: "You have successfully signed in"
            })
        }
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})

// get all courses
userRouter.get("/courses", authMiddleware("user"),async (req, res) => {
    const userId = req.userId;

    try {
        const courses = await Course.find({});

        res.json({
            courses: courses
        })
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})

// purchase the course
userRouter.post("/course/:courseId", authMiddleware("user"),async (req, res) => {
    const userId = req.userId;
    const courseId = req.params.courseId;

    try {
        const courseFound = await Course.findById({
            _id: courseId
        })

        if(!courseFound) {
            res.status(404).json({
                message: "Course does not exists"
            })
            return;
        }

        await User.findByIdAndUpdate({
            _id: userId
        }, 
            {$addToSet : { purchasedCourse : courseId }},
            { new: true } 
        )

        res.json({
            message: "You have successfully purchased the course"
        })
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})

// get all purchsed courses
userRouter.get("/purchasedCourses", authMiddleware("user"),async (req, res) => {
    const userId = req.userId;

    try {
        const user = await User.findById(userId).populate('purchasedCourse');

        if(!user) {
            res.status(404).json({
                message: "User not found"
            })
            return;
        }

        res.json({
            courses: user?.purchasedCourse
        })
    } catch(e) {
        console.log("Error fetching purchased courses", e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}) 

