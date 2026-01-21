const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./db');
const cors = require('cors');


// Connect to Database
connectDB().catch(err => {
  console.error('Failed to connect to the database:', err);
  process.exit(1);
});


const app = express();
app.use(express.json());
app.use(cors({
  origin: '*',
}));
const PORT = process.env.PORT || 5006;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
app.get('/', (req, res)=>{
    res.send('Hello from backend!');
})

const userRoutes = require('./routes/user-routes');

app.use('/api/users', userRoutes);