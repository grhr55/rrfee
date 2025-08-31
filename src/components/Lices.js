const express = require('express');
const mongoose = require('mongoose');
const app = express()
const cors = require('cors');
const dotenv = require ('dotenv');



app.use(cors());
app.use(express.json());
dotenv.config();


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('успешно подключ');
    })
    .catch(err => {
        console.log('Ошибка подключения к MongoDB:', err);
    });

const Liceschema = new mongoose.Schema({   
 
    colliuk: { type: Number, required: true },
    cobuze: { type: Number, required: true },
    ip: { type: String, required: true },
    coments: { type: String, required: false },
    
    
  
},{ timestamps: true });

const Lices = mongoose.model('Licess', Liceschema);




app.get('/lice', async (req, res) => {
  try{
    const lincer = await Lices.find()
    res.status(200).json(lincer)
  }catch(error){
    res.status(400).json({message: "Ошибка сервера"})
  }
  
});

app.post('/ip', async (req, res) => {
  try {
    const ip = req.ip || req.headers["x-forwarded-for"]?.split(',')[0] || "unknown";
    const { colliuk, cobuze, coments } = req.body;

    if (colliuk === undefined || cobuze === undefined) {
      return res.status(400).json({ message: "colliuk и cobuze обязательны" });
    }

    // Ищем существующую запись по IP
    let existing = await Lices.findOne({ ip });

    if (existing) {
      // Если запись есть — обновляем лайк/дизлайк
      existing.colliuk = colliuk;
      existing.cobuze = cobuze;
      existing.coments = coments || existing.coments;
      await existing.save();
    } else {
      // Если записи нет — создаём новую
      const newlice = new Lices({ colliuk, cobuze, ip, coments });
      await newlice.save();
    }

    res.status(200).json({ message: 'Норм' });
  } catch (error) {
    console.error("Ошибка при сохранении:", error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});







module.exports = app;
