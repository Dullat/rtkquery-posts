const app = require('./src/app')
const mongoDb = require('./src/db/connectDb')

const start = async () => {
    try {
        await mongoDb()
        app.listen(3500, () => {
            console.log("server is runing on port: 3500")
        })
    } catch (err) {
        console.log(err)
    }
}

start()