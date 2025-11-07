//--------------------
// Constants
//--------------------
//canvas
const CANVAS_ID = 'game-canvas'
const CANVAS_HEIGHT = 560
const CANVAS_WIDTH = 1000
//"ball"
const BALL_SIZE = 10
const BALL_INITIAL_SPEED = 2
//paddle
const PADDLE_WIDTH = 100
const PADDLE_HEIGHT = 10
const PADDLE_INITIAL_SPEED = 3
//bricks
const BRICK_WIDTH = 67
const BRICK_HEIGHT = 10
const BRICK_H_PADDING = 30
const BRICK_V_PADDING = 15
const BRICK_OFFSET_TOP = 70
const BRICK_OFFSET_LEFT = 30

const ROWS = 5
const COLUMNS = 10
const TOTAL_BRICKS = ROWS * COLUMNS

const BRICK_COLORS = [
    'rgb(153,51,0)',
    'rgb(255,0,0)',
    'rgb(255,153,204)',
    'rgb(0,255,0)',
    'rgb(255,255,153)'
]

//Global variables
const canvas = document.getElementById(CANVAS_ID)
const context = canvas.getContext('2d')
let score = 0
let highScore = localStorage.getItem('BREAKOUT_HIGHSCORE') || 0

const keys = {
    right: false,
    left: false,
}

const paddle = {
    x: (CANVAS_WIDTH-PADDLE_WIDTH)/2,
    y: CANVAS_HEIGHT-50,
    speed: PADDLE_INITIAL_SPEED,
}

const ball = {
    x: (CANVAS_WIDTH-BALL_SIZE)/2,
    y: (CANVAS_HEIGHT-50)-(PADDLE_HEIGHT + 5),
    speed: BALL_INITIAL_SPEED,
    dx: BALL_INITIAL_SPEED * (Math.random() > 0.5 ? -1 : 1),
    dy: -BALL_INITIAL_SPEED,
}

const bricks = []

function initBricks(){
    for (let i = 0; i < ROWS; i++){
        for (let j = 0; j < COLUMNS; j++){
            const brick_x = BRICK_OFFSET_LEFT + j * (BRICK_WIDTH + BRICK_H_PADDING)
            const brick_y = BRICK_OFFSET_TOP + i * (BRICK_HEIGHT + BRICK_V_PADDING)
            const color = BRICK_COLORS[i]

            bricks.push({
                x: brick_x,
                y: brick_y,
                color: color,
                alive: true,
            })
        }
    }
    drawBricks()
}

//--------------------------------------------
// Draw functions
//--------------------------------------------

function drawOutline(object_x, object_y, object_width, object_height){
    context.strokeStyle = 'rgba(255,255,255, 0.5)'
    context.lineWidth = 5
    context.beginPath()
    context.moveTo(object_x, object_y)
    context.lineTo(object_x + object_width, object_y)
    context.lineTo(object_x + object_width, object_y + object_height)
    context.stroke()
}

function drawBricks(){
    bricks.forEach((brick) => {
        if (!brick.alive){return}
        context.fillStyle = brick.color
        context.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)
        drawOutline(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)
    })
}

function drawPaddle(){
    context.fillStyle = 'rgb(255,255,255)'
    context.fillRect(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT)
    
    drawOutline(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT)
}

function drawBall(){

    context.fillStyle = 'rgb(255,255,255)'
    context.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE)

    drawOutline(ball.x, ball.y, BALL_SIZE, BALL_SIZE)
}

function drawScore(){
  const score_x = 20;
  const score_y = 20;

  context.font = '18px Helvetica, Verdana, Arial';
  context.textBaseline = 'top';
  context.fillStyle = 'white';
  context.textAlign = 'left';
  context.fillText(`Score: ${score}`, score_x, score_y);

  context.textAlign = 'right';
  context.fillText(`Best: ${highScore}`, canvas.width - 100, score_y); // right-aligned 20px from right
}


//----------------------------------
// Game loop
//----------------------------------

function clearCanvas(){
    context.fillStyle = 'black'
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
}

function draw(){
    drawBall()
    drawBricks()
    drawPaddle()
    drawScore()
}

function loop(){
    clearCanvas()
    checkCollisions()
    ball.x += ball.dx
    ball.y += ball.dy
    if (keys.right){
        paddle.x += paddle.speed
        if (paddle.x > CANVAS_WIDTH-PADDLE_WIDTH){
            paddle.x = CANVAS_WIDTH-PADDLE_WIDTH
        }
    }
    if (keys.left){
        paddle.x -= paddle.speed
        if (paddle.x < 0){
            paddle.x = 0
        }
    }
    draw()
    requestAnimationFrame(loop)
}

function startGame(){
    score = 0
    initBricks()
    drawPaddle()
    drawBall()
    drawScore()
    requestAnimationFrame(loop)
}

addEventListener("keydown", (event) => {
    if (event.key === 'ArrowLeft'){
        keys.left = true
    }
    else if(event.key === 'ArrowRight'){
        keys.right = true
    }
})

addEventListener("keyup", (event) => {
    if (event.key === 'ArrowLeft'){
        keys.left = false
    }
    else if(event.key === 'ArrowRight'){
        keys.right = false
    }
})

//--------------------------
// Collisions
//--------------------------
function rectangleIntersect(first_x, first_y, first_width, first_height, second_x, second_y, second_width, second_height){
    const horizontal_collision = first_x + first_width >= second_x && first_x <= second_x + second_width
    const vertical_collision = first_y + first_height >= second_y && first_y <= second_y + second_height

    if (horizontal_collision && vertical_collision){


        const left_collision =  Math.abs(first_x + first_width - second_x)
        const right_collision = Math.abs(first_x - second_x + second_width)
        const top_collision = Math.abs(first_y + first_height - second_y)
        const bottom_collision = Math.abs(first_y <= second_y + second_height)
        const minCollision = Math.min(left_collision, right_collision, top_collision, bottom_collision)

        const isHorizontal = (minCollision === left_collision || minCollision === right_collision)
        const isVertical = (minCollision === top_collision || minCollision === bottom_collision)
        if (isHorizontal){
            ball.dx = -ball.dx
        }
        else if (isVertical){
            ball.dy = -ball.dy
        }
        else if (isHorizontal && isVertical){
            ball.dx = -ball.dx
            ball.dy = -ball.dy
            ball.dx *= 1.02
            ball.dy *= 1.02
        }
        return true
    }
    return false
}

function checkCollisions(){
    //wall collisions
    if (ball.x + BALL_SIZE < 0 || ball.x + BALL_SIZE > CANVAS_WIDTH) ball.dx = -ball.dx
    if (ball.y + BALL_SIZE < 0 || ball.y + BALL_SIZE > CANVAS_HEIGHT) ball.dy = -ball.dy

    //brick collisions
    bricks.forEach((brick) => {
        if (!brick.alive) {return}

        if (rectangleIntersect(ball.x, ball.y, BALL_SIZE, BALL_SIZE, brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)){
            brick.alive = false
            score += 1
        }
    })
    //paddle collisions
    rectangleIntersect(ball.x, ball.y, BALL_SIZE, BALL_SIZE, paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT)

}
startGame()
console.log(bricks)