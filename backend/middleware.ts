import type { NextFunction, Request, Response } from "express"
import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken"
import { success } from "zod";


export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {


    const token = req.headers.authorization!;
    if (!token) {
        res.status(401).json({
            "sucess": false,
            "error": "Unauthorized, Token missing "
        })
        return
    }


    try {

        const { userId, role } = jwt.verify(token, process.env.JWT_PASSWORD!) as JwtPayload

        req.userId = userId
        req.role = role
        next()

    } catch (error) {
        res.status(401).json({
            "sucess": false,
            "error": "Unauthorized, Token missing "
        })
        return
    }






}


export const teacherMiddleware = (req: Request, res: Response, next: NextFunction) => {
    if (!req.role || req.role !== "teacher") {
        res.json({
            success: false,
            error: "Unthorized teachers only"
        })
        return;
    }


    next()
}