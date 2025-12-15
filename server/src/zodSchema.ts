import z from "zod";

export const authSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(6, "Password must be at least of 6 characters").max(20)
})

export const courseSchema = z.object({
    title: z.string().min(3, "Title is too short"),
    description: z.string().min(10, "Description is too short"),
    imageLink: z.string().url("Invalid url format"),
    price: z.number().positive("Price must be greater than 0")
})

export const signUpSchema = authSchema;
export const signInSchema = authSchema;