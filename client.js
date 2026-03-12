const socket = io()

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth/window.innerHeight,
0.1,
1000
)

const renderer = new THREE.WebGLRenderer()

renderer.setSize(window.innerWidth,window.innerHeight)

document.body.appendChild(renderer.domElement)

const light = new THREE.DirectionalLight(0xffffff,1)
light.position.set(5,10,7)

scene.add(light)

const floorGeometry = new THREE.PlaneGeometry(50,50)
const floorMaterial = new THREE.MeshStandardMaterial({color:0x444444})

const floor = new THREE.Mesh(floorGeometry,floorMaterial)

floor.rotation.x = -Math.PI/2

scene.add(floor)

let players = {}

function createPlayer(id,x,z){

const geometry = new THREE.BoxGeometry(1,1,1)

const material = new THREE.MeshStandardMaterial({
color:Math.random()*0xffffff
})

const cube = new THREE.Mesh(geometry,material)

cube.position.set(x,0.5,z)

scene.add(cube)

players[id] = cube

}

socket.on("currentPlayers",serverPlayers=>{

for(let id in serverPlayers){

createPlayer(id,serverPlayers[id].x,serverPlayers[id].z)

}

})

socket.on("newPlayer",data=>{

createPlayer(data.id,data.x,data.z)

})

socket.on("playerMoved",data=>{

players[data.id].position.x = data.x
players[data.id].position.z = data.z

})

socket.on("playerDisconnected",id=>{

scene.remove(players[id])
delete players[id]

})

let myPlayer

socket.on("currentPlayers",serverPlayers=>{

myPlayer = players[socket.id]

})

let keys = {}

document.addEventListener("keydown",e=>keys[e.key]=true)
document.addEventListener("keyup",e=>keys[e.key]=false)

function update(){

let player = players[socket.id]

if(!player) return

let speed = 0.1

if(keys["w"]) player.position.z -= speed
if(keys["s"]) player.position.z += speed
if(keys["a"]) player.position.x -= speed
if(keys["d"]) player.position.x += speed

socket.emit("move",{
x:player.position.x,
z:player.position.z
})

camera.position.x = player.position.x
camera.position.z = player.position.z + 5
camera.position.y = 5

camera.lookAt(player.position)

}

function animate(){

requestAnimationFrame(animate)

update()

renderer.render(scene,camera)

}

animate()