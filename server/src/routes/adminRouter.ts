import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { Course, User } from "../db.js";
import { signUpSchema, signInSchema, courseSchema } from "../zodSchema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/index.js";

export const adminRouter = Router();

// admin sign up 
adminRouter.post("/signup",async (req, res) => {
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
            role: "admin"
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

// admin sign in
adminRouter.post("/signin", async (req, res) => {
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
                role: "admin"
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

// add course 
adminRouter.post("/course", authMiddleware("admin"),async (req, res) => {
    if(req.role !== "admin") {
        res.status(403).json({
            message: "Forbidden: You are not allowed to add any course. You are not admin."
        })
        return;
    }

    const userId = req.userId as string;
    const parsedData = courseSchema.safeParse(req.body);

    if(!parsedData.success) {
        res.status(400).json({
            message: "Incorrect format",
            error: parsedData.error.message
        })
        return;
    }

    const { title, description, imageLink, price } = parsedData.data;
    try {
        const course = await Course.insertOne({
            title,
            description,
            imageLink,
            price,
            creatorId: userId
        })

        // adding course to admin purchasedCourse list
        await User.findByIdAndUpdate({
            _id: userId
        }, 
        {$addToSet: { purchasedCourse: course._id }},
        {new : true});

        res.json({
            message: "Course added successfully",
            courseId: course._id
        })
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})

// update the course
adminRouter.put("/course/:courseId", authMiddleware("admin"),async (req, res) => {
    if(req.role !== "admin") {
        res.status(403).json({
            message: "Forbidden: You are not allowed to add any course. You are not admin."
        })
        return;
    }

    const userId = req.userId as string;
    const courseId = req.params.courseId;
    const { title, description, imageLink, price } = req.body;

    try {
        const courseFound = await Course.find({
            _id: courseId,
            creatorId: userId
        })

        if(!courseFound) {
            res.status(403).json({
                message: "Permission not allowed. You are not the creator of the video"
            })
            return;
        }else {
            const response = await Course.findByIdAndUpdate({
                _id: courseId,
                creatorId: userId
            }, {
                title, 
                description,
                imageLink,
                price
            })

            res.json({
                message: "Course updated successfully"
            })
        }
    }catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})

// return all the courses
adminRouter.get("/courses", authMiddleware("admin"),async (req, res) => {
    const userId = req.userId;

    try {   
        const courses = await Course.find({});

        res.json({
            courses:  courses
        })
    } catch(e) {
        console.log(e);
        res.status(500).json({
            message: "Internal server error"
        })
    }
})