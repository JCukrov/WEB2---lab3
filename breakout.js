//--------------------
// Constants
//--------------------

//canvas
const CANVAS_ID = 'game-canvas'
const CANVAS_WIDTH = 1000
const CANVAS_HEIGHT = 560
//"ball"
const BALL_SIZE = 10
const BALL_INITIAL_SPEED = 2
//paddle
const PADDLE_WIDTH = 100
const PADDLE_HEIGHT = 10
const PADDLE_INITIAL_SPEED = 4

//bricks
// equally spaced bricks with canvas width of 1000:
// 10 bricks of width 67px with 30 * 11 horizontal padding(9 between objects and 2 between canvas edges): 670px + 330px = 1000px
const BRICK_WIDTH = 67      
const BRICK_HEIGHT = 10
const BRICK_H_PADDING = 30
const BRICK_V_PADDING = 30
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

const HIGHSCORE_KEY = 'BREAKOUT_HIGHSCORE'

// Global variables
const canvas = document.getElementById(CANVAS_ID)
const context = canvas.getContext('2d')

// Canvas dimensions
canvas.height = CANVAS_HEIGHT
canvas.width = CANVAS_WIDTH

// Game states
let isGameStarted = false
let isGameOver = false
let score = 0
let highScore = parseInt(localStorage.getItem(HIGHSCORE_KEY)) || 0

// Object states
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
    dx: BALL_INITIAL_SPEED * (Math.random() > 0.5 ? -1 : 1),
    dy: -BALL_INITIAL_SPEED,
}

const bricks = []

// Brick initializer
function initBricks(){
    /*
    Function generates bricks with their attributes and adds them to the bricks array
    */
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
}

//--------------------------------------------
// Draw functions
//--------------------------------------------

// Objects

function drawOutline(object_x, object_y, object_width, object_height){
    /* 
    Function draws '3D' outline on objects. The task didn't define the appearance of that outline so this is my interpretation
    */
    context.strokeStyle = 'rgba(255,255,255, 0.5)'
    context.lineWidth = 5
    context.beginPath()
    context.moveTo(object_x, object_y)
    context.lineTo(object_x + object_width, object_y)
    context.lineTo(object_x + object_width, object_y + object_height)
    context.stroke()
}

function drawBricks(){
    /*
    Function draws bricks
    */
    bricks.forEach((brick) => {
        if (!brick.alive) return

        context.fillStyle = brick.color
        context.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)
        drawOutline(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT)
    })
}

function drawPaddle(){
    /*
    Function draws the paddle
    */
    context.fillStyle = 'rgb(255,255,255)'
    context.fillRect(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT)
    
    drawOutline(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT)
}

function drawBall(){
    /*
    Function draws the ball
    */
    context.fillStyle = 'rgb(255,255,255)'
    context.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE)

    drawOutline(ball.x, ball.y, BALL_SIZE, BALL_SIZE)
}

// Score
function drawScore(){
    /*
    Function draws the current score and the all-time high score
    */
    const score_x = 20
    const score_y = 20

    context.font = '18px Helvetica, Verdana, Arial'
    context.textBaseline = 'top'
    context.fillStyle = 'white'
    context.textAlign = 'left'
    context.fillText(`Score: ${score}`, score_x, score_y)

    context.textAlign = 'right'
    context.fillText(`Best: ${highScore}`, canvas.width - 100, score_y)
}

// Screens
function drawStartScreen(){
    /*
    Function draws the start screen as per the specifications
    */
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    context.font = 'bold 36px Helvetica, Verdana, sans-serif'
    context.fillStyle = 'white'
    context.fillText('BREAKOUT', CANVAS_WIDTH/2, CANVAS_HEIGHT/2)

    context.font = 'italic bold 18px Helvetica, Verdana, sans-serif'
    //CANVAS_HEIGHT/2 centers the element, 36/2 moves it by half of the font size of the title downwards and finally 10px is the distance between the two texts
    context.fillText('Press SPACE to begin', CANVAS_WIDTH/2, CANVAS_HEIGHT/2+36/2+10)
}

function drawGameOver(){
    /*
    Function draws the game over screen
    */
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    context.font = 'bold 40px Verdana, Helvetica, sans-serif'
    context.fillStyle = 'yellow'
    context.fillText('GAME OVER', CANVAS_WIDTH/2, CANVAS_HEIGHT/2)
}

function drawWin(){
    /*
    Function draws the win screen
    */
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    context.font = 'bold 40px Verdana, Helvetica, sans-serif'
    context.fillStyle = 'yellow'
    context.fillText('YOU WIN!', CANVAS_WIDTH/2, CANVAS_HEIGHT/2)
}


//--------------------------
// Collisions
//--------------------------

function rectangleIntersect(first_x, first_y, first_width, first_height, second_x, second_y, second_width, second_height){
    /*
    Function checks if two rectangles intersect (used for the ball-brick and ball-paddle collisions) and updates the ball's horizontal speed and direction
    Formulas found online and implemented as such. They are in no way a brainchild of the author, although it was attempted to get some semblance of collision checks 
    */
    const horizontal_collision = first_x + first_width >= second_x && first_x <= second_x + second_width
    const vertical_collision = first_y + first_height >= second_y && first_y <= second_y + second_height

    // if both are satisfied then a collision has occured
    if (horizontal_collision && vertical_collision){


        const left_collision =  Math.abs(first_x + first_width - second_x)
        const right_collision = Math.abs(first_x - second_x + second_width)
        const top_collision = Math.abs(first_y + first_height - second_y)
        const bottom_collision = Math.abs(first_y - second_y + second_height)
        const minCollision = Math.min(left_collision, right_collision, top_collision, bottom_collision)

        // checks if minimal overlap is horizontal or vertical
        const isHorizontal = (minCollision === left_collision || minCollision === right_collision)
        const isVertical = (minCollision === top_collision || minCollision === bottom_collision)
        
        // if both -> corner hit
        if (isHorizontal && isVertical){
            ball.dx = -ball.dx
            ball.dy = -ball.dy
            ball.dx *= 1.02
            ball.dy *= 1.02
        }

        // otherwise handle each case seperately

        else if (isHorizontal){
            ball.dx = -ball.dx
        }
        else if (isVertical){
            ball.dy = -ball.dy
        }

        return true
    }
    return false
}

function checkCollisions(){
    // Left, right and top wall collisions
    if (ball.x < 0 || ball.x + BALL_SIZE > CANVAS_WIDTH) ball.dx = -ball.dx
    if (ball.y < 0) ball.dy = -ball.dy

    // Bottom wall collision check (game over state)
    if (ball.y + BALL_SIZE > CANVAS_HEIGHT){
        isGameOver = true
        return
    }
    // Brick collisions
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


//----------------------------------
// Game loop
//----------------------------------

// Overwrite canvas ("clear it")
function clearCanvas(){
    context.fillStyle = 'black'
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
}

// Draws objects to the screen
function draw(){
    drawBall()
    drawBricks()
    drawPaddle()
    drawScore()
}

// Moves paddle depending on the key pressed
function movePaddle(){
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
}

// Game win
function winGame(){
    drawWin()
    highScore = score > highScore ? score : highScore
    localStorage.setItem(HIGHSCORE_KEY, highScore)
}

// Game over
function gameOver(){
    drawGameOver()
    highScore = score > highScore ? score : highScore
    localStorage.setItem(HIGHSCORE_KEY, highScore)
}

// Start game
function startGame(){
    score = 0
    initBricks()
    draw()
    requestAnimationFrame(loop)
}

// Game loop (clear everything -> check collisions -> check game over and game win conditions -> update ball -> move paddle -> draw objects -> repeat)
function loop(){
    clearCanvas()
    checkCollisions()

    // Game over
    if (isGameOver){
        gameOver()
        return
    }

    // Game win
    if (score == TOTAL_BRICKS) {
        winGame()
        return
    }

    // Move the ball
    ball.x += ball.dx
    ball.y += ball.dy

    movePaddle()
    draw()
    requestAnimationFrame(loop)
}


//---------------------------------------
// Key press event listeners
//---------------------------------------

addEventListener("keydown", (event) => {

    // movement left
    if (event.key === 'ArrowLeft'){
        keys.left = true
    }
    //movement right
    else if(event.key === 'ArrowRight'){
        keys.right = true
    }

    // space to start game
    if (event.key === ' '){
        if (!isGameStarted){
            startGame()
            isGameStarted = true
        }
    }
})

addEventListener("keyup", (event) => {

    // stop movement left
    if (event.key === 'ArrowLeft'){
        keys.left = false
    }

    // stop movement right
    else if(event.key === 'ArrowRight'){
        keys.right = false
    }
})

//Start the program
drawStartScreen()