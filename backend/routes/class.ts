import { Router } from "express";
import { authMiddleware, teacherMiddleware } from "../middleware";
import { CreateClassSchema, CreateStudentSchema } from "../types";
import { ClassModel, UserModel } from "../models";
import mongoose from "mongoose";


const router = Router()


router.post('/class', authMiddleware, teacherMiddleware, async (req, res) => {

    // creating new class, schema we wanna have is className
    const { success, data } = CreateClassSchema.safeParse(req.body)

    if (!success) {
        res.json(
            {
                "success": false,
                "error": "Invalid request schema",
            }
        )
        return;
    }

    const classDb = await ClassModel.create({
        className: data.className,
        studentIds: [],
        teacherId: req.userId
    })


    res.json({
        "success": true,
        "data": {
            "_id": classDb._id,
            "className": classDb.className,
            "teacherId": classDb.teacherId,
            "studentIds": []
        }
    })



})


router.post('/class/:classId/add-student', authMiddleware, teacherMiddleware, async (req, res) => {

    const { success, data } = CreateStudentSchema.safeParse(req.body)

    if (!success) {
        res.json(
            {
                "success": false,
                "error": "Invalid request schema",
            }
        )
        return;
    }

    const classId = req.params.classId
    const classDb = await ClassModel.findById(classId)

    if (!classDb) {
        res.json(
            {
                "success": false,
                "error": "Class not found",
            }
        )
        return;
    }


    if (classDb.teacherId !== req.userId) {
        res.status(403).json({

            "sucsess": false,
            "error": "Forbidden not a class teahcer"

        })
        return;
    }


    const userDb = await UserModel.findById(data.studentId)



    if (!userDb) {
        res.json(
            {
                "success": false,
                "error": "Student doesnt Exist",
            }
        )
        return;
    }


    // after checking everything
    classDb.studentIds.push(new mongoose.Types.ObjectId(data.studentId))
    await classDb.save()

    res.json({
        "success": true,
        "data": {
            "_id": classDb._id,
            "className": classDb.className,
            "teacherId": classDb.teacherId,
            "studentIds": classDb.studentIds
        }
    })


})




router.get('/class/:classId', authMiddleware, async (req, res) => {


    const classDb = await ClassModel.findOne({
        _id: req.params.classId
    })


    if (!classDb) {
        res.json(
            {
                "success": false,
                "error": "Class not found",
            }
        )
        return;
    }


    if (classDb.teacherId === req.userId || classDb.studentIds.map(x => x.toString()).includes(req.userId!)) {


        const students = await UserModel.find({
            _id: classDb.studentIds
        })


        res.json({
            "success": true,
            "data": {
                "_id": classDb._id,
                "className": classDb.className,
                "teacherId": classDb.teacherId,
                "students": students.map(s => ({
                    _id: s.id,
                    name: s.name,
                    email: s.email
                }))
            }
        })



    } else {
        res.status(403).json({

            "sucsess": false,
            "error": "Forbidden not a class teahcer"

        })
        return;
    }







})



router.get("/students", authMiddleware, teacherMiddleware, async (req, res) => {


    const students = await UserModel.find({
        role: "student"
    })


    res.json({
        "success": true,
        "data": students.map(s => ({
            "_id": s.id,
            "name": s.name,
            "email": s.email

        }))
    })





})




export default router