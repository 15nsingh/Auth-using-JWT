const express = require('express')
const app = express()
const port = 3000
const jwt = require('jsonwebtoken')
const JWT_SECRET = 'yoyohoneysingh'

app.use(express.json())

const users = []

// so that frontend and backend are hosted on same domain
app.get('/',(req,res) => {
    res.sendFile(__dirname+"/public/index.html")
})

app.get('/admin',(req,res) => {
    res.status(200).json({
        message: "all users",
        Data: users
    })
})

app.post('/signup', (req, res) => {
  const username = req.body.username
  const password = req.body.password

  if(users.find(u => u.username===username)){
    res.status(404).json({
        message: "User Already Regisered"
    })
  }else{
    users.push({
        username: username,
        password: password
    })

    res.status(201).json({
        message: "User Successfully Signed up"
    })
  }
})

app.post('/signin', (req, res) => {
  const username = req.body.username
  const password = req.body.password

  if(users.find(u => u.username===username && u.password===password)){
    const token = jwt.sign(
        {username: username},
        JWT_SECRET,
        {expiresIn: '3h'}
    )
    res.status(200).json({
        message: "Signed in successfully",
        token: token
    })
  }else{
    res.status(200).json({
        message: "Inavlid Username or Password"
    })
  }
})

function auth(req,res,next) {
    try{
        const token = req.headers['authorization']
        console.log(token)
        if(!token){ return res.status(401).json({message: "Token not found"})}
        const userdetails = jwt.verify(token,JWT_SECRET)
        const username = userdetails.username
        const founduser = users.find(u => u.username===username)
        if(founduser){
            req.username = founduser
            next()
        }else{
            return res.status(401).json({
                message: "Token required"
            })
        }
    }catch(error){
        res.status(401).json({message: error})
    }
}

app.get('/me', auth, (req, res) => {
  const username = req.username.username  
  res.status(200).json({message: 'Hello ' + username})
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
