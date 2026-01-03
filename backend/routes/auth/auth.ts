import { Router } from "express"
import { SigninSchema, SignupSchema } from "../../types"
import { UserModel } from "../../models"
import jwt from "jsonwebtoken"
import { authMiddleware } from "../../middleware"
import { success } from "zod"

const router = Router()


router.get("/test", (req, res) => {
    res.send("test for auth router")
})



router.post("/signup", async (req, res) => {
    const { success, data } = SignupSchema.safeParse(req.body)

    if (!success) {
        res.json(
            {
                "success": false,
                "error": "Invalid request schema",
            }
        )
        return;
    }


    // checking if the email is already there or not?

    const user = await UserModel.findOne({
        email: data?.email
    })


    if (user) {
        res.status(400).json(
            {
                "success": false,
                "error": "Email Already Exist"
            }
        )
        return;
    }


    const userDb = await UserModel.create({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role
    })


    // make sure to hash the password

    res.json({
        "success": true,
        "data": {
            "_id": userDb._id,
            "name": userDb.name,
            "email": userDb.name,
            "role": userDb.role,
            "password": userDb.password,
        }
    }
    )



})


router.post("/login", async (req, res) => {
    const { success, data } = SigninSchema.safeParse(req.body)

    if (!success) {
        res.json(
            {
                "success": false,
                "error": "Invalid request schema",
            }
        )
        return;
    }


    // checking if the email is already there or not?

    const user = await UserModel.findOne({
        email: data?.email
    })


    if (!user || user.password !== data.password) {
        res.status(400).json(
            {
                "success": false,
                "error": "Invalid email or password"
            }
        )
        return;
    }




    // generate a session token over here

    const token = jwt.sign({
        userId: user._id,
        role: user.role

    }, process.env.JWT_PASSWORD!)


    res.json({
        "success": true,
        "data": {
            token
        }
    })
    return;



})


router.post("/me", authMiddleware, async (req, res) => {

    const userDb = await UserModel.findOne({
        _id: req.userId
    })


    res.json(
        {
            "success": true,
            "data": {
              "_id": userDb?._id,
              "name": userDb?.name,
              "email": userDb?.email,
              "role": userDb?.role
            }
          }
    )




})



export default router