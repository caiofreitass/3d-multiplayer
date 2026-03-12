const express = require("express")
const app = express()

const http = require("http").createServer(app)
const io = require("socket.io")(http)

app.use(express.static("public"))

let players = {}

io.on("connection",socket=>{

players[socket.id] = {
x:0,
z:0
}

socket.emit("currentPlayers",players)

socket.broadcast.emit("newPlayer",{
id:socket.id,
x:0,
z:0
})

socket.on("move",data=>{

players[socket.id].x = data.x
players[socket.id].z = data.z

socket.broadcast.emit("playerMoved",{
id:socket.id,
x:data.x,
z:data.z
})

})

socket.on("disconnect",()=>{

delete players[socket.id]

io.emit("playerDisconnected",socket.id)

})

})

const PORT = process.env.PORT || 3000

http.listen(PORT,()=>{
console.log("server running")
})