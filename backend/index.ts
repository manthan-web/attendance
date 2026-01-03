import express from "express"
import authRoutes from "./routes/auth/auth.ts"
import classRoutes from "./routes/class.ts"
import expressWs from "express-ws"

const app = express()
expressWs(app)


app.use(express.json())
app.use("/auth", authRoutes)
app.use("/class", classRoutes)


app.get("/", (req, res) => {
    res.send("Hello world")
})


app.listen(3000, () => {
    console.log("Running at port 3000")
})