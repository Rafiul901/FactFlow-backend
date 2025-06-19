const express = require('express')
const cors =require('cors');
const app = express()
const port = process.env.PORT || 3000
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.AB_USER}:${process.env.AB_PASS}@cluster0.jfvit07.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;



// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {



  try {

      const userCollection = client.db('fact-flow').collection('posts')


app.get('/posts', async (req, res) => {
  const { category } = req.query;

  const query = {};
  if (category) {
    query.category = category;
  }

  try {
    const posts = await userCollection.find(query).toArray();
    res.send(posts);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: 'Failed' });
  }
});




//for feature section

app.get('/featured', async (req,res)=>{
  try{
    const featuredPosts = await userCollection.find().toArray();

    const sortedPosts = featuredPosts
    .filter(task=> task.date)
    .map(task =>({
     ...task,
     parsedDate: new Date(task.date)
    })).sort((a, b) => b.parsedDate - a.parsedDate)
    .slice(0,6);

    res.send(sortedPosts);
  
  } catch (error){
    res.status(500).send({error: "failed to show"})
  }
})

//new collection 

const myPostCollection = client.db("fact-flow").collection("myPosts");

app.get('/myPosts', async (req, res) => {
  const email = req.query.email;
  if (!email) {
    return res.status(400).send({ error: 'Email is required' });
  }

  try {
    const myTasks = await myPostCollection.find({ userEmail: email }).toArray();
    res.send(myTasks);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch user tasks' });
  }
});

app.post('/myPosts', async (req, res) => {
  const task = req.body;
  try {
    const result = await myPostCollection.insertOne(task);
    res.status(201).send(result);
  } catch (error) {
    console.error('Error inserting task:', error);
    res.status(500).send({ error: 'Failed to add task' });
  }
});
//delete new post from new collection
app.delete('/myPosts/:id',async (req,res)=>{
  const id =req.params.id;
  const query ={_id: new ObjectId(id)}
  const result = await myPostCollection.deleteOne(query);
  res.send(result);
});


app.get('/myPosts/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const post = await myPostCollection.findOne({ _id: new ObjectId(id) });
    if (!post) {
      return res.status(404).send({ error: 'not found' });
    }
    res.send(post);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: ' error' });
  }
});


app.put('/myPosts/:id', async(req,res)=>{
  const id =req.params.id;
  const filter = {_id: new ObjectId(id)}
  const options = {upsert: true};
  const updatedPost =req.body;
  const updatedDoc ={
    $set: updatedPost
  }
  const result = await myPostCollection.updateOne(filter,updatedDoc,options);
  res.send(result);
});

//////
app.get('/posts/category/:category', async (req, res) => {
  try {
    const category = req.params.category;
    const posts = await userCollection.find({ category: category }).toArray();
    res.send(posts);
  } catch (error) {
    console.error('Error :', error);
    res.status(500).send({ error: 'Failed' });
  }
});
///////

const likesCollection = client.db("like-data").collection("likes");

app.post('/likes', async (req, res) => {
  const { article_id, user_id } = req.body;

  // Prevent multiple likes from the same user
  const alreadyLiked = await likesCollection.findOne({ article_id, user_id });

  if (alreadyLiked) {
    return res.status(400).send({ error: 'Already liked' });
  }

  const result = await likesCollection.insertOne(req.body);
  res.send(result);
});
app.get('/likes/:articleId', async (req, res) => {
  const articleId = req.params.articleId;
  const count = await likesCollection.countDocuments({ article_id: articleId });
  res.send({ likeCount: count });
});

// Add this to your backend for the like check endpoint
app.get('/likes/check', async (req, res) => {
  const { article_id, user_id } = req.query;
  const liked = await likesCollection.findOne({ article_id, user_id });
  res.send({ liked: !!liked });
});


const commentCollection = client.db("like-data").collection("comments");

app.post('/comments', async (req, res) => {
  try {
    const comment = req.body;
    const result = await commentCollection.insertOne(comment);
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: 'Failed to post comment' });
  }
});
app.get('/comments/:articleId', async (req, res) => {
  const articleId = req.params.articleId;
  const comments = await commentCollection.find({ article_id: articleId }).toArray();
  res.send(comments);
});


    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

