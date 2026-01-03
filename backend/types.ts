import { z } from "zod"

export const SignupSchema = z.object({
    name: z.string(),
    email: z.email(),
    role: z.enum(["student", "teacher"]),
    password: z.string().min(8).max(30)
})



export const SigninSchema = z.object({
    email: z.email(),
    password: z.string().min(8).max(30)
})


export const CreateClassSchema = z.object({
    className: z.string()
})


export const CreateStudentSchema = z.object({
    studentId: z.string()
})