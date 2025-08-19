const path = require('path');
const express = require('express');
const methodOverride = require('method-override');
const mongoose = require('mongoose');
const app = express();

/* Models */
const Product = require('./models/product');
const Garment = require('./models/garment');
const { wrap } = require('module');



// koneksi ke mongodb
mongoose.connect('mongodb://127.0.0.1:27017/shop_db')
    .then((result) => {
        console.log('Connected to MongoDB');
    }).catch((err) => {
        console.log(err);
    });


app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

function wrapAsync(fn) {
    return function (req, res, next) {
        fn(req, res, next).catch(err => (err));
    }
}

app.get('/', (req, res) => {
    res.send('Hello Wordl');
});

app.get('/garments', wrapAsync(async (req, res) => {
    const garments = await Garment.find({});
    res.render("garment/index", { garments });
}));

app.get('/garments/create', (req, res) => {
    res.render('garment/create');
});

app.post('/garments', wrapAsync(async (req, res) => {
    const garment = new Garment(req.body);
    await garment.save();
    res.redirect(`/garments`);
}));

app.get("/garments/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const garment = await Garment.findById(id).populate('products');
    res.render("garment/show", { garment });
}));

app.get("/garments/:garment_id/products/create", (req, res) => {
    const { garment_id } = req.params;
    res.render("products/create", { garment_id });
});

app.post('/garments/:garment_id/products', wrapAsync(async (req, res) => {
    const { garment_id } = req.params;
    const garment = await Garment.findById(garment_id);
    const product = new Product(req.body);
    garment.products.push(product);
    product.garment = garment;
    await garment.save();
    await product.save();
    res.redirect(`/garments/${garment_id}`);
}));

app.delete('/garments/:garment_id/', wrapAsync(async (req, res) => {
    const { garment_id } = req.params;
    await Garment.findOneAndDelete({_id: garment_id});
    res.redirect('/garments');
}));

app.get('/products', async (req, res) => {
    const products =  await Product.find({})
    res.render("products/index", { products });
});

app.get('/products/create', (req, res) => {
    res.render('products/create');
});

app.post('/products', async (req, res) => {
    const product = new Product(req.body);
    await product.save();
    res.redirect(`/products/${product._id}`);
})

app.get("/products/:id", async (req, res) => {
    const { id } = req.params;
    const product = await Product.findById(id).populate('garment');
    res.render("products/show", {product})
})

app.get("/products/:id/edit", async (req, res) => {
    const { id } = req.params;
    const product = await Product.findById(id);
    res.render("products/edit", {product})
})

app.put("/products/:id", async (req, res) => {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, req.body, {runValidators: true});
    res.redirect(`/products/${product._id}`);
})

app.delete("/products/:id", async (req, res) => {
    const { id } = req.params;
    await Product.findByIdAndDelete(id);
    res.redirect('/products');
})

app.listen(3000, () => {
    console.log('shop app listening on http://127.0.0.1:3000');
});
