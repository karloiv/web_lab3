let board
let boardWidth = 700
let boardHeight = 500
let context

let playerWidth = 125
let playerHeight = 15
let playerVelocityX = 7.5

let player = {
    x : boardWidth/2 - playerWidth/2,
    y : boardHeight - playerHeight - 5,
    width: playerWidth,
    height: playerHeight,
    velocityX : playerVelocityX
}

let ballWidth = 10
let ballHeight = 10
let randomDirection = Math.floor(Math.random()*1.99999999999999999999999)
let ballVelocityX = 3 - (6* randomDirection)
let ballVelocityY = -3

let ball = {
    x : boardWidth/2,
    y : boardHeight - playerHeight - 20,
    width: ballWidth,
    height: ballHeight,
    velocityX : ballVelocityX,
    velocityY : ballVelocityY
}

let brickArray = []
let brickWidth = 40
let brickHeight = 15
let brickColumns = 10
let brickRows = 5
let brickCount = 0

let brickX = 12.5
let brickY = 75

let score = 0;
let gameOver = false
let gameStarted = false
let frameCount = 0;
window.onload = function() {
    board = document.getElementById("game")
    board.height = boardHeight
    board.width = boardWidth
    context = board.getContext("2d")
    context.fillStyle="white"
    document.addEventListener("keydown", movePlayer)

    createBricks()
    if(!gameStarted){
        context.font = "bold 36px helvetica";
        context.fillText("BREAKOUT", 250, 250)
        context.font = "bold italic 18px helvetica";
        context.fillText("Press SPACE to start", 250, 270)
    }
    context.font = "16px helvetica"
    context.fillText("Score: "+score, 20, 20)
    context.fillText("High score: "+window.localStorage.getItem("highscore"), 580, 20)
    context.shadowBlur = 10
    context.shadowColor = "white"
    context.fillRect(player.x, player.y, player.width, player.height)
}
function frame(){
    if(gameOver){
        return;
    }
    frameCount++
    context.clearRect(0, 0, board.width, board.height);
    displayBricks()
    context.fillStyle = "white"
    context.fillRect(player.x, player.y, player.width, player.height)

    context.fillStyle = "white"
    ball.x += ball.velocityX
    ball.y += ball.velocityY
    context.fillRect(ball.x, ball.y, ball.width, ball.height)

    if(ball.y <= 0){ 
        ball.velocityY *= -1
    }
    else if(ball.x <= 0 || (ball.x + ball.width >= boardWidth)){
        ball.velocityX *= -1
    }
    else if(ball.y + ball.height >= boardHeight){
        context.font = "bold 40px helvetica";
        context.fillStyle = "yellow"
        context.shadowBlur = 0
        context.fillText("GAME OVER", 225, 250)
        gameOver = true;
    }
    if(topCollision(ball, player) || bottomCollision(ball, player)){
        ball.velocityY *= -1;
    }
    for(let i=0;i<brickArray.length;i++){
        if(brickArray[i].broken != true){
        if(topCollision(ball, brickArray[i]) || bottomCollision(ball, brickArray[i])){
            ball.velocityY *= -1
            brickArray[i].broken = true
            score += 1
            brickCount -= 1
            if(brickCount==0){
                context.font = "bold 40px helvetica";
                context.fillStyle = "yellow"
                context.shadowBlur = 0
                context.fillText("GAME OVER", 225, 250)
                gameOver = true;    
            }
        } 
        else if(leftCollision(ball, brickArray[i]) || rightCollision(ball, brickArray[i])) {
            ball.velocityX *= -1
            brickArray[i].broken = true
            score += 1
            brickCount -= 1
            if(brickCount==0){
                context.font = "40px helvetica";
                context.fillStyle = "yellow"
                context.shadowBlur = 0
                context.fillText("GAME OVER", 225, 250)
                gameOver = true;    
            }
        }
    }
    }
    requestAnimationFrame(frame)
}
function createBricks(){
    brickArray = []
    for(let i=0;i<brickRows;i++){
        for(let j=0;j<brickColumns;j++){
            let brick = {
                x: brickX + j*30 + j*brickWidth,
                y: brickY + i*15 + i*brickHeight,
                width: brickWidth,
                height: brickHeight,
                broken: false
            }
            brickArray.push(brick)
        }
    }
    brickCount = brickRows*brickColumns
}
function displayBricks(){
    context.font = "16px helvetica"
    context.fillText("Score: "+score, 20, 20)
    context.fillText("High score: "+window.localStorage.getItem("highscore"), 580, 20)
    context.shadowBlur = 10
    context.shadowColor = "white"
    for(let i=0;i<brickRows;i++){
        switch(i){
                case 0:
                    context.fillStyle = "brown"
                    break;
                case 1:
                    context.fillStyle = "red"
                    break;
                case 2:
                    context.fillStyle = "pink"
                    break;
                case 3:
                    context.fillStyle = "green"
                    break;
                case 4:
                    context.fillStyle = "yellow"
                    break;
            }
        for(let j=0;j<brickColumns;j++){
            if(brickArray[i*brickColumns+j].broken == false) {
                context.fillRect(brickArray[i*brickColumns+j].x, brickArray[i*brickColumns+j].y, brickWidth, brickHeight)
            }
        }
    }
}
function detectCollision(motionObject, otherObject){
    return motionObject.x < otherObject.x + otherObject.width && 
    motionObject.x + motionObject.width > otherObject.x &&
    motionObject.y < otherObject.y + otherObject.height &&
    motionObject.y + motionObject.height > otherObject.y
}

function topCollision(motionObject, otherObject){
    return detectCollision(motionObject, otherObject) && motionObject.y + motionObject.height >= otherObject.y
}
function bottomCollision(motionObject, otherObject){
    return detectCollision(motionObject, otherObject) && motionObject.y <= otherObject.y + otherObject.height
}
function leftCollision(motionObject, otherObject){
    return detectCollision(motionObject, otherObject) && motionObject.x + motionObject.width >= otherObject.x
}
function rightCollision(motionObject, otherObject){
    return detectCollision(motionObject, otherObject) && motionObject.x <= otherObject.x + otherObject.width
}
function movePlayer(e){
    if(gameOver || !gameStarted){
        if(e.code == "Space"){
            resetGame();
        }
    }
    if(e.code == "ArrowLeft"){
        if(player.x - playerVelocityX >= 0){
            player.x = player.x - playerVelocityX
        }
    }
    else if(e.code == "ArrowRight"){
        if(player.x + playerVelocityX + player.width < boardWidth){
            player.x = player.x + playerVelocityX
        }
    }
}
function resetGame(){
    for(let i=0;i<brickArray.length;i++){
        brickArray[i].broken = false
    }
    if(score>window.localStorage.getItem("highscore")) window.localStorage.setItem("highscore", score)
    score = 0
    player.x = boardWidth/2 - playerWidth/2
    ball.x = boardWidth/2
    ball.y = boardHeight - playerHeight - 20
    context.fillStyle="white";
    context.fillRect(player.x, player.y, player.width, player.height)
    context.fillRect(ball.x, ball.y, ball.width, ball.height)
    gameStarted = true
    gameOver = false
    randomDirection = Math.floor(Math.random()*1.999999999)
    ball.velocityX = 3 - (6* randomDirection);
    ball.velocityY = -3
    displayBricks()
    requestAnimationFrame(frame)
}
